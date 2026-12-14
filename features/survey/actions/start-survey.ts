"use server";

import { redirect } from "next/navigation";
import { routes } from "@/config/routes";
import { readForm, toFieldErrors, type FormState } from "@/lib/form";
import { hashIdentifier } from "@/lib/server/crypto";
import { startSurveyFields, startSurveySchema, type StartSurveyField } from "../schemas/start-survey";
import { startRespondentSession } from "../server/respondent-session";
import { getSubmissionRepository } from "../server/submission-repository";
import { getOpenSection, getSurvey } from "../server/survey";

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

  const { email } = parsed.data;
  const open = await getOpenSection(parsed.data.section);
  if (!open) {
    return { status: "error", fieldErrors: { section: "This section is closed. Choose another one." }, values };
  }
  const { survey, section } = open;
  const emailHash = hashIdentifier(email);

  if (await getSubmissionRepository(await getSurvey(survey.id)).hasSubmitted(emailHash, section.slug)) {
    return {
      status: "error",
      fieldErrors: {
        email: `This email has already completed the ${section.title} section. Thank you for taking part.`,
      },
      values,
    };
  }

  await startRespondentSession({ emailHash, email, section: section.slug });
  redirect(routes.surveySection(section.slug));
}
