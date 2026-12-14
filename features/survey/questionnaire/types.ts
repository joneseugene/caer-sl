import type { IconName } from "@/components/ui";

/**
 * The questionnaire as the app uses it. It is stored in the database and edited
 * in the admin area; one renderer draws every question and one validator checks
 * the answers.
 */

/** How an earlier answer is judged. "belowLimit": less than the question that limits it. "anyZero": a table with a 0 in it. */
export const conditionTests = ["oneOf", "more", "less", "equal", "belowLimit", "anyZero", "answered"] as const;
export type ConditionTest = (typeof conditionTests)[number];

/** Ask a question only when another question has one of these answers, or passes the test. */
export type ShowIf = {
  question: string;
  /** The answers to wait for, or the number to compare with. */
  anyOf: readonly string[];
  /** Defaults to "oneOf". */
  test?: ConditionTest;
};

/** What an answer means to reports, whichever question asks for it. */
export const questionRoles = ["region", "name"] as const;
export type QuestionRole = (typeof questionRoles)[number];

/** An option, rating grid item or table row. Answers store `value`; people see `label`. */
export type Option = {
  value: string;
  label: string;
  /** Can't be combined with other options, e.g. "None of the above". */
  exclusive?: boolean;
  /** Off: no longer offered, but past answers may contain it. */
  active: boolean;
};

type Base = {
  /** The answer key. Never changes. */
  id: string;
  /** The number respondents see, e.g. "A6". */
  number: string;
  label: string;
  help?: string;
  showIf?: ShowIf;
  /** Don't ask when this earlier question was answered, e.g. a phone number already given. */
  unlessAnswered?: string;
  /** Can't be left blank by anyone who is asked it. */
  required?: boolean;
  role?: QuestionRole;
  active: boolean;
};

export type TextQuestion = Base & {
  type: "text";
  multiline?: boolean;
  /** "contact" takes a phone number or an email address. */
  inputType?: "text" | "tel" | "email" | "url" | "contact";
  placeholder?: string;
  /** Starts filled in with the email the person began the survey with. */
  prefill?: "email";
};

export type NumberQuestion = Base & {
  type: "number";
  min?: number;
  max?: number;
  /** Decimals allowed (money, percentages). Defaults to whole numbers. */
  decimal?: boolean;
  unit?: string;
  /** Must not be more than the answer to this question (e.g. filled ≤ approved). */
  atMost?: { question: string; message: string };
};

export type SingleChoiceQuestion = Base & {
  type: "single";
  /** The options come from the list admins keep, shown as a searchable dropdown. */
  list?: "universities";
  options: readonly Option[];
  /** Adds "Other (please specify)" with a text box. */
  other?: boolean;
  inline?: boolean;
};

export type MultiChoiceQuestion = Base & {
  type: "multi";
  options: readonly Option[];
  other?: boolean;
  /** "Tick up to three". */
  maxChoices?: number;
};

export type RatingQuestion = Base & { type: "rating"; low: string; high: string };

export type RatingGridQuestion = Base & {
  type: "ratingGrid";
  options: readonly Option[];
  /** What 1 to 5 mean. */
  scale: readonly string[];
};

export type TableColumn = {
  id: string;
  label: string;
  type: "number" | "text" | "rating" | "university";
  /** For "university": the list to choose from. Other names are typed in and stored as they are. */
  options?: readonly Option[];
  /** Computed, read-only: the sum of these columns in the same row. */
  sumOf?: readonly string[];
  /** This cell must not be more than that column's cell in the same row. */
  atMostColumn?: string;
  decimal?: boolean;
  /** No longer asked, but past answers may contain it. */
  retired?: boolean;
};

export type TableQuestion = Base & {
  type: "table";
  rowHeader: string;
  columns: readonly TableColumn[];
  /** Respondents add their own rows (faculties, universities). Otherwise the rows are `options`. */
  openRows?: boolean;
  options: readonly Option[];
  /** For respondent-added rows: how many at most. */
  maxRows?: number;
  /** Adds a computed total row for number columns. */
  totalRow?: boolean;
  /** The number column must add up to this (e.g. 100 for percentages), when filled. */
  columnSumsTo?: { column: string; value: number };
};

export type Question =
  | TextQuestion
  | NumberQuestion
  | SingleChoiceQuestion
  | MultiChoiceQuestion
  | RatingQuestion
  | RatingGridQuestion
  | TableQuestion;

export const questionTypes = ["text", "number", "single", "multi", "rating", "ratingGrid", "table"] as const;
export type QuestionType = Question["type"];

/** One step of a section's form. */
export type SurveyPart = { id: string; title: string; questions: readonly Question[] };

export type SectionInfo = {
  /** Used in URLs and saved with each response. Never changes. */
  slug: string;
  letter: string;
  title: string;
  icon: IconName;
  /** First-person label on the "Who are you?" tile. */
  choice: string;
  examples: string;
  greeting: string;
  why: string;
  haveReady: string;
  privacy: string;
  active: boolean;
};

export type SurveySection = SectionInfo & { parts: readonly SurveyPart[] };
export type Survey = readonly SurveySection[];

/* ---------- Answer shapes ---------- */

export type TableRowValue = Record<string, string>;
/** Fixed rows are keyed by row value; added rows are a list with a "row" label cell. */
export type TableValue = Record<string, TableRowValue> | TableRowValue[];

export type AnswerValue = string | string[] | Record<string, string> | TableValue;
export type Answers = Record<string, AnswerValue | undefined>;

export const OTHER = "Other";
/** Where the "please specify" text for a question is kept. */
export const otherKey = (id: string) => `${id}_other`;
