import { optionLabel } from "./index";
import { OTHER, type Answers, type ConditionTest, type Question, type ShowIf } from "./types";

/**
 * What can decide whether a follow-up is asked, and whether it is met. One
 * place, so the form, the server, the editor and the reports always agree.
 */

export const ratingValues = ["1", "2", "3", "4", "5"];

/** The answers a condition can wait for, with the words people see. */
export function conditionChoices(q: Question): { value: string; label: string }[] {
  if (q.type === "rating") return ratingValues.map((value) => ({ value, label: value }));
  // The list of universities changes too often to wait for one of them.
  if ((q.type !== "single" && q.type !== "multi") || (q.type === "single" && q.list)) return [];
  const offered = q.options.filter((o) => o.active).map(({ value, label }) => ({ value, label }));
  return q.other ? [...offered, { value: OTHER, label: OTHER }] : offered;
}

/** Number columns people fill in. Totals would count their figures twice. */
const figureColumns = (q: Question) =>
  q.type === "table" ? q.columns.filter((c) => c.type === "number" && !c.sumOf && !c.retired) : [];

/** The tests that make sense for this question's answers, the usual one first. */
export function testsFor(q: Question): ConditionTest[] {
  const choice: ConditionTest[] = conditionChoices(q).length ? ["oneOf"] : [];
  const isNumber = q.type === "number";
  const figures: ConditionTest[] = isNumber || figureColumns(q).length ? ["more", "less", "equal"] : [];
  return [
    ...choice,
    ...figures,
    ...(isNumber && q.atMost ? (["belowLimit"] as const) : []),
    ...(figures.length && !isNumber ? (["anyZero"] as const) : []),
    "answered",
  ];
}

/** Tests that compare with a number the admin enters. */
export const needsNumber = (test: ConditionTest) => test === "more" || test === "less" || test === "equal";

const toFigure = (raw: unknown) => {
  const text = typeof raw === "string" ? raw.trim().replace(/,/g, "") : "";
  return /^-?\d+(\.\d+)?$/.test(text) ? Number(text) : undefined;
};

function figuresIn(q: Question, value: unknown): number[] {
  if (q.type !== "table") return [toFigure(value)].filter((n) => n !== undefined);
  if (!value || typeof value !== "object") return [];
  return Object.values(value).flatMap((row: Record<string, unknown> | undefined) =>
    figureColumns(q).flatMap((c) => toFigure(row?.[c.id]) ?? []),
  );
}

/** True when there is something in an answer, not just empty boxes. */
export function isAnswered(value: unknown): boolean {
  if (typeof value === "string") return value.trim() !== "";
  return Boolean(value) && typeof value === "object" && Object.values(value as object).some(isAnswered);
}

export function conditionMet({ test = "oneOf", anyOf }: ShowIf, parent: Question, answers: Answers): boolean {
  const value = answers[parent.id];
  if (test === "oneOf") {
    const given = Array.isArray(value) ? value : [value];
    return given.some((v) => typeof v === "string" && anyOf.includes(v));
  }
  if (test === "answered") return isAnswered(value);

  // A table counts as the total of its figures. With none filled in there is nothing to compare.
  const figures = figuresIn(parent, value);
  if (figures.length === 0) return false;
  if (test === "anyZero") return figures.includes(0);
  const total = figures.reduce((a, b) => a + b, 0);
  if (test === "belowLimit") {
    const limit = parent.type === "number" && parent.atMost ? toFigure(answers[parent.atMost.question]) : undefined;
    return limit !== undefined && total < limit;
  }
  const target = Number(anyOf[0]);
  return test === "more" ? total > target : test === "less" ? total < target : total === target;
}

/** The condition in words, after "Shown when": "C12 is Further study", "B12 adds up to 0". */
export function describeCondition({ test = "oneOf", anyOf }: ShowIf, parent: Question, questions: readonly Question[]): string {
  const is = parent.type === "table" ? "adds up to" : "is";
  switch (test) {
    case "oneOf":
      return `${parent.number} is ${anyOf.map((v) => optionLabel(parent, v)).join(" or ")}`;
    case "answered":
      return `${parent.number} is answered`;
    case "anyZero":
      return `any figure in ${parent.number} is 0`;
    case "belowLimit": {
      const limit = parent.type === "number" && questions.find((q) => q.id === parent.atMost?.question);
      return `${parent.number} is less than ${limit ? `“${limit.label}”` : "its limit"}`;
    }
    case "equal":
      return `${parent.number} ${is} ${anyOf[0]}`;
    default:
      return `${parent.number} ${is} ${test} than ${anyOf[0]}`;
  }
}
