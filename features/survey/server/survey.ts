import "server-only";
import { cache } from "react";
import { connection } from "next/server";
import { getDb, schema, type Database } from "@/lib/db/client";
import { openSurvey, type Survey } from "../questionnaire";
import { assembleSurvey } from "../questionnaire/assemble";
import { seedRows } from "../seed/rows";

type Reader = Pick<Database, "select">;

export async function readSurvey(db: Reader) {
  const [sections, parts, questions, options] = await Promise.all([
    db.select().from(schema.surveySections),
    db.select().from(schema.surveyParts),
    db.select().from(schema.surveyQuestions),
    db.select().from(schema.surveyOptions),
  ]);
  return assembleSurvey({ sections, parts, questions, options });
}

/**
 * The whole questionnaire, including what is switched off, so past responses
 * can always be read. Fetched once per request, so an admin's change is live
 * on the next page view.
 */
export const getSurvey = cache(async (): Promise<Survey> => {
  await connection();
  const db = getDb();
  // Local development without a database uses the original questionnaire.
  return db ? readSurvey(db) : assembleSurvey(seedRows());
});

/** What respondents get: only sections, questions and options that are switched on. */
export const getOpenSurvey = cache(async () => openSurvey(await getSurvey()));

export async function getOpenSection(slug: string) {
  return (await getOpenSurvey()).find((s) => s.slug === slug);
}
