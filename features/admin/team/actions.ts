"use server";

import { updateTag } from "next/cache";
import { TEAM_TAG } from "@/features/team/server/team";
import { readForm, toFieldErrors } from "@/lib/form";
import { RuleError } from "../questionnaire/server/change-section";
import { readPhotoChange } from "../shared/photo";
import { checkId, run } from "../server/run-change";
import * as team from "./server/team";
import { teamFields, teamSchema } from "./team-schema";

/**
 * Adds a person when `id` is null; otherwise saves them. The form has
 * the fields in teamFields, maybe a "photo" file, and "removePhoto".
 */
export async function saveTeamMemberAction(id: string | null, form: FormData) {
  return run(async () => {
    const parsed = teamSchema.safeParse(readForm(form, teamFields));
    const photo = await readPhotoChange(form);
    if (!parsed.success || photo.problem) {
      throw new RuleError("Check the marked fields.", { photo: photo.problem, ...(!parsed.success && toFieldErrors(parsed.error)) });
    }
    if (id) await team.updateTeamMember(checkId(id), parsed.data, photo.change);
    else await team.createTeamMember(parsed.data, photo.change);
    updateTag(TEAM_TAG);
  });
}

export async function setTeamMemberActiveAction(id: string, active: boolean) {
  return run(async () => {
    await team.updateTeamMember(checkId(id), { active: active === true });
    updateTag(TEAM_TAG);
  });
}

export async function moveTeamMemberAction(id: string, step: -1 | 1) {
  return run(async () => {
    await team.moveTeamMember(checkId(id), step === -1 ? -1 : 1);
    updateTag(TEAM_TAG);
  });
}

export async function deleteTeamMemberAction(id: string) {
  return run(async () => {
    await team.deleteTeamMember(checkId(id));
    updateTag(TEAM_TAG);
  });
}
