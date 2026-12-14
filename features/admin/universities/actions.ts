"use server";

import { RuleError } from "../questionnaire/server/change-section";
import { checkId, run } from "../server/run-change";
import * as universities from "./server/universities";
import { splitNames, universityName, universityNames } from "./university-schema";

export async function addUniversitiesAction(text: string) {
  return run(async () => {
    const parsed = universityNames.safeParse(splitNames(String(text)));
    if (!parsed.success) throw new RuleError(parsed.error.issues[0].message);
    return universities.addUniversities(parsed.data);
  });
}

export async function renameUniversityAction(id: string, name: string) {
  return run(async () => {
    const parsed = universityName.safeParse(name);
    if (!parsed.success) throw new RuleError(parsed.error.issues[0].message);
    await universities.renameUniversity(checkId(id), parsed.data);
  });
}

export async function setUniversityActiveAction(id: string, active: boolean) {
  return run(async () => universities.setUniversityActive(checkId(id), active === true));
}

export async function deleteUniversityAction(id: string) {
  return run(async () => universities.deleteUniversity(checkId(id)));
}
