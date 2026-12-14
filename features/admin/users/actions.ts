"use server";

import { toFieldErrors } from "@/lib/form";
import { RuleError } from "../questionnaire/server/change-section";
import { checkId, run, type ActionResult } from "../server/run-change";
import * as users from "./server/users";
import { userSchema } from "./user-schema";

/** Adds a person when `id` is null and returns their sign-in link; otherwise saves their details. */
export async function saveUserAction(id: string | null, input: unknown): Promise<ActionResult<string | null>> {
  return run(async (admin) => {
    const parsed = userSchema.safeParse(input);
    if (!parsed.success) throw new RuleError("Check the marked fields.", toFieldErrors(parsed.error));
    if (!id) return users.createUser(parsed.data);
    await users.updateUser(checkId(id), parsed.data, admin.id);
    return null;
  });
}

export async function renewSignInLinkAction(id: string) {
  return run(() => users.renewSignInLink(checkId(id)));
}

export async function removeUserAction(id: string) {
  return run((admin) => users.removeUser(checkId(id), admin.id));
}
