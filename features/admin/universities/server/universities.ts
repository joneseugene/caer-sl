import "server-only";
import { and, asc, count, eq, ilike, sql } from "drizzle-orm";
import { requireAdmin } from "@/features/auth/server";
import { getDb, isUniqueViolation, schema } from "@/lib/db/client";
import { clampPage, readOptions, type ListParams, type Page, type RawParams } from "@/lib/list-params";
import { requireDb, RuleError } from "../../questionnaire/server/change-section";
import { visibilityStatuses } from "../../shared/visibility";

const { submissions, universities } = schema;

export const universitySorts = ["name", "added"] as const;
export type UniversityRow = { id: string; name: string; active: boolean; createdAt: Date };

/** One page of the list: searched, filtered, sorted and cut by the database. */
export async function listUniversities(
  list: ListParams<(typeof universitySorts)[number]>,
  raw: RawParams,
): Promise<Page<UniversityRow>> {
  await requireAdmin();
  const db = getDb();
  if (!db) return { rows: [], total: 0, page: 1, pageSize: list.pageSize };
  const statuses = readOptions(raw, "status", visibilityStatuses);
  const where = and(
    statuses.length === 1 ? eq(universities.active, statuses[0] === "shown") : undefined,
    list.search ? ilike(universities.name, `%${list.search.replace(/[\\%_]/g, "\\$&")}%`) : undefined,
  );
  const [{ n }] = await db.select({ n: count() }).from(universities).where(where);
  const total = Number(n);
  const page = clampPage(list.page, total, list.pageSize);
  const column = list.sort === "added" ? sql`${universities.createdAt}` : sql`lower(${universities.name})`;
  const rows = await db
    .select({ id: universities.id, name: universities.name, active: universities.active, createdAt: universities.createdAt })
    .from(universities)
    .where(where)
    .orderBy(sql`${column} ${sql.raw(list.direction)}`, asc(universities.id))
    .limit(list.pageSize)
    .offset((page - 1) * list.pageSize);
  return { rows, total, page, pageSize: list.pageSize };
}

/** Adds the names that aren't there yet, and says how many that was. */
export async function addUniversities(names: string[]): Promise<{ added: number; skipped: number }> {
  return requireDb().transaction(async (tx) => {
    // One at a time, so two admins can't add the same one.
    await tx.execute(sql`lock table ${universities} in share row exclusive mode`);
    const existing = await tx.select({ value: universities.value, name: universities.name }).from(universities);
    const taken = new Set(existing.map((u) => u.name.toLowerCase()));
    const values = new Set(existing.map((u) => u.value));
    const rows: { value: string; name: string }[] = [];
    for (const name of names) {
      if (taken.has(name.toLowerCase())) continue;
      // A renamed university keeps its first name in past answers, so that text isn't free.
      let value = name;
      for (let n = 2; values.has(value); n++) value = `${name} (${n})`;
      taken.add(name.toLowerCase());
      values.add(value);
      rows.push({ value, name });
    }
    if (!rows.length) {
      throw new RuleError(
        names.length === 1 ? "This university is already in the list." : "These universities are all in the list already.",
      );
    }
    await tx.insert(universities).values(rows);
    return { added: rows.length, skipped: names.length - rows.length };
  });
}

async function update(id: string, change: Partial<Pick<UniversityRow, "name" | "active">>) {
  const updated = await requireDb()
    .update(universities)
    .set(change)
    .where(eq(universities.id, id))
    .returning({ id: universities.id });
  if (!updated.length) throw new RuleError("This university is no longer in the list.");
}

/** Past answers show the new name too. */
export async function renameUniversity(id: string, name: string) {
  try {
    await update(id, { name });
  } catch (error) {
    if (isUniqueViolation(error)) throw new RuleError("Another university in the list has this name.");
    throw error;
  }
}

export const setUniversityActive = (id: string, active: boolean) => update(id, { active });

/** One that people have chosen can only be hidden, so their answers keep a name. */
export async function deleteUniversity(id: string) {
  await requireDb().transaction(async (tx) => {
    const [university] = await tx.select().from(universities).where(eq(universities.id, id)).for("update");
    if (!university) return;
    const [{ n }] = await tx
      .select({ n: count() })
      .from(submissions)
      .where(
        sql`jsonb_path_exists(${submissions.answers}, '$.** ? (@ == $name)', jsonb_build_object('name', ${university.value}::text))`,
      );
    const used = Number(n);
    if (used > 0) {
      throw new RuleError(
        `${used === 1 ? "One response names" : `${used} responses name`} this university, so it can't be deleted. Hide it instead.`,
      );
    }
    await tx.delete(universities).where(eq(universities.id, id));
  });
}
