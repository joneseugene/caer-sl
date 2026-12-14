"use server";

import { cookies } from "next/headers";
import { SURVEY_COOKIE } from "../constants";
import { listMySurveys } from "../server/survey-access";

/** Shows another survey in the admin area. Anyone signed in may switch between the surveys they can see. */
export async function pickSurveyAction(id: string) {
  const survey = (await listMySurveys()).find((s) => s.id === id);
  if (!survey) return;
  (await cookies()).set(SURVEY_COOKIE, survey.id, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/admin",
    maxAge: 60 * 60 * 24 * 365,
  });
}
