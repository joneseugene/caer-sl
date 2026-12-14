"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { routes } from "@/config/routes";
import { validateAnswers } from "../questionnaire/validate";
import { endRespondentSession, getRespondentSession, mustAgreeFirst } from "../server/respondent-session";
import { DuplicateSubmissionError, getSubmissionRepository } from "../server/submission-repository";
import { getOpenSection, getSurvey } from "../server/survey";

export type SubmitSectionState = {
  status: "idle" | "error";
  message?: string;
  errors?: Record<string, string>;
  /** "restart" means the person must start again from the survey page. */
  code?: "restart" | "duplicate";
};

const MAX_PAYLOAD = 200_000;

export async function submitSection(_prev: SubmitSectionState, formData: FormData): Promise<SubmitSectionState> {
  const slug = String(formData.get("section") ?? "");
  const open = await getOpenSection(slug);
  if (!open) return { status: "error", message: "This section is closed, so it can't take new answers." };
  const { survey, section } = open;

  const session = await getRespondentSession();
  // Someone who began before there was anything to agree to has to agree now.
  if (!session || session.section !== section.slug || (await mustAgreeFirst(session))) {
    return {
      status: "error",
      code: "restart",
      message: "Please confirm your details again before you submit. Your answers are saved on this device.",
    };
  }

  const raw = String(formData.get("answers") ?? "");
  if (raw.length > MAX_PAYLOAD) return { status: "error", message: "These answers are too long to save." };
  let answers: unknown;
  try {
    answers = JSON.parse(raw || "{}");
  } catch {
    return { status: "error", message: "We couldn't read your answers. Please try again." };
  }

  const result = validateAnswers(section, answers);
  if (!result.ok) {
    // The questions may have changed since this page was opened. Show the current ones.
    refresh();
    return { status: "error", errors: result.errors, message: "Some answers need a fix. They're marked below." };
  }

  try {
    await getSubmissionRepository(await getSurvey(survey.id)).create({ section: section.slug, emailHash: session.emailHash, agreementId: session.agreementId ?? null, answers: result.data });
  } catch (error) {
    if (error instanceof DuplicateSubmissionError) {
      return { status: "error", code: "duplicate", message: `This email has already completed the ${section.title} section. You can still use it for another section.` };
    }
    throw error;
  }

  await endRespondentSession();
  redirect(routes.surveyThankYou(section.slug));
}
