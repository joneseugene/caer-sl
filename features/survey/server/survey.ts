import "server-only";
import { desc, eq, getTableColumns, inArray, sql } from "drizzle-orm";
import { cache } from "react";
import { connection } from "next/server";
import { getDb, schema, type Database } from "@/lib/db/client";
import { openSurvey, type Option, type Survey, type SurveySection } from "../questionnaire";
import { assembleSurvey, type SurveyRows } from "../questionnaire/assemble";
import { surveyStatus, type SurveyInfo } from "../questionnaire/schedule";
import { seedRows } from "../seed/rows";
import { seedSurvey } from "../seed/survey";
import { seedUniversities } from "../seed/universities";

type Reader = Pick<Database, "select">;

const { surveys, surveySections: sections, surveyParts: parts, surveyQuestions: questions, surveyOptions: options, universities } = schema;

/** The rows of one survey's questionnaire. */
export async function readSurveyRows(db: Reader, surveyId: string): Promise<SurveyRows> {
  const slugs = db.select({ slug: sections.slug }).from(sections).where(eq(sections.surveyId, surveyId));
  const partIds = db.select({ id: parts.id }).from(parts).where(inArray(parts.sectionSlug, slugs));
  const keys = db.select({ key: questions.key }).from(questions).where(inArray(questions.partId, partIds));
  const [sectionRows, partRows, questionRows, optionRows] = await Promise.all([
    db.select().from(sections).where(eq(sections.surveyId, surveyId)),
    db.select().from(parts).where(inArray(parts.sectionSlug, slugs)),
    db.select().from(questions).where(inArray(questions.partId, partIds)),
    db.select().from(options).where(inArray(options.questionKey, keys)),
  ]);
  return { sections: sectionRows, parts: partRows, questions: questionRows, options: optionRows };
}

const toOption = ({ value, name, active }: Pick<typeof universities.$inferSelect, "value" | "name" | "active">): Option => ({ value, label: name, active });

/** Every university in the list, A to Z, including the hidden ones. */
async function readUniversities(db: Reader): Promise<Option[]> {
  const rows = await db.select().from(universities).orderBy(sql`lower(${universities.name})`);
  return rows.map(toOption);
}

export const listUniversityOptions = cache(async (): Promise<Option[]> => {
  await connection();
  const db = getDb();
  return db ? readUniversities(db) : seedUniversities.map((name) => toOption({ value: name, name, active: true }));
});

export async function readSurvey(db: Reader, surveyId: string) {
  const [rows, list] = await Promise.all([readSurveyRows(db, surveyId), readUniversities(db)]);
  return assembleSurvey(rows, list);
}

const { createdAt, ...infoColumns } = getTableColumns(surveys);

/** Every survey, newest first, without its questions. */
export const listSurveys = cache(async (): Promise<SurveyInfo[]> => {
  await connection();
  const db = getDb();
  // Local development without a database uses the original survey.
  return db ? db.select(infoColumns).from(surveys).orderBy(desc(createdAt), desc(surveys.slug)) : [seedSurvey];
});

/**
 * One survey's whole questionnaire, including what is switched off, so past
 * responses can always be read. Fetched once per request, so an admin's change
 * is live on the next page view.
 */
export const getSurvey = cache(async (surveyId: string): Promise<Survey> => {
  await connection();
  const db = getDb();
  return db ? readSurvey(db, surveyId) : assembleSurvey(seedRows(), await listUniversityOptions());
});

/** The survey a section belongs to. */
export const findSurveyOfSection = cache(async (slug: string): Promise<SurveyInfo | null> => {
  await connection();
  const db = getDb();
  if (!db) return seedRows().sections.some((s) => s.slug === slug) ? seedSurvey : null;
  const [row] = await db.select(infoColumns).from(surveys).innerJoin(sections, eq(sections.surveyId, surveys.id)).where(eq(sections.slug, slug));
  return row ?? null;
});

/* ---------- What respondents get ---------- */

/** The surveys taking answers right now. */
export async function listOpenSurveys(): Promise<SurveyInfo[]> {
  const all = await listSurveys();
  const now = new Date();
  return all.filter((s) => surveyStatus(s, now) === "open");
}

/** Only the sections, questions and options that are switched on. */
export const getActiveSections = cache(async (surveyId: string) => openSurvey(await getSurvey(surveyId)));

/**
 * A section that can be answered right now, with its survey. Checked again when
 * someone starts and when they submit, so nothing gets in after the end.
 */
export async function getOpenSection(slug: string): Promise<{ survey: SurveyInfo; section: SurveySection } | null> {
  const survey = await findSurveyOfSection(slug);
  if (!survey || surveyStatus(survey, new Date()) !== "open") return null;
  const section = (await getActiveSections(survey.id)).find((s) => s.slug === slug);
  return section ? { survey, section } : null;
}
