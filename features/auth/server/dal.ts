import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { routes } from "@/config/routes";
import { getAdminRepository } from "./admin-repository";
import { readAdminSession } from "./session";

/** What the UI may know about the signed-in admin. Never the password hash. */
export type CurrentAdmin = { id: string; email: string; name: string };

/** Data access layer: the one place that turns a session cookie into a user. */
export const getCurrentAdmin = cache(async (): Promise<CurrentAdmin | null> => {
  const session = await readAdminSession();
  if (!session) return null;
  const admin = await getAdminRepository().findById(session.adminId);
  return admin ? { id: admin.id, email: admin.email, name: admin.name } : null;
});

/** Use at the top of every admin page, layout, action and route handler. */
export async function requireAdmin(): Promise<CurrentAdmin> {
  const admin = await getCurrentAdmin();
  if (!admin) redirect(routes.auth.login);
  return admin;
}
