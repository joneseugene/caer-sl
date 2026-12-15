import "server-only";
import { and, desc, eq, sql } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";
import { getDb, schema } from "@/lib/db/client";
import type { RichNode } from "@/lib/rich-text";
import { isUuid } from "@/lib/validation";

const { events } = schema;

/** Changing an event expires this, so the website shows it at once. */
export const EVENTS_TAG = "events";

export type PublicEvent = {
  id: string;
  slug: string;
  title: string;
  summary: string;
  startsOn: Date;
  endsOn: Date | null;
  location: string | null;
  url: string | null;
  urlLabel: string | null;
  hasImage: boolean;
  imageAlt: string | null;
  updatedAt: Date;
};

const columns = {
  id: events.id,
  slug: events.slug,
  title: events.title,
  summary: events.summary,
  startsOn: events.startsOn,
  endsOn: events.endsOn,
  location: events.location,
  url: events.url,
  urlLabel: events.urlLabel,
  hasImage: sql<boolean>`${events.image} is not null`,
  imageAlt: events.imageAlt,
  updatedAt: events.updatedAt,
};

/** The events shown on the website, newest first, without their pictures. */
export async function listShownEvents(): Promise<PublicEvent[]> {
  "use cache";
  cacheTag(EVENTS_TAG);
  try {
    const db = getDb();
    if (!db) return [];
    return await db.select(columns).from(events).where(eq(events.active, true)).orderBy(desc(events.startsOn), desc(events.createdAt));
  } catch (error) {
    // The home page still shows. Try the database again soon.
    console.error(error);
    cacheLife("seconds");
    return [];
  }
}

/** One shown event with its full story, or null. */
export async function getShownEvent(slug: string): Promise<(PublicEvent & { details: RichNode }) | null> {
  "use cache";
  cacheTag(EVENTS_TAG);
  const db = getDb();
  if (!db) return null;
  const [row] = await db
    .select({ ...columns, details: events.details })
    .from(events)
    .where(and(eq(events.slug, slug), eq(events.active, true)));
  return row ?? null;
}

export async function getEventImage(id: string) {
  const db = getDb();
  if (!db || !isUuid(id)) return null;
  const [row] = await db.select({ image: events.image, type: events.imageType }).from(events).where(eq(events.id, id));
  return row?.image && row.type ? { image: row.image, type: row.type } : null;
}
