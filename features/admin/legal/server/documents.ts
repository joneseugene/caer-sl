import "server-only";
import { and, countDistinct, desc, eq, isNull, sql } from "drizzle-orm";
import { requireAdmin } from "@/features/auth/server";
import { legalKinds, legalTitles, type LegalKind } from "@/features/legal/documents";
import { findGap, starters } from "@/features/legal/starters";
import { getDb, schema } from "@/lib/db/client";
import { cleanRichText, richTextWords, type RichNode } from "@/lib/rich-text";
import { requireDb, RuleError, type Transaction } from "../../questionnaire/server/change-section";

const { legalVersions, surveyAgreements, users } = schema;

type Row = typeof legalVersions.$inferSelect;

export type VersionSummary = {
  version: number;
  publishedAt: Date;
  publishedBy: string | null;
  /** People who agreed to this version, each counted once. */
  agreed: number;
};

/** The text being worked on. `revision` changes with every save, so two people can't overwrite each other unnoticed. */
export type WorkingText = { content: RichNode; revision: string; hasDraft: boolean };

const idColumn = { terms: surveyAgreements.termsId, privacy: surveyAgreements.privacyId };

async function listVersions(kind: LegalKind): Promise<VersionSummary[]> {
  const db = getDb();
  if (!db) return [];
  const rows = await db
    .select({
      version: legalVersions.version,
      publishedAt: legalVersions.publishedAt,
      publishedBy: users.name,
      agreed: countDistinct(surveyAgreements.emailHash),
    })
    .from(legalVersions)
    .leftJoin(users, eq(users.id, legalVersions.publishedBy))
    .leftJoin(surveyAgreements, eq(idColumn[kind], legalVersions.id))
    .where(eq(legalVersions.kind, kind))
    .groupBy(legalVersions.id, users.name)
    .orderBy(desc(legalVersions.version));
  return rows.flatMap((r) => (r.publishedAt ? [{ ...r, publishedAt: r.publishedAt, agreed: Number(r.agreed) }] : []));
}

/** The draft, else the published text, else a starting text. `newest` is the row with the highest version. */
function toWorkingText(kind: LegalKind, newest: Row | undefined): WorkingText {
  return {
    content: newest?.content ?? starters[kind],
    revision: newest ? `${newest.id}:${+newest.updatedAt}` : "",
    hasDraft: !!newest && !newest.publishedAt,
  };
}

const readNewest = async (db: Pick<Transaction, "select">, kind: LegalKind): Promise<Row | undefined> =>
  (await db.select().from(legalVersions).where(eq(legalVersions.kind, kind)).orderBy(desc(legalVersions.version)).limit(1))[0];

export async function listLegalSummaries() {
  await requireAdmin();
  return Promise.all(
    legalKinds.map(async (kind) => {
      const db = getDb();
      const [[current], newest] = await Promise.all([listVersions(kind), db ? readNewest(db, kind) : undefined]);
      return { kind, current, draftSavedAt: newest && !newest.publishedAt ? newest.updatedAt : null };
    }),
  );
}

export async function getLegalDocument(kind: LegalKind) {
  await requireAdmin();
  const db = getDb();
  const [versions, newest] = await Promise.all([listVersions(kind), db ? readNewest(db, kind) : undefined]);
  return { versions, working: toWorkingText(kind, newest) };
}

/** One published version, as people saw it. */
export async function getLegalVersion(kind: LegalKind, version: number) {
  await requireAdmin();
  const db = getDb();
  if (!db || !Number.isInteger(version) || version < 1 || version > 1_000_000) return null;
  const [row] = await db
    .select()
    .from(legalVersions)
    .where(and(eq(legalVersions.kind, kind), eq(legalVersions.version, version)));
  return row?.publishedAt ? { content: row.content, publishedAt: row.publishedAt } : null;
}

const MAX_SIZE = 500_000;

/** Runs a change to one document. Changes wait for each other, and one made on an outdated page is refused. */
async function changeDocument<T>(kind: LegalKind, revision: string, change: (tx: Transaction, newest: Row | undefined) => Promise<T>): Promise<T> {
  return requireDb().transaction(async (tx) => {
    await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${`legal:${kind}`}))`);
    const newest = await readNewest(tx, kind);
    if (toWorkingText(kind, newest).revision !== revision) {
      throw new RuleError(`"${legalTitles[kind]}" was changed somewhere else. Copy what you need from here, then reload the page.`);
    }
    return change(tx, newest);
  });
}

/** Keeps the text as a draft. Nobody outside the admin area sees it. */
export async function saveDraft(kind: LegalKind, input: unknown, revision: string): Promise<string> {
  const content = cleanRichText(input);
  if (!content) throw new RuleError("This text couldn't be read.");
  if (JSON.stringify(content).length > MAX_SIZE) throw new RuleError("This text is too long to save.");
  return changeDocument(kind, revision, async (tx, newest) => {
    const draft = newest && !newest.publishedAt ? newest : null;
    // Always later than the last save, so the revision always changes.
    const updatedAt = new Date(Math.max(Date.now(), draft ? +draft.updatedAt + 1 : 0));
    const [row] = draft
      ? await tx.update(legalVersions).set({ content, updatedAt }).where(eq(legalVersions.id, draft.id)).returning()
      : await tx.insert(legalVersions).values({ kind, version: (newest?.version ?? 0) + 1, content, updatedAt }).returning();
    return toWorkingText(kind, row).revision;
  });
}

/** Makes the draft the version people agree to from now on. */
export async function publishDraft(kind: LegalKind, revision: string, adminId: string): Promise<string> {
  return changeDocument(kind, revision, async (tx, draft) => {
    if (!draft || draft.publishedAt) throw new RuleError("There are no changes to publish.");
    const words = richTextWords(draft.content);
    if (!words.trim()) throw new RuleError("Write the text before you publish it.");
    const gap = findGap(words);
    if (gap) throw new RuleError(`Fill in or remove "${gap}" before you publish.`);
    const now = new Date();
    const [row] = await tx
      .update(legalVersions)
      .set({ publishedAt: now, updatedAt: now, publishedBy: adminId })
      .where(eq(legalVersions.id, draft.id))
      .returning();
    return toWorkingText(kind, row).revision;
  });
}

/** Throws the draft away. The published version stays as it is. */
export async function discardDraft(kind: LegalKind, revision: string): Promise<WorkingText> {
  return changeDocument(kind, revision, async (tx) => {
    await tx.delete(legalVersions).where(and(eq(legalVersions.kind, kind), isNull(legalVersions.publishedAt)));
    return toWorkingText(kind, await readNewest(tx, kind));
  });
}
