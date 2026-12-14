import type { SurveyInfo } from "../questionnaire/schedule";

/** The original survey. Migration 0005 creates the same one in a database that already had its questionnaire. */
export const seedSurvey: SurveyInfo = {
  id: "00000000-0000-4000-8000-000000000000",
  slug: "graduate-employment-2026-27",
  name: "Graduate Employment Survey",
  edition: "2026/27",
  headline: "Your experience shapes how Sierra Leone's universities are ranked",
  intro: "Tell us what happens to graduates after campus.",
  consent:
    "Taking part is voluntary and you may skip any question you prefer not to answer. Answers from respondents, meaning graduates and citizens, will be reported only in coded form and the principle of anonymity will be applied. Answers from institutions and organisations will be used to calculate ranking indicators, and some figures may be checked against supporting records. CAER-SL will use the information for the National Graduate Employment Survey and National University Ranking and related research only.",
  minutes: 20,
  published: true,
  startsAt: null,
  endsAt: null,
};
