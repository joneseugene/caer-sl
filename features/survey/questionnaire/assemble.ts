import type { surveyOptions, surveyParts, surveyQuestions, surveySections } from "@/lib/db/schema";
import type { ConditionTest, Option, Question, QuestionRole, SectionInfo, SurveySection, TableColumn } from "./types";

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

/** Puts the rows of the four questionnaire tables together, in order, with the universities where they are asked for. */
export function assembleSurvey(rows: SurveyRows, universities: readonly Option[]): SurveySection[] {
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
        questions: (questions.get(part.id) ?? []).map((q) => toQuestion(q, options.get(q.key) ?? [], universities)),
      })),
    }));
}

const typesWithOptions = ["single", "multi", "ratingGrid", "table"];

function toQuestion(row: SurveyRows["questions"][number], options: SurveyRows["options"], universities: readonly Option[]): Question {
  const question = {
    ...row.config,
    id: row.key,
    number: row.number,
    type: row.type,
    label: row.label,
    help: row.help ?? undefined,
    role: (row.role as QuestionRole | null) ?? undefined,
    showIf: row.showIfQuestion 
      ? { question: row.showIfQuestion, anyOf: row.showIfValues ?? [], test: (row.showIfTest as ConditionTest | null) ?? undefined }
      : undefined,
    required: row.required,
    active: row.active,
    ...(typesWithOptions.includes(row.type) && {
      options: options.map(({ value, label, exclusive, active }): Option => ({ value, label, exclusive, active })),
    }),
  };
  // The settings were checked against the type when they were saved.
  return withUniversities(question as Question, universities);
}

/** Fills in the list for questions and table columns that ask for a university. */
export function withUniversities(question: Question, universities: readonly Option[]): Question {
  if (question.type === "single" && question.list) return { ...question, options: universities };
  if (question.type === "table" && question.columns.some((c) => c.type === "university")) {
    const fill = (c: TableColumn) => (c.type === "university" ? { ...c, options: universities } : c);
    return { ...question, columns: question.columns.map(fill) };
  }
  return question;
}
