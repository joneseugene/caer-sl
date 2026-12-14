import {
  allQuestions,
  OTHER,
  optionLabel,
  otherKey,
  type Answers,
  type Question,
  type QuestionRole,
  type Survey,
  type SurveySection,
} from "./index";
import { visibleQuestions } from "./visibility";

/**
 * Facts that mean the same thing in every section, whichever question asks for
 * them. Admin lists and reports use these to search, filter and label responses.
 */

/** Answer keys of the questions with a role, e.g. the ones that ask for the region. */
export const roleKeys = (survey: Survey, role: QuestionRole): string[] =>
  survey.flatMap(allQuestions).flatMap((q) => (q.role === role ? [q.id] : []));

export function firstAnswer(answers: Record<string, unknown>, ids: readonly string[]): string | null {
  for (const id of ids) {
    const v = answers[id];
    if (typeof v === "string" && v) return v;
  }
  return null;
}

/** A respondent's region or institution in words, with what they typed for "Other". */
export function roleText(survey: Survey, answers: Record<string, unknown>, role: QuestionRole): string | null {
  for (const q of survey.flatMap(allQuestions)) {
    const value = answers[q.id];
    if (q.role !== role || typeof value !== "string" || !value) continue;
    const other = answers[otherKey(q.id)];
    return value === OTHER && typeof other === "string" ? other : optionLabel(q, value);
  }
  return null;
}

/** Every region any section offers, in survey order. */
export function regionOptions(survey: Survey): { value: string; label: string }[] {
  const seen = new Map<string, string>();
  for (const q of survey.flatMap(allQuestions)) {
    if (q.role !== "region" || !("options" in q)) continue;
    for (const o of q.options) if (!seen.has(o.value)) seen.set(o.value, o.label);
  }
  return [...seen].map(([value, label]) => ({ value, label }));
}

/** Answer keys that are questions, not the "please specify" text beside one. */
export const isQuestionKey = (key: string) => !key.endsWith("_other");

export const countAnswered = (answers: Record<string, unknown>) => Object.keys(answers).filter(isQuestionKey).length;

/** How many of the questions this respondent was shown did they answer? */
export function getProgress(section: SurveySection, answers: Record<string, unknown>) {
  // Questions switched off since then count only if they were answered.
  const shown = visibleQuestions(section, answers as Answers).filter((q) => q.active || answers[q.id] !== undefined);
  return { answered: shown.filter((q) => answers[q.id] !== undefined).length, total: shown.length };
}

export type QuestionRef = { section: SurveySection; question: Question };

/** Every question in the survey, in order. */
export const questionIndex = (survey: Survey): QuestionRef[] =>
  survey.flatMap((section) => allQuestions(section).map((question) => ({ section, question })));
