import "server-only";
import { and, asc, count, eq, ilike, like, or, sql } from "drizzle-orm";
import { requireAdmin } from "@/features/auth/server";
import { getDb, isUniqueViolation, schema, type Database } from "@/lib/db/client";
import { clampPage, readOptions, type ListParams, type Page, type RawParams } from "@/lib/list-params";
import type { RichNode } from "@/lib/rich-text";
import { requireDb, RuleError } from "../../questionnaire/server/change-section";
import { visibilityStatuses } from "../../shared/visibility";
import { slugify, type EventInput } from "../event-schema";

const { events } = schema;

export const eventSorts = ["date", "title"] as const;

export type EventRow = {
  id: string;
  slug: string;
  title: string;
  location: string | null;
  startsOn: Date;
  endsOn: Date | null;
  active: boolean;
  hasImage: boolean;
  imageAlt: string | null;
  updatedAt: Date;
};

const rowColumns = {
  id: events.id,
  slug: events.slug,
  title: events.title,
  location: events.location,
  startsOn: events.startsOn,
  endsOn: events.endsOn,
  active: events.active,
  hasImage: sql<boolean>`${events.image} is not null`,
  imageAlt: events.imageAlt,
  updatedAt: events.updatedAt,
};

/** One page of events: searched, filtered, sorted and cut by the database. */
export async function listEvents(list: ListParams<(typeof eventSorts)[number]>, raw: RawParams): Promise<Page<EventRow>> {
  await requireAdmin();
  const db = getDb();
  if (!db) return { rows: [], total: 0, page: 1, pageSize: list.pageSize };
  const pattern = list.search && `%${list.search.replace(/[\\%_]/g, "\\$&")}%`;
  const statuses = readOptions(raw, "status", visibilityStatuses);
  const where = and(
    statuses.length === 1 ? eq(events.active, statuses[0] === "shown") : undefined,
    pattern ? or(ilike(events.title, pattern), ilike(events.location, pattern), ilike(events.summary, pattern)) : undefined,
  );
  const [{ n }] = await db.select({ n: count() }).from(events).where(where);
  const total = Number(n);
  const page = clampPage(list.page, total, list.pageSize);
  const column = list.sort === "title" ? sql`lower(${events.title})` : sql`${events.startsOn}`;
  const rows = await db
    .select(rowColumns)
    .from(events)
    .where(where)
    .orderBy(sql`${column} ${sql.raw(list.direction)}`, asc(events.id))
    .limit(list.pageSize)
    .offset((page - 1) * list.pageSize);
  return { rows, total, page, pageSize: list.pageSize };
}

export type EditableEvent = EventRow & { summary: string; details: RichNode; url: string | null; urlLabel: string | null };

/** Everything the form shows, without the picture's bytes. */
export async function getEvent(id: string): Promise<EditableEvent | null> {
  await requireAdmin();
  const db = getDb();
  if (!db) return null;
  const [row] = await db
    .select({ ...rowColumns, summary: events.summary, details: events.details, url: events.url, urlLabel: events.urlLabel })
    .from(events)
    .where(eq(events.id, id));
  return row ?? null;
}

export type EventImage = { image: Buffer; imageType: string };
type EventChange = Partial<EventInput & { details: RichNode; active: boolean }> & Partial<EventImage | { image: null; imageType: null }>;

/** "climate-week", or "climate-week-2" when that is taken. */
async function freeSlug(db: Database, title: string): Promise<string> {
  const base = slugify(title) || "event";
  const rows = await db
    .select({ slug: events.slug })
    .from(events)
    .where(or(eq(events.slug, base), like(events.slug, `${base}-%`)));
  const taken = new Set(rows.map((r) => r.slug));
  let slug = base;
  for (let n = 2; taken.has(slug); n++) slug = `${base}-${n}`;
  return slug;
}

export async function createEvent(input: EventInput & { details: RichNode; active: boolean }, image: EventImage | null): Promise<string> {
  const db = requireDb();
  // Two events with the same title saved at once: the second tries again.
  for (let attempt = 0; ; attempt++) {
    try {
      const [row] = await db
        .insert(events)
        .values({ ...input, ...image, slug: await freeSlug(db, input.title) })
        .returning({ id: events.id });
      return row.id;
    } catch (error) {
      if (attempt < 2 && isUniqueViolation(error)) continue;
      throw error;
    }
  }
}

/** Changes only what is given. The web address stays, so shared links keep working. */
export async function updateEvent(id: string, change: EventChange) {
  const updated = await requireDb()
    .update(events)
    .set({ ...change, updatedAt: new Date() })
    .where(eq(events.id, id))
    .returning({ id: events.id });
  if (!updated.length) throw new RuleError("This event is no longer here.");
}

export async function deleteEvent(id: string) {
  await requireDb().delete(events).where(eq(events.id, id));
}
