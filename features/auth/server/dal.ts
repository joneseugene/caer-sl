import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { routes } from "@/config/routes";
import type { UserRole } from "@/lib/user-roles";
import { getAdminRepository } from "./admin-repository";
import { readAdminSession } from "./session";

/** What the UI may know about the signed-in person. Never the password hash. */
export type CurrentUser = { id: string; email: string; name: string; role: UserRole };

/** Data access layer: the one place that turns a session cookie into a user. */
export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  const session = await readAdminSession();
  if (!session) return null;
  // Read on every request, so a changed role or a removed account counts at once.
  const user = await getAdminRepository().findById(session.adminId);
  return user ? { id: user.id, email: user.email, name: user.name, role: user.role } : null;
});

/** Anyone signed in. Which surveys they may read is decided in features/admin/server/survey-access.ts. */
export async function requireUser(): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) redirect(routes.auth.login);
  return user;
}

/** Admins only. Use at the top of every query and action that manages something. */
export async function requireAdmin(): Promise<CurrentUser> {
  const user = await requireUser();
  if (user.role !== "admin") redirect(routes.admin.dashboard);
  return user;
}
