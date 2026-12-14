import "server-only";
import { eq } from "drizzle-orm";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { cache } from "react";
import { requireUser } from "@/features/auth/server";
import type { SurveyInfo } from "@/features/survey/questionnaire/schedule";
import { surveyStatus } from "@/features/survey/questionnaire/schedule";
import { findSurveyOfSubmission, getSubmissionRepository } from "@/features/survey/server/submission-repository";
import { findSurveyOfSection, getSurvey, listSurveys } from "@/features/survey/server/survey";
import { getDb, schema } from "@/lib/db/client";
import { SURVEY_COOKIE } from "../constants";

/**
 * Who may read which survey's results. Every admin query that reads responses
 * gets its data through here: admins see every survey, reviewers only theirs.
 */
export const listMySurveys = cache(async (): Promise<SurveyInfo[]> => {
  const user = await requireUser();
  const all = await listSurveys();
  if (user.role === "admin") return all;
  const db = getDb();
  if (!db) return [];
  const { surveyReviewers } = schema;
  const rows = await db.select({ id: surveyReviewers.surveyId }).from(surveyReviewers).where(eq(surveyReviewers.userId, user.id));
  return all.filter((s) => rows.some((r) => r.id === s.id));
});

/** The survey the admin area is showing: the one picked in the sidebar, else one that is open, else the newest. */
export const getCurrentSurvey = cache(async () => {
  const [mine, jar] = await Promise.all([listMySurveys(), cookies()]);
  const picked = jar.get(SURVEY_COOKIE)?.value;
  const now = new Date();
  const info = mine.find((s) => s.id === picked) ?? mine.find((s) => surveyStatus(s, now) === "open") ?? mine[0];
  return info ? openResults(info) : null;
});

async function openResults(info: SurveyInfo) {
  const survey = await getSurvey(info.id);
  return { info, survey, repository: getSubmissionRepository(survey) };
}

/** The current survey's questions and responses. Pages show <NoSurvey> before it gets this far without one. */
export async function requireResults() {
  return (await getCurrentSurvey()) ?? notFound();
}

async function resultsIfMine(surveyId: string | null | undefined) {
  const info = (await listMySurveys()).find((s) => s.id === surveyId);
  return info ? openResults(info) : null;
}

/** The results a section belongs to, whichever survey is picked. Null when this person may not see them. */
export const getResultsOfSection = async (slug: string) => resultsIfMine((await findSurveyOfSection(slug))?.id);

export const getResultsOfSubmission = async (id: string) => resultsIfMine(await findSurveyOfSubmission(id));
