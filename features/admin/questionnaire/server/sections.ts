import "server-only";
import { count, eq, inArray, sql } from "drizzle-orm";
import { isUniqueViolation, schema } from "@/lib/db/client";
import { allQuestions, type SurveySection } from "@/features/survey/questionnaire";
import type { SectionInput } from "../section-schema";
import { changeSection, requireDb, RuleError, type Transaction } from "./change-section";

const { submissions, surveyParts: parts, surveyQuestions: questions, surveySections: sections } = schema;

async function letterTaken<T>(letter: string, work: () => Promise<T>): Promise<T> {
  try {
    return await work();
  } catch (error) {
    if (!isUniqueViolation(error)) throw error;
    throw new RuleError("Check the marked fields.", { letter: `Another section is already ${letter}.` });
  }
}

const slugify = (title: string) =>
  title.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 50) || "section";

/** New sections start inactive, so they can be filled in before anyone sees them. */
export async function createSection(surveyId: string, input: SectionInput): Promise<string> {
  return letterTaken(input.letter, () =>
    requireDb().transaction(async (tx) => {
      const existing = await tx.select({ slug: sections.slug, surveyId: sections.surveyId, position: sections.position }).from(sections);
      const siblings = existing.filter((s) => s.surveyId === surveyId);
      const base = slugify(input.title);
      let slug = base;
      for (let n = 2; existing.some((s) => s.slug === slug); n++) slug = `${base}-${n}`;
      await tx.insert(sections).values({ ...input, surveyId, slug, position: Math.max(-1, ...siblings.map((s) => s.position)) + 1 });
      await tx.insert(parts).values({ sectionSlug: slug, title: "About you", position: 0 });
      return slug;
    }),
  );
}

export async function updateSection(slug: string, input: SectionInput) {
  await letterTaken(input.letter, () =>
    changeSection(slug, (tx) => tx.update(sections).set(input).where(eq(sections.slug, slug))),
  );
}

export async function setSectionActive(slug: string, active: boolean) {
  await changeSection(slug, (tx) => tx.update(sections).set({ active }).where(eq(sections.slug, slug)));
}

/** Swaps two neighbours in an ordered list. Returns null at either end. */
function swapped<T>(items: readonly T[], index: number, step: -1 | 1): T[] | null {
  const other = index + step;
  if (index < 0 || other < 0 || other >= items.length) return null;
  const next = [...items];
  [next[index], next[other]] = [next[other], next[index]];
  return next;
}

export async function moveSection(slug: string, step: -1 | 1) {
  await requireDb().transaction(async (tx) => {
    const survey = tx.select({ id: sections.surveyId }).from(sections).where(eq(sections.slug, slug));
    const all = await tx.select({ slug: sections.slug }).from(sections).where(inArray(sections.surveyId, survey)).orderBy(sections.position).for("update");
    const next = swapped(all, all.findIndex((s) => s.slug === slug), step);
    for (const [position, s] of (next ?? []).entries()) {
      await tx.update(sections).set({ position }).where(eq(sections.slug, s.slug));
    }
  });
}

export async function deleteSection(slug: string) {
  await changeSection(slug, async (tx, section) => {
    const [{ n }] = await tx.select({ n: count() }).from(submissions).where(eq(submissions.section, slug));
    if (Number(n) > 0) {
      throw new RuleError(`This section has ${n} responses, so it can't be deleted. Deactivate it instead; the responses stay readable.`);
    }
    await removeQuestions(tx, section);
    await tx.delete(sections).where(eq(sections.slug, slug));
  });
}

async function removeQuestions(tx: Transaction, section: SurveySection) {
  // Follow-ups first, because they point at the question they depend on.
  for (const q of allQuestions(section).reverse()) await tx.delete(questions).where(eq(questions.key, q.id));
}

/* ---------- Parts ---------- */

export async function savePart(slug: string, partId: string | null, title: string) {
  await changeSection(slug, async (tx, section) => {
    if (partId) return tx.update(parts).set({ title }).where(eq(parts.id, requirePart(section, partId).id));
    return tx.insert(parts).values({
      sectionSlug: slug,
      title,
      position: sql`(select coalesce(max(position), -1) + 1 from survey_parts where section_slug = ${slug})`,
    });
  });
}

export function requirePart(section: SurveySection, partId: string) {
  const part = section.parts.find((p) => p.id === partId);
  if (!part) throw new RuleError("This part no longer exists.");
  return part;
}

export async function movePart(slug: string, partId: string, step: -1 | 1) {
  await changeSection(slug, async (tx, section) => {
    const next = swapped(section.parts, section.parts.indexOf(requirePart(section, partId)), step);
    for (const [position, p] of (next ?? []).entries()) await tx.update(parts).set({ position }).where(eq(parts.id, p.id));
  });
}

export async function deletePart(slug: string, partId: string) {
  await changeSection(slug, async (tx, section) => {
    if (requirePart(section, partId).questions.length) {
      throw new RuleError("Move or delete this part's questions first.");
    }
    if (section.parts.length === 1) throw new RuleError("A section needs at least one part.");
    await tx.delete(parts).where(eq(parts.id, partId));
  });
}
