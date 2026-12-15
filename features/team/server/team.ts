import "server-only";
import { asc, eq, sql } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";
import { getDb, schema } from "@/lib/db/client";
import { isUuid } from "@/lib/validation";

const { teamMembers } = schema;

/** Changing the team expires this, so the website shows it at once. */
export const TEAM_TAG = "team";

export type PublicTeamMember = {
  id: string;
  name: string;
  role: string;
  bio: string | null;
  url: string | null;
  hasPhoto: boolean;
  updatedAt: Date;
};

/** The people shown on the website, in the admins' order, without their photos. */
export async function listShownTeam(): Promise<PublicTeamMember[]> {
  "use cache";
  cacheTag(TEAM_TAG);
  try {
    const db = getDb();
    if (!db) return [];
    return await db
      .select({
        id: teamMembers.id,
        name: teamMembers.name,
        role: teamMembers.role,
        bio: teamMembers.bio,
        url: teamMembers.url,
        hasPhoto: sql<boolean>`${teamMembers.photo} is not null`,
        updatedAt: teamMembers.updatedAt,
      })
      .from(teamMembers)
      .where(eq(teamMembers.active, true))
      .orderBy(asc(teamMembers.position), asc(teamMembers.createdAt));
  } catch (error) {
    // The page still shows. Try the database again soon.
    console.error(error);
    cacheLife("seconds");
    return [];
  }
}

export async function getTeamPhoto(id: string) {
  const db = getDb();
  if (!db || !isUuid(id)) return null;
  const [row] = await db.select({ photo: teamMembers.photo, type: teamMembers.photoType }).from(teamMembers).where(eq(teamMembers.id, id));
  return row?.photo && row.type ? { photo: row.photo, type: row.type } : null;
}
