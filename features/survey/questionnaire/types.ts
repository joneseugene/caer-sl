/**
 * The questionnaire is data. Each section is a list of questions in two parts;
 * one renderer draws them and one schema builder validates them, so adding or
 * changing a question means editing a section file only.
 */

/** Show a question only when another question has one of these answers. */
export type ShowIf = { question: string; anyOf: string[] };

type Base = {
  /** Questionnaire number, e.g. "A6". Also the answer key. */
  id: string;
  label: string;
  help?: string;
  showIf?: ShowIf;
};

export type TextQuestion = Base & {
  type: "text";
  multiline?: boolean;
  inputType?: "text" | "tel" | "email" | "url";
  placeholder?: string;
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
  options: readonly string[];
  /** Adds "Other (please specify)" with a text box. */
  other?: boolean;
  inline?: boolean;
};

export type MultiChoiceQuestion = Base & {
  type: "multi";
  options: readonly string[];
  other?: boolean;
  /** "Tick up to three". */
  maxChoices?: number;
  /** Options that can't be combined with others, e.g. "None of the above". */
  exclusive?: readonly string[];
};

export type RatingQuestion = Base & {
  type: "rating";
  low: string;
  high: string;
};

export type RatingGridQuestion = Base & {
  type: "ratingGrid";
  items: readonly string[];
  scale: readonly [string, string, string, string, string];
};

export type TableColumn = {
  id: string;
  label: string;
  type: "number" | "text" | "rating";
  /** Computed, read-only: the sum of these columns in the same row. */
  sumOf?: readonly string[];
  /** This cell must not be more than that column's cell in the same row. */
  atMostColumn?: string;
  decimal?: boolean;
};

export type TableQuestion = Base & {
  type: "table";
  rowHeader: string;
  columns: readonly TableColumn[];
  /** Fixed row labels. Leave out for rows the respondent adds (faculties, universities). */
  rows?: readonly string[];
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

export type QuestionnairePart = {
  title: string;
  questions: readonly Question[];
};

export type Questionnaire = {
  /** Section slug from data/sections.ts. */
  section: string;
  parts: readonly [QuestionnairePart, QuestionnairePart];
};

/* ---------- Answer shapes ---------- */

export type TableRowValue = Record<string, string>;
/** Fixed rows are keyed by row label; added rows are a list with a "row" label cell. */
export type TableValue = Record<string, TableRowValue> | TableRowValue[];

export type AnswerValue = string | string[] | Record<string, string> | TableValue;
export type Answers = Record<string, AnswerValue | undefined>;

export const OTHER = "Other";
/** Where the "please specify" text for a question is kept. */
export const otherKey = (id: string) => `${id}_other`;
