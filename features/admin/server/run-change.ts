import "server-only";
import { refresh } from "next/cache";
import { requireAdmin, type CurrentUser } from "@/features/auth/server";
import { isUuid } from "@/lib/validation";
import { RuleError } from "../questionnaire/server/change-section";

export type ActionResult<T = undefined> =
  | { ok: true; data: T }
  /** `errors` holds a message per form field. */
  | { ok: false; message: string; errors?: Partial<Record<string, string>> };

/** Ids come from the browser, so check their shape before the database sees them. */
export function checkId(id: string): string {
  if (!isUuid(String(id))) throw new RuleError("This no longer exists.");
  return id;
}

/** Runs a change for a signed-in admin, and shows the new data when it worked. */
export async function run<T>(change: (admin: CurrentUser) => Promise<T>): Promise<ActionResult<T>> {
  const admin = await requireAdmin();
  try {
    const data = await change(admin);
    refresh();
    return { ok: true, data };
  } catch (error) {
    if (error instanceof RuleError) return { ok: false, message: error.message, errors: error.errors };
    throw error;
  }
}
