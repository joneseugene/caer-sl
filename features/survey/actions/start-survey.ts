"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { routes } from "@/config/routes";
import { agreementKey } from "@/features/legal/documents";
import { listCurrentVersions, recordAgreement } from "@/features/legal/server/legal";
import { readForm, toFieldErrors, type FormState } from "@/lib/form";
import { hashIdentifier } from "@/lib/server/crypto";
import { startSurveyFields, startSurveySchema, type StartSurveyField } from "../schemas/start-survey";
import { startRespondentSession } from "../server/respondent-session";
import { getSubmissionRepository } from "../server/submission-repository";
import { getOpenSection, getSurvey } from "../server/survey";

/**
 * Checks consent, agreement to the current terms and email, stops a second submission of the same section
 * from the same email, records the agreement, then opens the chosen section.
 */
export async function startSurvey(
  _prev: FormState<StartSurveyField>,
  formData: FormData,
): Promise<FormState<StartSurveyField>> {
  const values = readForm(formData, startSurveyFields);
  const versions = await listCurrentVersions();
  const parsed = startSurveySchema(versions.length > 0).safeParse(values);
  if (!parsed.success) {
    return { status: "error", fieldErrors: toFieldErrors(parsed.error), values };
  }

  // An admin published a new version while this page was open. People agree to what they could read.
  if (String(formData.get("versions") ?? "") !== agreementKey(versions)) {
    refresh();
    return { status: "error", fieldErrors: { agree: "These have just been updated. Please read them and agree again." }, values };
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
        email: `This email has already completed the ${section.title} section. You can still use it for another section.`,
      },
      values,
    };
  }

  const agreementId = (await recordAgreement({ emailHash, section: section.slug }, versions)) ?? undefined;
  await startRespondentSession({ emailHash, email, section: section.slug, agreementId });
  redirect(routes.surveySection(section.slug));
}
