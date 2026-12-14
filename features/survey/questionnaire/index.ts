import { OTHER, type Question, type Survey, type SurveySection, type TableColumn } from "./types";

export * from "./types";

export const allQuestions = (section: Pick<SurveySection, "parts">): Question[] => section.parts.flatMap((p) => p.questions);

export const findSection = (survey: Survey, slug: string) => survey.find((s) => s.slug === slug);

/** The wording of a stored option, item or row. Values without one are shown as they are. */
export function optionLabel(question: Question, value: string): string {
  if (!("options" in question)) return value;
  return question.options.find((o) => o.value === value)?.label ?? value;
}

/** The wording of a table cell: a university's current name, or the cell as it is. */
export const cellLabel = (column: TableColumn | undefined, value: string) =>
  column?.options?.find((o) => o.value === value)?.label ?? value;

/** Copying a survey gives its question keys and section slugs a version: "A6" becomes "A6_v2". This takes it off again. */
export const originalKey = (key: string) => key.replace(/[_-]v\d+$/, "");

/** Every value a choice question accepts. */
export function choiceValues(question: Question): string[] {
  if (question.type !== "single" && question.type !== "multi") return [];
  const values = question.options.map((o) => o.value);
  return question.other ? [...values, OTHER] : values;
}

/**
 * The questionnaire as respondents get it: only what is switched on. Follow-ups
 * of a question that is off go with it, because their condition can't be met.
 */
export function openSurvey(survey: Survey): SurveySection[] {
  return survey
    .filter((s) => s.active)
    .map((section) => ({
      ...section,
      parts: section.parts
        .map((part) => ({ ...part, questions: part.questions.filter((q) => q.active).map(withoutRetired) }))
        .filter((part) => part.questions.length > 0),
    }));
}

export function withoutRetired(question: Question): Question {
  switch (question.type) {
    case "single":
    case "multi":
    case "ratingGrid":
      return { ...question, options: question.options.filter((o) => o.active) };
    case "table":
      return {
        ...question,
        options: question.options.filter((o) => o.active),
        columns: question.columns
          .filter((c) => !c.retired)
          .map((c) => (c.options ? { ...c, options: c.options.filter((o) => o.active) } : c)),
      };
    default:
      return question;
  }
}
