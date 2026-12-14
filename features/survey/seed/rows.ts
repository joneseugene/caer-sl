import type { SurveyRows } from "../questionnaire/assemble";
import type { QuestionRole } from "../questionnaire/types";
import { sectionA } from "./questions/a-university-administrators";
import { sectionB } from "./questions/b-private-employers";
import { sectionC } from "./questions/c-graduates";
import { sectionD } from "./questions/d-government-employers";
import { sectionE } from "./questions/e-families";
import { sectionF } from "./questions/f-professional-bodies";
import { seedSections } from "./sections";
import { seedSurvey } from "./survey";
import type { SeedQuestion } from "./types";

const questionnaires = [sectionA, sectionB, sectionC, sectionD, sectionE, sectionF];

/** Professional bodies aren't asked for a region; graduates and families stay anonymous. */
const roles: Record<string, QuestionRole> = {
  A3: "region", B4: "region", C4: "region", D3: "region", E3: "region",
  A1: "name", B1: "name", D1: "name", F1: "name",
};

/** A fixed id per part, so every copy of the original questionnaire is the same. */
const partId = (section: number, part: number) => `00000000-0000-4000-8000-0000000${section}0${part}00`;

/** The original questionnaire as database rows. */
export function seedRows(): SurveyRows {
  const rows: SurveyRows = { sections: [], parts: [], questions: [], options: [] };
  seedSections.forEach((info, s) => {
    rows.sections.push({ ...info, surveyId: seedSurvey.id, position: s, active: true });
    const { parts } = questionnaires.find((q) => q.section === info.slug)!;
    parts.forEach((part, p) => {
      const id = partId(s + 1, p + 1);
      rows.parts.push({ id, sectionSlug: info.slug, title: part.title, position: p });
      part.questions.forEach((q, position) => addQuestion(rows, q, id, position));
    });
  });
  return rows;
}

type Labels = readonly string[];

function addQuestion(rows: SurveyRows, question: SeedQuestion, partId: string, position: number) {
  const { id, type, label, help, showIf, ...settings } = question;
  const { options, items, rows: fixedRows, exclusive, ...config } = settings as Record<string, unknown> & {
    options?: Labels;
    items?: Labels;
    rows?: Labels;
    exclusive?: Labels;
  };
  rows.questions.push({
    key: id,
    partId,
    number: id.split("_")[0],
    type,
    label,
    help: help ?? null,
    config: type === "table" && !fixedRows ? { ...config, openRows: true } : config,
    role: roles[id] ?? null,
    showIfQuestion: showIf?.question ?? null,
    showIfTest: showIf?.test ?? null,
    // Admins choose which questions can't be skipped.
    required: false,
    showIfValues: showIf ? [...showIf.anyOf] : null,
    position,
    active: true,
  });
  (options ?? items ?? fixedRows ?? []).forEach((value, i) =>
    rows.options.push({
      questionKey: id,
      value,
      label: value,
      exclusive: exclusive?.includes(value) ?? false,
      position: i,
      active: true,
    }),
  );
}
