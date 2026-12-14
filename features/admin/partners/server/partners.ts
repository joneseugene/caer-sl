import "server-only";
import { and, asc, count, eq, ilike, or, sql } from "drizzle-orm";
import { requireAdmin } from "@/features/auth/server";
import { getDb, schema } from "@/lib/db/client";
import { clampPage, readOptions, type ListParams, type Page, type RawParams } from "@/lib/list-params";
import { requireDb, RuleError } from "../../questionnaire/server/change-section";
import { visibilityStatuses } from "../../shared/visibility";
import type { LogoType, PartnerInput } from "../partner-schema";

const { partners } = schema;

export const partnerSorts = ["name", "added"] as const;
export type PartnerRow = { id: string; name: string; url: string | null; active: boolean; createdAt: Date; updatedAt: Date };

/** One page of partners: searched, filtered, sorted and cut by the database. */
export async function listPartners(list: ListParams<(typeof partnerSorts)[number]>, raw: RawParams): Promise<Page<PartnerRow>> {
  await requireAdmin();
  const db = getDb();
  if (!db) return { rows: [], total: 0, page: 1, pageSize: list.pageSize };
  const pattern = list.search && `%${list.search.replace(/[\\%_]/g, "\\$&")}%`;
  const statuses = readOptions(raw, "status", visibilityStatuses);
  const where = and(
    statuses.length === 1 ? eq(partners.active, statuses[0] === "shown") : undefined,
    pattern ? or(ilike(partners.name, pattern), ilike(partners.url, pattern)) : undefined,
  );
  const [{ n }] = await db.select({ n: count() }).from(partners).where(where);
  const total = Number(n);
  const page = clampPage(list.page, total, list.pageSize);
  const column = list.sort === "added" ? sql`${partners.createdAt}` : sql`lower(${partners.name})`;
  const { id, name, url, active, createdAt, updatedAt } = partners;
  const rows = await db
    .select({ id, name, url, active, createdAt, updatedAt })
    .from(partners)
    .where(where)
    .orderBy(sql`${column} ${sql.raw(list.direction)}`, asc(partners.id))
    .limit(list.pageSize)
    .offset((page - 1) * list.pageSize);
  return { rows, total, page, pageSize: list.pageSize };
}

export type Logo = { logo: Buffer; logoType: LogoType };

/** What the file really is, from its first bytes. Its name and stated type can be wrong. */
export function readLogoType(file: Buffer): LogoType | null {
  const start = file.toString("latin1", 0, 12);
  if (start.startsWith("\x89PNG\r\n\x1a\n")) return "image/png";
  if (start.startsWith("\xff\xd8\xff")) return "image/jpeg";
  if (start.startsWith("RIFF") && start.endsWith("WEBP")) return "image/webp";
  return null;
}

export async function createPartner(input: PartnerInput, logo: Logo) {
  await requireDb().insert(partners).values({ ...input, ...logo });
}

/** Changes only what is given, so the logo stays when there is no new one. */
export async function updatePartner(id: string, change: Partial<PartnerInput & Logo & { active: boolean }>) {
  const updated = await requireDb()
    .update(partners)
    .set({ ...change, updatedAt: new Date() })
    .where(eq(partners.id, id))
    .returning({ id: partners.id });
  if (!updated.length) throw new RuleError("This partner is no longer here.");
}

export async function deletePartner(id: string) {
  await requireDb().delete(partners).where(eq(partners.id, id));
}
