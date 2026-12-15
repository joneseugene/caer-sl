import "server-only";
import { desc, eq, sql } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";
import { getDb, schema } from "@/lib/db/client";
import { isUuid } from "@/lib/validation";

const { testimonials } = schema;

/** Changing a testimonial expires this, so the website shows it at once. */
export const TESTIMONIALS_TAG = "testimonials";

export type PublicTestimonial = { id: string; quote: string; name: string; role: string | null; hasPhoto: boolean; updatedAt: Date };

/** The testimonials shown on the website, newest first, without their photos. */
export async function listShownTestimonials(): Promise<PublicTestimonial[]> {
  "use cache";
  cacheTag(TESTIMONIALS_TAG);
  try {
    const db = getDb();
    if (!db) return [];
    return await db
      .select({
        id: testimonials.id,
        quote: testimonials.quote,
        name: testimonials.name,
        role: testimonials.role,
        hasPhoto: sql<boolean>`${testimonials.photo} is not null`,
        updatedAt: testimonials.updatedAt,
      })
      .from(testimonials)
      .where(eq(testimonials.active, true))
      .orderBy(desc(testimonials.createdAt));
  } catch (error) {
    // The home page still shows. Try the database again soon.
    console.error(error);
    cacheLife("seconds");
    return [];
  }
}

export async function getTestimonialPhoto(id: string) {
  const db = getDb();
  if (!db || !isUuid(id)) return null;
  const [row] = await db
    .select({ photo: testimonials.photo, type: testimonials.photoType })
    .from(testimonials)
    .where(eq(testimonials.id, id));
  return row?.photo && row.type ? { photo: row.photo, type: row.type } : null;
}
