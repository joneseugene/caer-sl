"use server";

import { toFieldErrors } from "@/lib/form";
import { RuleError } from "../questionnaire/server/change-section";
import { checkId, run, type ActionResult } from "../server/run-change";
import { pickSurveyAction } from "./pick-survey";
import * as surveys from "./server/surveys";
import { surveySchema } from "./survey-schema";

/** Creates a survey when `id` is null, and shows it in the admin area. */
export async function saveSurveyAction(
  id: string | null,
  input: Record<string, string>,
  copyFrom: string,
): Promise<ActionResult> {
  return run(async () => {
    const parsed = surveySchema.safeParse(input);
    if (!parsed.success) throw new RuleError("Check the marked fields.", toFieldErrors(parsed.error));
    if (id) await surveys.updateSurvey(checkId(id), parsed.data);
    else await pickSurveyAction(await surveys.createSurvey(parsed.data, copyFrom ? checkId(copyFrom) : null));
    return undefined;
  });
}

export async function setSurveyPublishedAction(id: string, published: boolean) {
  return run(() => surveys.setSurveyPublished(checkId(id), published === true));
}

export async function endSurveyAction(id: string) {
  return run(() => surveys.endSurvey(checkId(id)));
}

export async function deleteSurveyAction(id: string) {
  return run(() => surveys.deleteSurvey(checkId(id)));
}
