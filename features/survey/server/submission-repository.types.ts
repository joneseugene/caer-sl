import type { Period } from "@/lib/dates";

export type Submission = {
  id: string;
  section: string;
  /** Keyed hash of the respondent's email. The email itself is never stored. */
  emailHash: string;
  answers: Record<string, unknown>;
  submittedAt: Date;
  /** The record of what the person agreed to. Null when nothing was published yet. */
  agreementId: string | null;
};

export type NewSubmission = Omit<Submission, "id" | "submittedAt">;

/** Thrown when this email already submitted this section. */
export class DuplicateSubmissionError extends Error {
  constructor() {
    super("This email has already submitted this section.");
  }
}

/** Narrows any list or report. Leave a field out to not filter by it. */
export type SubmissionFilter = {
  /** Matches the reference or any answer text, ignoring case. */
  search?: string;
  sections?: readonly string[];
  regions?: readonly string[];
  from?: Date;
  /** Exclusive. */
  before?: Date;
};

export const submissionSorts = ["submitted", "section", "respondent", "region", "answered"] as const;
export type SubmissionSort = (typeof submissionSorts)[number];

export type SubmissionPageRequest = {
  sort: SubmissionSort;
  direction: "asc" | "desc";
  limit: number;
  offset: number;
};

export type { Period } from "@/lib/dates";
export type PeriodCount = { start: Date; count: number };
export type ValueCount = { value: unknown; count: number };

export interface SubmissionRepository {
  hasSubmitted(emailHash: string, section: string): Promise<boolean>;
  /** Throws DuplicateSubmissionError on a second submission. */
  create(input: NewSubmission): Promise<Submission>;
  findById(id: string): Promise<Submission | null>;

  count(filter?: SubmissionFilter): Promise<number>;
  list(filter: SubmissionFilter, page: SubmissionPageRequest): Promise<Submission[]>;

  countBySection(filter?: SubmissionFilter): Promise<Partial<Record<string, number>>>;
  countByRegion(filter?: SubmissionFilter): Promise<Record<string, number>>;
  /** Periods with no responses are left out. Weeks start on Monday. All in UTC, Sierra Leone's time. */
  countByPeriod(period: Period, filter?: SubmissionFilter): Promise<PeriodCount[]>;
  /** How many responses answered each question, by question id. */
  countAnswersByQuestion(filter?: SubmissionFilter): Promise<Record<string, number>>;
  /** Each distinct answer to one question, most common first. */
  countValues(questionId: string, filter?: SubmissionFilter, limit?: number): Promise<ValueCount[]>;
  earliest(filter?: SubmissionFilter): Promise<Date | null>;
}

/** What the repository needs to know about the questionnaire to sort and filter by it. */
export type SurveyKeys = {
  /** The survey's section slugs, in order. The repository only sees responses to these. */
  sections: readonly string[];
  /** Answer keys that hold the respondent's region, and the institution's name. */
  region: readonly string[];
  name: readonly string[];
};
