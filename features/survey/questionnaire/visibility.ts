import type { Answers, Question } from "./types";

/** True when a question should be shown, given the answers so far. */
export function isVisible(q: Question, answers: Answers): boolean {
  if (!q.showIf) return true;
  const value = answers[q.showIf.question];
  if (typeof value === "string") return q.showIf.anyOf.includes(value);
  if (Array.isArray(value)) return value.some((v) => typeof v === "string" && q.showIf!.anyOf.includes(v));
  return false;
}
