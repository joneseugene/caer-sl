import "server-only";
import { and, asc, count, eq, ilike, inArray, or, sql, type SQL } from "drizzle-orm";
import { routes } from "@/config/routes";
import { requireAdmin } from "@/features/auth/server";
import { createResetToken, INVITATION_TTL_MS } from "@/features/auth/server/password-reset";
import { getDb, isUniqueViolation, schema } from "@/lib/db/client";
import { clampPage, readOptions, type ListParams, type Page, type RawParams } from "@/lib/list-params";
import { getAppUrl } from "@/lib/server/env";
import { userRoles, type UserRole } from "@/lib/user-roles";
import { requireDb, RuleError, type Transaction } from "../../questionnaire/server/change-section";
import type { UserInput } from "../user-schema";

const { surveyReviewers, surveys, users } = schema;

export const userSorts = ["name", "role", "added"] as const;
export type UserSort = (typeof userSorts)[number];

export type UserRow = {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  /** Hasn't chosen a password yet. */
  invited: boolean;
  createdAt: Date;
  /** The surveys a reviewer can see. */
  surveys: { id: string; name: string; edition: string }[];
};

/** One page of people who can sign in: searched, filtered, sorted and cut by the database. */
export async function listUsers(list: ListParams<UserSort>, raw: RawParams): Promise<Page<UserRow>> {
  await requireAdmin();
  const db = getDb();
  if (!db) return { rows: [], total: 0, page: 1, pageSize: list.pageSize };

  const pattern = list.search && `%${list.search.replace(/[\\%_]/g, "\\$&")}%`;
  const roles = readOptions(raw, "role", userRoles);
  const where = and(
    roles.length ? inArray(users.role, roles) : undefined,
    pattern ? or(ilike(users.name, pattern), ilike(users.email, pattern)) : undefined,
  );
  const [{ n }] = await db.select({ n: count() }).from(users).where(where);
  const total = Number(n);
  const page = clampPage(list.page, total, list.pageSize);
  const direction = sql.raw(list.direction);
  const order: Record<UserSort, SQL> = {
    name: sql`lower(${users.name}) ${direction}`,
    role: sql`${users.role} ${direction}`,
    added: sql`${users.createdAt} ${direction}`,
  };
  const found = await db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      role: users.role,
      invited: sql<boolean>`${users.passwordHash} is null`,
      createdAt: users.createdAt,
    })
    .from(users)
    .where(where)
    .orderBy(order[list.sort], asc(users.email))
    .limit(list.pageSize)
    .offset((page - 1) * list.pageSize);

  const ids = found.map((u) => u.id);
  const access = ids.length
    ? await db
        .select({ userId: surveyReviewers.userId, id: surveys.id, name: surveys.name, edition: surveys.edition })
        .from(surveyReviewers)
        .innerJoin(surveys, eq(surveys.id, surveyReviewers.surveyId))
        .where(inArray(surveyReviewers.userId, ids))
        .orderBy(surveys.createdAt)
    : [];
  const surveysOf = (userId: string) =>
    access.filter((a) => a.userId === userId).map(({ id, name, edition }) => ({ id, name, edition }));
  return { rows: found.map((u) => ({ ...u, surveys: surveysOf(u.id) })), total, page, pageSize: list.pageSize };
}

async function saveAccess(tx: Transaction, userId: string, input: UserInput) {
  await tx.delete(surveyReviewers).where(eq(surveyReviewers.userId, userId));
  if (input.role !== "reviewer") return;
  const real = await tx.select({ id: surveys.id }).from(surveys).where(inArray(surveys.id, input.surveys));
  if (!real.length) throw new RuleError("Check the marked fields.", { surveys: "Choose at least one survey." });
  await tx.insert(surveyReviewers).values(real.map((s) => ({ userId, surveyId: s.id })));
}

/** A one-time link to choose a password. Making a new one cancels the last. */
async function makeSignInLink(userId: string) {
  const token = await createResetToken(userId, INVITATION_TTL_MS);
  return `${getAppUrl()}${routes.auth.resetPassword}?token=${encodeURIComponent(token)}`;
}

/** Adds someone without a password, and returns the link where they choose one. */
export async function createUser(input: UserInput): Promise<string> {
  try {
    const id = await requireDb().transaction(async (tx) => {
      const [user] = await tx
        .insert(users)
        .values({ name: input.name, email: input.email, role: input.role })
        .returning({ id: users.id });
      await saveAccess(tx, user.id, input);
      return user.id;
    });
    return await makeSignInLink(id);
  } catch (error) {
    if (!isUniqueViolation(error)) throw error;
    throw new RuleError("Check the marked fields.", { email: "Someone with this email is already here." });
  }
}

/**
 * Stops the last admin from going. It locks the admins, so two of them removing
 * each other at the same moment can't leave nobody in charge.
 */
async function requireAnotherAdmin(tx: Transaction, userId: string) {
  const admins = await tx
    .select({ id: users.id })
    .from(users)
    .where(eq(users.role, "admin"))
    .orderBy(users.id)
    .for("update");
  if (!admins.some((a) => a.id !== userId)) throw new RuleError("There must be at least one admin.");
}

/** Saves a name, role and surveys. The email identifies the person, so it stays. */
export async function updateUser(id: string, input: UserInput, changedBy: string) {
  if (id === changedBy && input.role !== "admin") {
    throw new RuleError("Check the marked fields.", { role: "You can't take away your own admin role." });
  }
  await requireDb().transaction(async (tx) => {
    if (input.role !== "admin") await requireAnotherAdmin(tx, id);
    const updated = await tx
      .update(users)
      .set({ name: input.name, role: input.role, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning({ id: users.id });
    if (!updated.length) throw new RuleError("This person is no longer here.");
    await saveAccess(tx, id, input);
  });
}

export async function renewSignInLink(id: string): Promise<string> {
  const [user] = await requireDb().select({ id: users.id }).from(users).where(eq(users.id, id));
  if (!user) throw new RuleError("This person is no longer here.");
  return makeSignInLink(id);
}

/** Their session ends with the account, because the account is read on every request. */
export async function removeUser(id: string, removedBy: string) {
  if (id === removedBy) throw new RuleError("You can't remove your own account.");
  await requireDb().transaction(async (tx) => {
    await requireAnotherAdmin(tx, id);
    await tx.delete(users).where(eq(users.id, id));
  });
}
