import "server-only";
import { eq } from "drizzle-orm";
import { requireAdmin } from "@/features/auth/server";
import type { SectionKey, SiteContent } from "@/features/site-content/defaults";
import { readSection } from "@/features/site-content/sections";
import { getDb, schema } from "@/lib/db/client";
import { requireDb } from "../../questionnaire/server/change-section";

const { siteContent, users } = schema;

export type SavedInfo = { updatedAt: Date; updatedBy: string | null };

/** When each section was last saved, and by whom. A section never saved isn't listed. */
export async function listSavedSections(): Promise<Partial<Record<SectionKey, SavedInfo>>> {
  await requireAdmin();
  const db = getDb();
  if (!db) return {};
  const rows = await db
    .select({ key: siteContent.key, updatedAt: siteContent.updatedAt, updatedBy: users.name })
    .from(siteContent)
    .leftJoin(users, eq(users.id, siteContent.updatedBy));
  return Object.fromEntries(rows.map(({ key, ...info }) => [key, info]));
}

/** What the form starts with: the saved text, or the starting text. Read fresh, not from the website's cache. */
export async function getSectionForEditing<K extends SectionKey>(key: K): Promise<{ content: SiteContent[K]; saved: SavedInfo | null }> {
  await requireAdmin();
  const db = getDb();
  const [row] = db
    ? await db
        .select({ content: siteContent.content, updatedAt: siteContent.updatedAt, updatedBy: users.name })
        .from(siteContent)
        .leftJoin(users, eq(users.id, siteContent.updatedBy))
        .where(eq(siteContent.key, key))
    : [];
  return { content: readSection(key, row?.content), saved: row ? { updatedAt: row.updatedAt, updatedBy: row.updatedBy } : null };
}

export async function saveSection(key: SectionKey, content: Record<string, unknown>, adminId: string) {
  const now = new Date();
  await requireDb()
    .insert(siteContent)
    .values({ key, content, updatedAt: now, updatedBy: adminId })
    .onConflictDoUpdate({ target: siteContent.key, set: { content, updatedAt: now, updatedBy: adminId } });
}

/** Back to the starting text from the code. */
export async function resetSection(key: SectionKey) {
  await requireDb().delete(siteContent).where(eq(siteContent.key, key));
}
