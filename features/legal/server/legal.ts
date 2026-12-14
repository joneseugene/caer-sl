import "server-only";
import { and, desc, eq, isNotNull } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import { connection } from "next/server";
import { cache } from "react";
import { getDb, schema } from "@/lib/db/client";
import { legalKinds, type Agreement, type LegalKind, type LegalVersion } from "../documents";

const { legalVersions, surveyAgreements, submissions } = schema;

/** The published version of each document, terms first. What isn't published yet is left out. */
export const listCurrentVersions = cache(async (): Promise<LegalVersion[]> => {
  await connection();
  const db = getDb();
  if (!db) return [];
  const { id, kind, version, publishedAt } = legalVersions;
  const rows = await db
    .selectDistinctOn([kind], { id, kind, version, publishedAt })
    .from(legalVersions)
    .where(isNotNull(publishedAt))
    .orderBy(kind, desc(version));
  return legalKinds.flatMap((kind) => rows.filter((r): r is LegalVersion => r.kind === kind));
});

/** A document as the public reads it, or null before it is published. */
export const getCurrentDocument = cache(async (kind: LegalKind) => {
  await connection();
  const db = getDb();
  if (!db) return null;
  const [row] = await db
    .select()
    .from(legalVersions)
    .where(and(eq(legalVersions.kind, kind), isNotNull(legalVersions.publishedAt)))
    .orderBy(desc(legalVersions.version))
    .limit(1);
  return row ? { ...row, publishedAt: row.publishedAt! } : null;
});

/** Keeps a record that this person agreed to these versions. Returns its id, or null when there was nothing to agree to. */
export async function recordAgreement(person: { emailHash: string; section: string }, versions: readonly LegalVersion[]): Promise<string | null> {
  const db = getDb();
  if (!db || !versions.length) return null;
  const idOf = (kind: LegalKind) => versions.find((v) => v.kind === kind)?.id;
  const [row] = await db
    .insert(surveyAgreements)
    .values({ ...person, termsId: idOf("terms"), privacyId: idOf("privacy") })
    .returning({ id: surveyAgreements.id });
  return row.id;
}

/** What people agreed to before they sent these responses, by response id. Responses without an agreement are left out. */
async function readAgreements(where: { section: string } | { submissionId: string }): Promise<Map<string, Agreement>> {
  const db = getDb();
  if (!db) return new Map();
  const terms = alias(legalVersions, "terms");
  const privacy = alias(legalVersions, "privacy");
  const rows = await db
    .select({ id: submissions.id, agreedAt: surveyAgreements.agreedAt, terms: terms.version, privacy: privacy.version })
    .from(submissions)
    .innerJoin(surveyAgreements, eq(surveyAgreements.id, submissions.agreementId))
    .leftJoin(terms, eq(terms.id, surveyAgreements.termsId))
    .leftJoin(privacy, eq(privacy.id, surveyAgreements.privacyId))
    .where("section" in where ? eq(submissions.section, where.section) : eq(submissions.id, where.submissionId));
  return new Map(
    rows.map((r) => [r.id, { agreedAt: r.agreedAt, versions: { terms: r.terms ?? undefined, privacy: r.privacy ?? undefined } }]),
  );
}

/** Callers check first that this person may see the response. */
export const getAgreement = async (submissionId: string) => (await readAgreements({ submissionId })).get(submissionId) ?? null;

export const listAgreementsOfSection = (section: string) => readAgreements({ section });
