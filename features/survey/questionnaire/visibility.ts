import { conditionMet, isAnswered } from "./conditions";
import { allQuestions, choiceValues } from "./index";
import type { Answers, Question, SurveySection } from "./types";

/**
 * The questions to show, given the answers so far. A follow-up is shown only
 * while the question it depends on is shown too, so a chain of follow-ups
 * closes together. Questions always come after the one they depend on. A
 * question that was already answered elsewhere in the section is left out.
 */
export function visibleQuestions(section: Pick<SurveySection, "parts">, answers: Answers): Question[] {
  const shown = new Map<string, Question>();
  return allQuestions(section).filter((q) => {
    const parent = q.showIf && shown.get(q.showIf.question);
    const known = q.unlessAnswered !== undefined && shown.has(q.unlessAnswered) && isAnswered(answers[q.unlessAnswered]);
    const visible = !known && (!q.showIf || (parent !== undefined && conditionMet(q.showIf, parent, answers)));
    if (visible) shown.set(q.id, q);
    return visible;
  });
}

/** Fills in what is known already. Something typed, or a box someone emptied, is left alone. */
export function withPrefill(section: Pick<SurveySection, "parts">, answers: Answers, email?: string): Answers {
  if (!email) return answers;
  const blank = visibleQuestions(section, answers).filter((q) => q.type === "text" && q.prefill === "email" && answers[q.id] === undefined);
  return blank.length ? { ...answers, ...Object.fromEntries(blank.map((q) => [q.id, email])) } : answers;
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
