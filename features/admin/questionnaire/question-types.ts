import type { QuestionRole, QuestionType } from "@/features/survey/questionnaire";

/** The question types in the order admins choose from. */
export const questionTypeInfo: Record<QuestionType, { name: string; description: string }> = {
  text: { name: "Text", description: "People type an answer." },
  number: { name: "Number", description: "A figure, with limits and a unit if you need them." },
  single: { name: "Single choice", description: "Pick one option from your list, or from the list of universities." },
  multi: { name: "Multiple choice", description: "Tick several options from a list." },
  rating: { name: "Rating", description: "One score from 1 to 5." },
  ratingGrid: { name: "Rating grid", description: "A list of items, each scored from 1 to 5." },
  table: { name: "Table", description: "Rows and columns of figures or text." },
};

export const roleNames: Record<QuestionRole, string> = {
  region: "The respondent's region",
  name: "The institution's name",
};
