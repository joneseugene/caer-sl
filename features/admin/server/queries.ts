import "server-only";
import { requireAdmin } from "@/features/auth/server";
import { getSection, surveySections, type SectionSlug } from "@/features/survey";
import { getSubmissionRepository } from "@/features/survey/server/submission-repository";

/** Every admin query checks the session itself, close to the data. */
export async function getResponseStats() {
  await requireAdmin();
  const counts = await getSubmissionRepository().countBySection();
  const rows = surveySections.map((s) => ({ ...s, count: counts[s.slug] ?? 0 }));
  return { rows, total: rows.reduce((sum, r) => sum + r.count, 0) };
}

export async function getRecentResponses({ limit = 100, section }: { limit?: number; section?: string } = {}) {
  await requireAdmin();
  const filter = section && getSection(section) ? (section as SectionSlug) : undefined;
  const rows = await getSubmissionRepository().listRecent({ limit, section: filter });
  return rows.map((r) => ({
    id: r.id,
    section: getSection(r.section),
    submittedAt: r.submittedAt,
  }));
}

export async function getResponse(id: string) {
  await requireAdmin();
  const row = await getSubmissionRepository().findById(id);
  if (!row) return null;
  return { id: row.id, section: getSection(row.section), slug: row.section, answers: row.answers, submittedAt: row.submittedAt };
}
