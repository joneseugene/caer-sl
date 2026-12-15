import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { getDb, schema } from "@/lib/db/client";
import type { SectionKey, SiteContent } from "../defaults";
import { readSection } from "../sections";

/** Saving website content expires this, so the change shows at once. */
export const SITE_CONTENT_TAG = "site-content";

/** Every saved section, cached until an admin changes one. */
async function readSaved(): Promise<Record<string, unknown>> {
  "use cache";
  cacheTag(SITE_CONTENT_TAG);
  try {
    const db = getDb();
    if (!db) return {};
    const rows = await db.select({ key: schema.siteContent.key, content: schema.siteContent.content }).from(schema.siteContent);
    return Object.fromEntries(rows.map((r) => [r.key, r.content]));
  } catch (error) {
    // The site still shows, with its starting text. Try the database again soon.
    console.error(error);
    cacheLife("seconds");
    return {};
  }
}

/** The wording of one part of the website. */
export async function getSiteContent<K extends SectionKey>(key: K): Promise<SiteContent[K]> {
  return readSection(key, (await readSaved())[key]);
}
