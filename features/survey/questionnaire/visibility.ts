import { allQuestions, choiceValues } from "./index";
import type { Answers, Question, SurveySection } from "./types";

function conditionMet(q: Question, answers: Answers): boolean {
  if (!q.showIf) return true;
  const value = answers[q.showIf.question];
  const given = Array.isArray(value) ? value : [value];
  return given.some((v) => typeof v === "string" && q.showIf!.anyOf.includes(v));
}

/**
 * The questions to show, given the answers so far. A follow-up is shown only
 * while the question it depends on is shown too, so a chain of follow-ups
 * closes together. Questions always come after the one they depend on.
 */
export function visibleQuestions(section: Pick<SurveySection, "parts">, answers: Answers): Question[] {
  const shown = new Set<string>();
  return allQuestions(section).filter((q) => {
    const visible = !q.showIf || (shown.has(q.showIf.question) && conditionMet(q, answers));
    if (visible) shown.add(q.id);
    return visible;
  });
}

/**
 * Drops answers that no longer fit their question, e.g. a draft that picked an
 * option which has since been removed.
 */
export function fitAnswers(section: Pick<SurveySection, "parts">, answers: Answers): Answers {
  const out = { ...answers };
  for (const q of allQuestions(section)) {
    const value = out[q.id];
    if (value === undefined) continue;
    const isObject = typeof value === "object" && value !== null;
    let fits: boolean;
    if (q.type === "single") fits = value === "" || (typeof value === "string" && choiceValues(q).includes(value));
    else if (q.type === "multi") {
      fits = Array.isArray(value);
      if (fits) out[q.id] = (value as unknown[]).filter((v): v is string => choiceValues(q).includes(v as string));
    } else if (q.type === "ratingGrid") fits = isObject && !Array.isArray(value);
    else if (q.type === "table") fits = isObject && Array.isArray(value) === Boolean(q.openRows);
    else fits = typeof value === "string";
    if (!fits) delete out[q.id];
  }
  return out;
}
