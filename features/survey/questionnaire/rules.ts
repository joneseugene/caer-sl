import { allQuestions, OTHER, type Question, type SurveySection } from "./index";

export const ratingValues = ["1", "2", "3", "4", "5"];

/** Question types another question can depend on. */
export const canDecide = (q: Question) => q.type === "single" || q.type === "multi" || q.type === "rating";

/** The answers a condition can wait for, with the words people see. */
export function conditionChoices(q: Question): { value: string; label: string }[] {
  if (q.type === "rating") return ratingValues.map((value) => ({ value, label: value }));
  if (q.type !== "single" && q.type !== "multi") return [];
  const offered = q.options.filter((o) => o.active).map(({ value, label }) => ({ value, label }));
  return q.other ? [...offered, { value: OTHER, label: OTHER }] : offered;
}

const name = (q: Question) => `${q.number} (“${q.label.length > 60 ? `${q.label.slice(0, 57)}…` : q.label}”)`;

/**
 * The first thing that would stop this section working, or null. Checked after
 * every change, so a question can't end up waiting for an answer nobody can give.
 */
export function findProblem(section: SurveySection): string | null {
  const questions = allQuestions(section);
  const byId = new Map(questions.map((q, order) => [q.id, { q, order }]));

  for (const [order, q] of questions.entries()) {
    if (q.showIf) {
      const parent = byId.get(q.showIf.question);
      if (!parent) return `${name(q)} depends on a question that isn't in this section.`;
      if (parent.order >= order) return `${name(q)} depends on ${name(parent.q)}, so it has to come after it.`;
      if (q.active) {
        if (!canDecide(parent.q)) return `${name(q)} depends on ${name(parent.q)}, so that has to be a choice or rating question.`;
        const possible = conditionChoices(parent.q).map((c) => c.value);
        if (q.showIf.anyOf.length === 0) return `Choose which answers show ${name(q)}.`;
        const missing = q.showIf.anyOf.find((v) => !possible.includes(v));
        if (missing !== undefined) {
          const label = "options" in parent.q ? (parent.q.options.find((o) => o.value === missing)?.label ?? missing) : missing;
          return `${name(q)} is shown when ${parent.q.number} is “${label}”. Change that condition before removing the option.`;
        }
      }
    }
    if (q.active && q.type === "number" && q.atMost) {
      const limit = byId.get(q.atMost.question)?.q;
      if (!limit) return `${name(q)} is limited by a question that isn't in this section.`;
      if (limit.type !== "number") return `${name(q)} is limited by ${name(limit)}, so that has to be a number question.`;
    }
  }
  if (section.active && !questions.some((q) => q.active)) {
    return "An active section needs at least one active question. Deactivate the section instead.";
  }
  return null;
}

/** Questions that depend on this one, directly or through another. */
export function dependentsOf(section: SurveySection, id: string): Question[] {
  const family = new Set([id]);
  return allQuestions(section).filter((q) => {
    if (!q.showIf || !family.has(q.showIf.question)) return false;
    family.add(q.id);
    return true;
  });
}
