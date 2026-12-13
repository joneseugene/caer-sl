import type { SectionSlug } from "../data/sections";
import { sectionA } from "./sections/a-university-administrators";
import { sectionB } from "./sections/b-private-employers";
import { sectionC } from "./sections/c-graduates";
import { sectionD } from "./sections/d-government-employers";
import { sectionE } from "./sections/e-families";
import { sectionF } from "./sections/f-professional-bodies";
import type { Question, Questionnaire } from "./types";

export const questionnaires: Record<SectionSlug, Questionnaire> = {
  "university-administrators": sectionA,
  "private-employers": sectionB,
  graduates: sectionC,
  "government-employers": sectionD,
  families: sectionE,
  "professional-bodies": sectionF,
};

export function getQuestionnaire(slug: string): Questionnaire | undefined {
  return questionnaires[slug as SectionSlug];
}

export function allQuestions(q: Questionnaire): Question[] {
  return q.parts.flatMap((p) => p.questions);
}

export * from "./types";
