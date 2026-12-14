import "server-only";
import { and, asc, count, desc, eq, gte, inArray, lt, min, or, sql, type SQL } from "drizzle-orm";
import { isUniqueViolation, schema, type Database } from "@/lib/db/client";
import { isUuid } from "@/lib/validation";
import { OTHER, otherKey } from "../questionnaire/types";
import {
  DuplicateSubmissionError,
  type NewSubmission,
  type Period,
  type Submission,
  type SubmissionFilter,
  type SubmissionPageRequest,
  type SubmissionRepository,
  type SubmissionSort,
  type SurveyKeys,
} from "./submission-repository.types";

const t = schema.submissions;

/** Text written into the query itself, so Postgres sees the same expression in "select" and "group by". */
const literal = (text: string) => sql.raw(`'${text.replace(/'/g, "''")}'`);

/** The first of these answers that was given. */
const firstAnswer = (keys: readonly string[]) =>
  keys.length
    ? sql<string | null>`coalesce(${sql.join(keys.map((key) => sql`${t.answers} ->> ${literal(key)}`), sql`, `)})`
    : sql<string | null>`null::text`;

/** Like firstAnswer, with what people typed when they chose "Other". */
const firstAnswerOrOther = (keys: readonly string[]) => {
  const answer = (key: string) => sql`${t.answers} ->> ${literal(key)}`;
  const given = keys.map((key) => sql`case when ${answer(key)} = ${literal(OTHER)} then ${answer(otherKey(key))} else ${answer(key)} end`);
  return keys.length ? sql`coalesce(${sql.join(given, sql`, `)})` : sql`null::text`;
};

/** Survey order, not alphabetical. */
const sectionOrder = (slugs: readonly string[]) =>
  slugs.length
    ? sql`case ${t.section} ${sql.join(slugs.map((slug, i) => sql`when ${literal(slug)} then ${sql.raw(String(i))}`), sql` `)} end`
    : sql`${t.section}`;

function where(keys: SurveyKeys, region: SQL, filter: SubmissionFilter = {}): SQL | undefined {
  const search = filter.search?.trim();
  const pattern = search && `%${search.replace(/[\\%_]/g, "\\$&")}%`;
  return and(
    // Always: only this survey's sections. With none, nothing matches.
    inArray(t.section, [...keys.sections]),
    filter.sections?.length ? inArray(t.section, [...filter.sections]) : undefined,
    filter.regions?.length ? inArray(region, [...filter.regions]) : undefined,
    filter.from ? gte(t.submittedAt, filter.from) : undefined,
    filter.before ? lt(t.submittedAt, filter.before) : undefined,
    pattern
      ? or(
          sql`${t.id}::text ilike ${pattern}`,
          // Looks at answer values only, so a search for "region" doesn't match question ids.
          sql`exists (
            select 1 from jsonb_path_query(${t.answers}, '$.**') as v
            where jsonb_typeof(v) = 'string' and v #>> '{}' ilike ${pattern}
          )`,
        )
      : undefined,
  );
}

export class PostgresSubmissionRepository implements SubmissionRepository {
  private region: SQL<string | null>;
  private sortColumns: Record<SubmissionSort, SQL>;
  private where: (filter?: SubmissionFilter) => SQL | undefined;

  constructor(
    private db: Database,
    keys: SurveyKeys,
  ) {
    this.region = firstAnswer(keys.region);
    this.where = (filter) => where(keys, this.region, filter);
    this.sortColumns = {
      submitted: sql`${t.submittedAt}`,
      section: sectionOrder(keys.sections),
      respondent: sql`lower(${firstAnswerOrOther(keys.name)})`,
      region: this.region,
      answered: sql`(select count(*) from jsonb_object_keys(${t.answers}) as k where k not like '%\\_other')`,
    };
  }

  async hasSubmitted(emailHash: string, section: string) {
    const rows = await this.db
      .select({ id: t.id })
      .from(t)
      .where(and(eq(t.emailHash, emailHash), eq(t.section, section)))
      .limit(1);
    return rows.length > 0;
  }

  async create(input: NewSubmission) {
    try {
      const [row] = await this.db.insert(t).values(input).returning();
      return row as Submission;
    } catch (error) {
      if (isUniqueViolation(error)) throw new DuplicateSubmissionError();
      throw error;
    }
  }

  async findById(id: string) {
    if (!isUuid(id)) return null;
    const [row] = await this.db.select().from(t).where(and(eq(t.id, id), this.where())).limit(1);
    return (row as Submission | undefined) ?? null;
  }

  async count(filter?: SubmissionFilter) {
    const [row] = await this.db.select({ n: count() }).from(t).where(this.where(filter));
    return Number(row.n);
  }

  async list(filter: SubmissionFilter, { sort, direction, limit, offset }: SubmissionPageRequest) {
    const order = sql`${this.sortColumns[sort]} ${sql.raw(direction)} nulls last`;
    const rows = await this.db
      .select()
      .from(t)
      .where(this.where(filter))
      // Ties fall back to newest first, then id, so pages never repeat or skip a row.
      .orderBy(order, desc(t.submittedAt), asc(t.id))
      .limit(limit)
      .offset(offset);
    return rows as Submission[];
  }

  async countBySection(filter?: SubmissionFilter) {
    const rows = await this.db.select({ key: t.section, n: count() }).from(t).where(this.where(filter)).groupBy(t.section);
    return Object.fromEntries(rows.map((r) => [r.key, Number(r.n)])) as Partial<Record<string, number>>;
  }

  async countByRegion(filter?: SubmissionFilter) {
    const rows = await this.db.select({ key: this.region, n: count() }).from(t).where(this.where(filter)).groupBy(this.region);
    return Object.fromEntries(rows.flatMap((r) => (r.key ? [[r.key, Number(r.n)]] : [])));
  }

  async countByPeriod(period: Period, filter?: SubmissionFilter) {
    const start = sql<string>`to_char(date_trunc(${sql.raw(`'${period}'`)}, ${t.submittedAt} at time zone 'UTC'), 'YYYY-MM-DD')`;
    const rows = await this.db.select({ start, n: count() }).from(t).where(this.where(filter)).groupBy(start).orderBy(start);
    return rows.map((r) => ({ start: new Date(`${r.start}T00:00:00Z`), count: Number(r.n) }));
  }

  async countAnswersByQuestion(filter?: SubmissionFilter) {
    const key = sql<string>`k.key`;
    const rows = await this.db
      .select({ key, n: count() })
      .from(t)
      .innerJoin(sql`lateral jsonb_object_keys(${t.answers}) as k(key)`, sql`true`)
      .where(this.where(filter))
      .groupBy(key);
    return Object.fromEntries(rows.map((r) => [r.key, Number(r.n)]));
  }

  async countValues(questionId: string, filter?: SubmissionFilter, limit?: number) {
    const answer = this.db.$with("answer").as(
      this.db
        .select({ value: sql<unknown>`${t.answers} -> ${questionId}::text`.as("value") })
        .from(t)
        .where(and(this.where(filter), sql`${t.answers} -> ${questionId}::text is not null`)),
    );
    const query = this.db
      .with(answer)
      .select({ value: answer.value, n: count() })
      .from(answer)
      .groupBy(answer.value)
      .orderBy(desc(count()), answer.value);
    const rows = await (limit ? query.limit(limit) : query);
    return rows.map((r) => ({ value: r.value, count: Number(r.n) }));
  }

  async earliest(filter?: SubmissionFilter) {
    const [row] = await this.db.select({ at: min(t.submittedAt) }).from(t).where(this.where(filter));
    return row.at ?? null;
  }
}
