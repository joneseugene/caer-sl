import "server-only";
import { and, asc, count, eq, ilike, or, sql } from "drizzle-orm";
import { requireAdmin } from "@/features/auth/server";
import { getDb, schema } from "@/lib/db/client";
import { clampPage, readOptions, type ListParams, type Page, type RawParams } from "@/lib/list-params";
import { requireDb, RuleError } from "../../questionnaire/server/change-section";
import type { PhotoChange } from "../../shared/photo";
import { visibilityStatuses } from "../../shared/visibility";
import type { TestimonialInput } from "../testimonial-schema";

const { testimonials } = schema;

export const testimonialSorts = ["added", "name"] as const;

export type TestimonialRow = {
  id: string;
  quote: string;
  name: string;
  role: string | null;
  hasPhoto: boolean;
  active: boolean;
  createdAt: Date;
  updatedAt: Date;
};

/** One page of testimonials: searched, filtered, sorted and cut by the database. */
export async function listTestimonials(list: ListParams<(typeof testimonialSorts)[number]>, raw: RawParams): Promise<Page<TestimonialRow>> {
  await requireAdmin();
  const db = getDb();
  if (!db) return { rows: [], total: 0, page: 1, pageSize: list.pageSize };
  const pattern = list.search && `%${list.search.replace(/[\\%_]/g, "\\$&")}%`;
  const statuses = readOptions(raw, "status", visibilityStatuses);
  const where = and(
    statuses.length === 1 ? eq(testimonials.active, statuses[0] === "shown") : undefined,
    pattern ? or(ilike(testimonials.name, pattern), ilike(testimonials.role, pattern), ilike(testimonials.quote, pattern)) : undefined,
  );
  const [{ n }] = await db.select({ n: count() }).from(testimonials).where(where);
  const total = Number(n);
  const page = clampPage(list.page, total, list.pageSize);
  const column = list.sort === "name" ? sql`lower(${testimonials.name})` : sql`${testimonials.createdAt}`;
  const rows = await db
    .select({
      id: testimonials.id,
      quote: testimonials.quote,
      name: testimonials.name,
      role: testimonials.role,
      hasPhoto: sql<boolean>`${testimonials.photo} is not null`,
      active: testimonials.active,
      createdAt: testimonials.createdAt,
      updatedAt: testimonials.updatedAt,
    })
    .from(testimonials)
    .where(where)
    .orderBy(sql`${column} ${sql.raw(list.direction)}`, asc(testimonials.id))
    .limit(list.pageSize)
    .offset((page - 1) * list.pageSize);
  return { rows, total, page, pageSize: list.pageSize };
}

/** How many the website shows, whatever the list's search and filters. */
export async function countShownTestimonials(): Promise<number> {
  const db = getDb();
  if (!db) return 0;
  const [{ n }] = await db.select({ n: count() }).from(testimonials).where(eq(testimonials.active, true));
  return Number(n);
}

export async function createTestimonial(input: TestimonialInput & { active: boolean }, photo: PhotoChange) {
  await requireDb()
    .insert(testimonials)
    .values({ ...input, ...(photo?.photo && photo) });
}

/** Changes only what is given. */
export async function updateTestimonial(id: string, change: Partial<TestimonialInput & { active: boolean }>, photo?: PhotoChange) {
  const updated = await requireDb()
    .update(testimonials)
    .set({ ...change, ...photo, updatedAt: new Date() })
    .where(eq(testimonials.id, id))
    .returning({ id: testimonials.id });
  if (!updated.length) throw new RuleError("This testimonial is no longer here.");
}

export async function deleteTestimonial(id: string) {
  await requireDb().delete(testimonials).where(eq(testimonials.id, id));
}
