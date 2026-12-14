import type { surveyOptions, surveyParts, surveyQuestions, surveySections } from "@/lib/db/schema";
import type { Option, Question, QuestionRole, SectionInfo, SurveySection } from "./types";

export type SurveyRows = {
  sections: (typeof surveySections.$inferSelect)[];
  parts: (typeof surveyParts.$inferSelect)[];
  questions: Omit<typeof surveyQuestions.$inferSelect, "updatedAt">[];
  options: (typeof surveyOptions.$inferSelect)[];
};

function groupInOrder<T extends { position: number }>(rows: readonly T[], key: (row: T) => string): Map<string, T[]> {
  const groups = new Map<string, T[]>();
  for (const row of [...rows].sort((a, b) => a.position - b.position)) {
    const group = groups.get(key(row));
    if (group) group.push(row);
    else groups.set(key(row), [row]);
  }
  return groups;
}

/** Puts the rows of the four questionnaire tables together, in order. */
export function assembleSurvey(rows: SurveyRows): SurveySection[] {
  const parts = groupInOrder(rows.parts, (p) => p.sectionSlug);
  const questions = groupInOrder(rows.questions, (q) => q.partId);
  const options = groupInOrder(rows.options, (o) => o.questionKey);

  return [...rows.sections]
    .sort((a, b) => a.position - b.position)
    .map((s) => ({
      slug: s.slug,
      letter: s.letter,
      title: s.title,
      icon: s.icon as SectionInfo["icon"],
      choice: s.choice,
      examples: s.examples,
      greeting: s.greeting,
      why: s.why,
      haveReady: s.haveReady,
      privacy: s.privacy,
      active: s.active,
      parts: (parts.get(s.slug) ?? []).map((part) => ({
        id: part.id,
        title: part.title,
        questions: (questions.get(part.id) ?? []).map((q) => toQuestion(q, options.get(q.key) ?? [])),
      })),
    }));
}

const typesWithOptions = ["single", "multi", "ratingGrid", "table"];

function toQuestion(row: SurveyRows["questions"][number], options: SurveyRows["options"]): Question {
  const question = {
    ...row.config,
    id: row.key,
    number: row.number,
    type: row.type,
    label: row.label,
    help: row.help ?? undefined,
    role: (row.role as QuestionRole | null) ?? undefined,
    showIf: row.showIfQuestion ? { question: row.showIfQuestion, anyOf: row.showIfValues ?? [] } : undefined,
    active: row.active,
    ...(typesWithOptions.includes(row.type) && {
      options: options.map(({ value, label, exclusive, active }): Option => ({ value, label, exclusive, active })),
    }),
  };
  // The settings were checked against the type when they were saved.
  return question as Question;
}
