import "server-only";
import { requireAdmin } from "@/features/auth/server";
import { surveySections } from "@/features/survey";
import { submissionRepository } from "@/features/survey/server/submission-repository";

/** Every admin query checks the session itself, close to the data. */
export async function getResponseStats() {
  await requireAdmin();
  const counts = await submissionRepository.countBySection();
  const rows = surveySections.map((s) => ({ ...s, count: counts[s.slug] ?? 0 }));
  return { rows, total: rows.reduce((sum, r) => sum + r.count, 0) };
}

export async function getRecentResponses(limit = 50) {
  await requireAdmin();
  const rows = await submissionRepository.listRecent(limit);
  return rows.map((r) => ({
    id: r.id,
    section: surveySections.find((s) => s.slug === r.section),
    submittedAt: r.submittedAt,
  }));
}
