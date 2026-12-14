import "server-only";
import { eq, sql } from "drizzle-orm";
import { connection } from "next/server";
import { getDb, schema } from "@/lib/db/client";
import { isUuid } from "@/lib/validation";

const { partners } = schema;

/** The partners to show on the website, A to Z, without their image files. */
export async function listShownPartners() {
  await connection();
  const db = getDb();
  if (!db) return [];
  return db
    .select({ id: partners.id, name: partners.name, url: partners.url, updatedAt: partners.updatedAt })
    .from(partners)
    .where(eq(partners.active, true))
    .orderBy(sql`lower(${partners.name})`);
}

export async function getPartnerLogo(id: string) {
  const db = getDb();
  if (!db || !isUuid(id)) return null;
  const [row] = await db.select({ logo: partners.logo, type: partners.logoType }).from(partners).where(eq(partners.id, id));
  return row ?? null;
}
