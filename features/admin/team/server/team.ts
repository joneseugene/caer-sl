import "server-only";
import { asc, eq, sql } from "drizzle-orm";
import { requireAdmin } from "@/features/auth/server";
import { getDb, schema } from "@/lib/db/client";
import { requireDb, RuleError } from "../../questionnaire/server/change-section";
import type { PhotoChange } from "../../shared/photo";
import type { TeamInput } from "../team-schema";

const { teamMembers } = schema;

export type TeamRow = {
  id: string;
  name: string;
  role: string;
  bio: string | null;
  url: string | null;
  hasPhoto: boolean;
  active: boolean;
  updatedAt: Date;
};

const order = [asc(teamMembers.position), asc(teamMembers.createdAt)];

/** Everyone, in the order the Team page shows them. A team is small, so there are no pages. */
export async function listTeam(): Promise<TeamRow[]> {
  await requireAdmin();
  const db = getDb();
  if (!db) return [];
  return db
    .select({
      id: teamMembers.id,
      name: teamMembers.name,
      role: teamMembers.role,
      bio: teamMembers.bio,
      url: teamMembers.url,
      hasPhoto: sql<boolean>`${teamMembers.photo} is not null`,
      active: teamMembers.active,
      updatedAt: teamMembers.updatedAt,
    })
    .from(teamMembers)
    .orderBy(...order);
}

/** New people go to the end. */
export async function createTeamMember(input: TeamInput, photo: PhotoChange) {
  const db = requireDb();
  await db.insert(teamMembers).values({
    ...input,
    ...(photo?.photo && photo),
    position: sql`(select coalesce(max(${teamMembers.position}), -1) + 1 from ${teamMembers})`,
  });
}

/** Changes only what is given. */
export async function updateTeamMember(id: string, change: Partial<TeamInput & { active: boolean }>, photo?: PhotoChange) {
  const updated = await requireDb()
    .update(teamMembers)
    .set({ ...change, ...photo, updatedAt: new Date() })
    .where(eq(teamMembers.id, id))
    .returning({ id: teamMembers.id });
  if (!updated.length) throw new RuleError("This person is no longer here.");
}

/** Swaps a person with the one before (-1) or after (1), and numbers everyone again from 0. */
export async function moveTeamMember(id: string, step: -1 | 1) {
  await requireDb().transaction(async (tx) => {
    const ids = (await tx.select({ id: teamMembers.id }).from(teamMembers).orderBy(...order).for("update")).map((r) => r.id);
    const from = ids.indexOf(id);
    if (from < 0) throw new RuleError("This person is no longer here.");
    const to = from + step;
    if (to < 0 || to >= ids.length) return;
    [ids[from], ids[to]] = [ids[to], ids[from]];
    for (const [position, each] of ids.entries()) {
      await tx.update(teamMembers).set({ position }).where(eq(teamMembers.id, each));
    }
  });
}

export async function deleteTeamMember(id: string) {
  await requireDb().delete(teamMembers).where(eq(teamMembers.id, id));
}
