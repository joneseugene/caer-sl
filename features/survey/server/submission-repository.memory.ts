import "server-only";
import { randomUUID } from "node:crypto";
import { memoryStore } from "@/lib/server/memory-store";
import { startOfPeriod } from "@/lib/dates";
import { countAnswered, firstAnswer } from "../questionnaire/summary";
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

/** True when any text inside an answer contains the search. */
function containsText(value: unknown, needle: string): boolean {
  if (typeof value === "string") return value.toLowerCase().includes(needle);
  if (value && typeof value === "object") return Object.values(value).some((v) => containsText(v, needle));
  return false;
}

function tally<K extends string>(keys: Iterable<K>): Record<K, number> {
  const counts = {} as Record<K, number>;
  for (const key of keys) counts[key] = (counts[key] ?? 0) + 1;
  return counts;
}

/** Development fallback when DATABASE_URL isn't set. Lost on restart. */
export class MemorySubmissionRepository implements SubmissionRepository {
  constructor(private keys: SurveyKeys) {}

  private region = (s: Submission) => firstAnswer(s.answers, this.keys.region);

  private sortKeys: Record<SubmissionSort, (s: Submission) => string | number | null> = {
    submitted: (s) => +s.submittedAt,
    section: (s) => this.keys.sections.indexOf(s.section),
    respondent: (s) => firstAnswer(s.answers, this.keys.name)?.toLowerCase() ?? null,
    region: this.region,
    answered: (s) => countAnswered(s.answers),
  };

  private rows = memoryStore<Submission[]>("submissions", () => []);

  private match(filter: SubmissionFilter = {}) {
    const needle = filter.search?.trim().toLowerCase();
    return this.rows.filter(
      (r) =>
        this.keys.sections.includes(r.section) &&
        (!filter.sections?.length || filter.sections.includes(r.section)) &&
        (!filter.regions?.length || filter.regions.includes(this.region(r) ?? "")) &&
        (!filter.from || r.submittedAt >= filter.from) &&
        (!filter.before || r.submittedAt < filter.before) &&
        (!needle || r.id.includes(needle) || containsText(r.answers, needle)),
    );
  }

  async hasSubmitted(emailHash: string, section: string) {
    return this.rows.some((r) => r.emailHash === emailHash && r.section === section);
  }

  async create(input: NewSubmission) {
    if (await this.hasSubmitted(input.emailHash, input.section)) throw new DuplicateSubmissionError();
    const row: Submission = { ...input, id: randomUUID(), submittedAt: new Date() };
    this.rows.push(row);
    return row;
  }

  async findById(id: string) {
    return this.match().find((r) => r.id === id) ?? null;
  }

  async count(filter?: SubmissionFilter) {
    return this.match(filter).length;
  }

  async list(filter: SubmissionFilter, { sort, direction, limit, offset }: SubmissionPageRequest) {
    const key = this.sortKeys[sort];
    const sign = direction === "asc" ? 1 : -1;
    return this.match(filter)
      .sort((a, b) => {
        const [x, y] = [key(a), key(b)];
        if (x !== y) {
          if (x === null) return 1;
          if (y === null) return -1;
          return x < y ? -sign : sign;
        }
        return +b.submittedAt - +a.submittedAt || a.id.localeCompare(b.id);
      })
      .slice(offset, offset + limit);
  }

  async countBySection(filter?: SubmissionFilter) {
    return tally(this.match(filter).map((r) => r.section));
  }

  async countByRegion(filter?: SubmissionFilter) {
    return tally(this.match(filter).flatMap((r) => this.region(r) ?? []));
  }

  async countByPeriod(period: Period, filter?: SubmissionFilter) {
    const counts = tally(this.match(filter).map((r) => startOfPeriod(r.submittedAt, period).toISOString()));
    return Object.keys(counts)
      .sort()
      .map((start) => ({ start: new Date(start), count: counts[start] }));
  }

  async countAnswersByQuestion(filter?: SubmissionFilter) {
    return tally(this.match(filter).flatMap((r) => Object.keys(r.answers)));
  }

  async countValues(questionId: string, filter?: SubmissionFilter, limit?: number) {
    const answers = this.match(filter).flatMap((r) => (r.answers[questionId] === undefined ? [] : [r.answers[questionId]]));
    return Object.entries(tally(answers.map((a) => JSON.stringify(a))))
      .map(([value, count]) => ({ value: JSON.parse(value) as unknown, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, limit);
  }

  async earliest(filter?: SubmissionFilter) {
    const times = this.match(filter).map((r) => +r.submittedAt);
    return times.length ? new Date(Math.min(...times)) : null;
  }
}
