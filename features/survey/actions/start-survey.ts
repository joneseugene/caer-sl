"use server";

import { redirect } from "next/navigation";
import { routes } from "@/config/routes";
import { readForm, toFieldErrors, type FormState } from "@/lib/form";
import { hashIdentifier } from "@/lib/server/crypto";
import { getSection } from "../data/sections";
import { startSurveyFields, startSurveySchema, type StartSurveyField } from "../schemas/start-survey";
import { startRespondentSession } from "../server/respondent-session";
import { getSubmissionRepository } from "../server/submission-repository";

/**
 * Checks consent and email, stops a second submission of the same section
 * from the same email, then opens the chosen section.
 */
export async function startSurvey(
  _prev: FormState<StartSurveyField>,
  formData: FormData,
): Promise<FormState<StartSurveyField>> {
  const values = readForm(formData, startSurveyFields);
  const parsed = startSurveySchema.safeParse(values);
  if (!parsed.success) {
    return { status: "error", fieldErrors: toFieldErrors(parsed.error), values };
  }

  const { email, section } = parsed.data;
  const emailHash = hashIdentifier(email);

  if (await getSubmissionRepository().hasSubmitted(emailHash, section)) {
    const title = getSection(section)?.title ?? "this";
    return {
      status: "error",
      fieldErrors: {
        email: `This email has already completed the ${title} section. Thank you for taking part.`,
      },
      values,
    };
  }

  await startRespondentSession({ emailHash, section });
  redirect(routes.surveySection(section));
}
