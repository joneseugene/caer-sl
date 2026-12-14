import "server-only";
import { randomUUID } from "node:crypto";
import { count, eq, inArray } from "drizzle-orm";
import { requireAdmin } from "@/features/auth/server";
import { openSurvey, originalKey, type TableColumn } from "@/features/survey/questionnaire";
import { surveyStatus } from "@/features/survey/questionnaire/schedule";
import { countResponsesBySurvey } from "@/features/survey/server/submission-repository";
import { listSurveys, readSurvey, readSurveyRows } from "@/features/survey/server/survey";
import { getDb, isUniqueViolation, schema } from "@/lib/db/client";
import { requireDb, RuleError, type Transaction } from "../../questionnaire/server/change-section";
import type { SurveyInput } from "../survey-schema";

const { submissions, surveyOptions: options, surveyParts: parts, surveyQuestions: questions, surveySections: sections, surveys } = schema;

/** Every survey with its size. */
export async function listSurveySummaries() {
  await requireAdmin();
  const [all, responses, sectionCounts] = await Promise.all([listSurveys(), countResponsesBySurvey(), countSections()]);
  const now = new Date();
  return all.map((survey) => ({
    survey,
    status: surveyStatus(survey, now),
    responses: responses[survey.id] ?? 0,
    sections: sectionCounts.get(survey.id) ?? 0,
  }));
}

export type SurveySummary = Awaited<ReturnType<typeof listSurveySummaries>>[number];

async function countSections(): Promise<Map<string, number>> {
  const db = getDb();
  if (!db) return new Map();
  const rows = await db.select({ id: sections.surveyId, n: count() }).from(sections).groupBy(sections.surveyId);
  return new Map(rows.map((r) => [r.id, Number(r.n)]));
}

const slugify = (title: string) =>
  title.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60) || "survey";

/** New surveys start as drafts. With `copyFrom`, the new one gets its own copy of that survey's questionnaire. */
export async function createSurvey(input: SurveyInput, copyFrom: string | null): Promise<string> {
  try {
    return await requireDb().transaction(async (tx) => {
      const taken = new Set((await tx.select({ slug: surveys.slug }).from(surveys)).map((s) => s.slug));
      const base = slugify(`${input.name} ${input.edition}`);
      let slug = base;
      for (let n = 2; taken.has(slug); n++) slug = `${base}-${n}`;
      const [{ id }] = await tx.insert(surveys).values({ ...input, slug }).returning({ id: surveys.id });
      if (copyFrom) await copyQuestionnaire(tx, copyFrom, id);
      return id;
    });
  } catch (error) {
    if (isUniqueViolation(error)) throw new RuleError("Someone else added a survey at the same moment. Please try again.");
    throw error;
  }
}

/**
 * Copies sections, parts, questions and options. Section slugs and question
 * keys are unique across surveys, so every copy gets the same new version:
 * "A6" becomes "A6_v2". Options and columns that were removed stay behind.
 */
async function copyQuestionnaire(tx: Transaction, from: string, to: string) {
  const source = await readSurveyRows(tx, from);
  if (!source.sections.length) throw new RuleError("Check the marked fields.", { copyFrom: "That survey has no sections to copy." });

  const usedSlugs = new Set((await tx.select({ slug: sections.slug }).from(sections)).map((s) => s.slug));
  const usedKeys = new Set((await tx.select({ key: questions.key }).from(questions)).map((q) => q.key));
  const slugAt = (slug: string, n: number) => `${originalKey(slug)}-v${n}`;
  const keyAt = (key: string, n: number) => `${originalKey(key)}_v${n}`;
  let version = 2;
  while (source.sections.some((s) => usedSlugs.has(slugAt(s.slug, version))) || source.questions.some((q) => usedKeys.has(keyAt(q.key, version)))) {
    version++;
  }
  const newSlug = (slug: string) => slugAt(slug, version);
  const newKey = (key: string) => keyAt(key, version);
  const partIds = new Map(source.parts.map((p) => [p.id, randomUUID() as string]));

  await tx.insert(sections).values(source.sections.map((s) => ({ ...s, surveyId: to, slug: newSlug(s.slug) })));
  if (source.parts.length) {
    await tx.insert(parts).values(source.parts.map((p) => ({ ...p, id: partIds.get(p.id)!, sectionSlug: newSlug(p.sectionSlug) })));
  }
  if (source.questions.length) {
    await tx.insert(questions).values(
      source.questions.map((q) => ({
        ...q,
        key: newKey(q.key),
        partId: partIds.get(q.partId)!,
        config: copyConfig(q.config, newKey),
        showIfQuestion: q.showIfQuestion && newKey(q.showIfQuestion),
        updatedAt: new Date(),
      })),
    );
  }
  const offered = source.options.filter((o) => o.active);
  if (offered.length) await tx.insert(options).values(offered.map((o) => ({ ...o, questionKey: newKey(o.questionKey) })));
}

/** Settings can name another question ("not more than A14") and can hold removed table columns. */
function copyConfig(config: Record<string, unknown>, newKey: (key: string) => string) {
  const next = { ...config };
  const atMost = config.atMost as { question: string } | undefined;
  if (atMost) next.atMost = { ...atMost, question: newKey(atMost.question) };
  if (typeof config.unlessAnswered === "string") next.unlessAnswered = newKey(config.unlessAnswered);
  if (Array.isArray(config.columns)) next.columns = (config.columns as TableColumn[]).filter((c) => !c.retired);
  return next;
}

async function change(id: string, work: (tx: Transaction, survey: typeof surveys.$inferSelect) => Promise<unknown>) {
  await requireDb().transaction(async (tx) => {
    const [survey] = await tx.select().from(surveys).where(eq(surveys.id, id)).for("update");
    if (!survey) throw new RuleError("This survey no longer exists.");
    await work(tx, survey);
  });
}

export const updateSurvey = (id: string, input: SurveyInput) =>
  change(id, (tx) => tx.update(surveys).set(input).where(eq(surveys.id, id)));

export const setSurveyPublished = (id: string, published: boolean) =>
  change(id, async (tx) => {
    if (published && !openSurvey(await readSurvey(tx, id)).some((s) => s.parts.length)) {
      throw new RuleError("This survey has nothing to answer yet. Activate at least one section that has questions, then publish it.");
    }
    await tx.update(surveys).set({ published }).where(eq(surveys.id, id));
  });

export const endSurvey = (id: string) =>
  change(id, async (tx, survey) => {
    const now = new Date();
    if (surveyStatus(survey, now) !== "open") throw new RuleError("This survey isn't open.");
    await tx.update(surveys).set({ endsAt: now }).where(eq(surveys.id, id));
  });

export const deleteSurvey = (id: string) =>
  change(id, async (tx) => {
    const slugs = tx.select({ slug: sections.slug }).from(sections).where(eq(sections.surveyId, id));
    const [{ n }] = await tx.select({ n: count() }).from(submissions).where(inArray(submissions.section, slugs));
    if (Number(n) > 0) throw new RuleError(`This survey has ${n} responses, so it can't be deleted. End or unpublish it instead.`);
    const partIds = tx.select({ id: parts.id }).from(parts).where(inArray(parts.sectionSlug, slugs));
    await tx.delete(questions).where(inArray(questions.partId, partIds));
    await tx.delete(sections).where(eq(sections.surveyId, id));
    await tx.delete(surveys).where(eq(surveys.id, id));
  });
