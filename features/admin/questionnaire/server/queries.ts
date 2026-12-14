import "server-only";
import { aliasedTable, and, asc, count, eq, exists, ilike, inArray, isNotNull, isNull, or, sql, type SQL } from "drizzle-orm";
import { requireAdmin } from "@/features/auth/server";
import { allQuestions, questionTypes, type QuestionType } from "@/features/survey/questionnaire";
import { getCurrentSurvey, getResultsOfSection, requireResults } from "../../server/survey-access";
import { getDb, schema } from "@/lib/db/client";
import { clampPage, readOptions, type ListParams, type Page, type RawParams } from "@/lib/list-params";

const { surveyOptions: options, surveyParts: parts, surveyQuestions: questions, surveySections: sections } = schema;

/** Every section with its size and how many responses it has. */
export async function listSections() {
  await requireAdmin();
  const { survey, repository } = await requireResults();
  const responses = await repository.countBySection();
  return survey.map((section) => ({
    section,
    questions: allQuestions(section).filter((q) => q.active).length,
    responses: responses[section.slug] ?? 0,
  }));
}

export type SectionSummary = Awaited<ReturnType<typeof listSections>>[number];

/** One section with how many answers each question has. */
export async function getSectionForEditing(slug: string) {
  await requireAdmin();
  const results = await getResultsOfSection(slug);
  const section = results?.survey.find((s) => s.slug === slug);
  if (!section) return null;
  const { repository } = results!;
  const filter = { sections: [slug] };
  const [answers, responses] = await Promise.all([repository.countAnswersByQuestion(filter), repository.count(filter)]);
  return { section, answers, responses };
}

/* ---------- Find a question ---------- */

export const questionListSorts = ["order", "question", "type", "updated"] as const;
export type QuestionListSort = (typeof questionListSorts)[number];

export type QuestionListFilters = {
  sections: string[];
  types: QuestionType[];
  statuses: ("active" | "inactive")[];
  asked: ("everyone" | "some")[];
};

export async function parseQuestionFilters(raw: RawParams): Promise<QuestionListFilters> {
  const { survey } = await requireResults();
  return {
    sections: readOptions(raw, "section", survey.map((s) => s.slug)),
    types: readOptions(raw, "type", questionTypes),
    statuses: readOptions(raw, "status", ["active", "inactive"] as const),
    asked: readOptions(raw, "asked", ["everyone", "some"] as const),
  };
}

const parent = aliasedTable(questions, "parent");

export type QuestionListRow = {
  key: string;
  number: string;
  label: string;
  type: QuestionType;
  active: boolean;
  sectionSlug: string;
  letter: string;
  sectionTitle: string;
  /** The question it depends on, if any. */
  parentNumber: string | null;
  updatedAt: Date;
};

/** One page of questions from every section: searched, filtered, sorted and cut by the database. */
export async function listAllQuestions(
  list: ListParams<QuestionListSort>,
  filters: QuestionListFilters,
): Promise<Page<QuestionListRow>> {
  await requireAdmin();
  const db = getDb();
  const current = await getCurrentSurvey();
  if (!db || !current) return { rows: [], total: 0, page: 1, pageSize: list.pageSize };

  const pattern = list.search && `%${list.search.replace(/[\\%_]/g, "\\$&")}%`;
  const active = sql<boolean>`(${questions.active} and ${sections.active})`;
  const only = <T extends string>(picked: T[], value: T, condition: SQL) =>
    picked.length === 1 ? (picked[0] === value ? condition : sql`not (${condition})`) : undefined;
  const where = and(
    eq(sections.surveyId, current.info.id),
    filters.sections.length ? inArray(sections.slug, filters.sections) : undefined,
    filters.types.length ? inArray(questions.type, filters.types) : undefined,
    only(filters.statuses, "active", active),
    filters.asked.length === 1
      ? filters.asked[0] === "some" ? isNotNull(questions.showIfQuestion) : isNull(questions.showIfQuestion)
      : undefined,
    pattern
      ? or(
          ilike(questions.number, pattern),
          ilike(questions.label, pattern),
          exists(
            db.select({ one: sql`1` }).from(options).where(and(eq(options.questionKey, questions.key), ilike(options.label, pattern))),
          ),
        )
      : undefined,
  );

  const [{ n }] = await db
    .select({ n: count() })
    .from(questions)
    .innerJoin(parts, eq(parts.id, questions.partId))
    .innerJoin(sections, eq(sections.slug, parts.sectionSlug))
    .where(where);
  const total = Number(n);
  const page = clampPage(list.page, total, list.pageSize);
  const direction = sql.raw(list.direction);
  const surveyOrder = [asc(sections.position), asc(parts.position), asc(questions.position)];
  const order: Record<QuestionListSort, SQL[]> = {
    order: [sections.position, parts.position, questions.position].map((c) => sql`${c} ${direction}`),
    question: [sql`lower(${questions.label}) ${direction}`, ...surveyOrder],
    type: [sql`${questions.type} ${direction}`, ...surveyOrder],
    updated: [sql`${questions.updatedAt} ${direction}`, ...surveyOrder],
  };
  const rows = await db
    .select({
      key: questions.key,
      number: questions.number,
      label: questions.label,
      type: questions.type,
      active,
      sectionSlug: sections.slug,
      letter: sections.letter,
      sectionTitle: sections.title,
      parentNumber: parent.number,
      updatedAt: questions.updatedAt,
    })
    .from(questions)
    .innerJoin(parts, eq(parts.id, questions.partId))
    .innerJoin(sections, eq(sections.slug, parts.sectionSlug))
    .leftJoin(parent, eq(parent.key, questions.showIfQuestion))
    .where(where)
    .orderBy(...order[list.sort], asc(questions.key))
    .limit(list.pageSize)
    .offset((page - 1) * list.pageSize);
  return { rows: rows as QuestionListRow[], total, page, pageSize: list.pageSize };
}
