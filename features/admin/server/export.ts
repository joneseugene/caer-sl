import "server-only";
import { requireAdmin } from "@/features/auth/server";
import { getSection } from "@/features/survey";
import { getQuestionnaire } from "@/features/survey/questionnaire";
import { csvEscape, toCsvColumns } from "@/features/survey/questionnaire/format";
import { getSubmissionRepository } from "@/features/survey/server/submission-repository";

/** All of one section's responses as CSV, one column per answer. */
export async function exportSectionCsv(slug: string): Promise<{ filename: string; csv: string } | null> {
  await requireAdmin();
  const section = getSection(slug);
  const questionnaire = getQuestionnaire(slug);
  if (!section || !questionnaire) return null;

  const rows = await getSubmissionRepository().listRecent({ limit: 100_000, section: section.slug });
  const columns = toCsvColumns(questionnaire);
  const header = ["reference", "submitted_at", ...columns.map((c) => c.header)];
  const lines = rows.map((r) =>
    [r.id, r.submittedAt.toISOString(), ...columns.map((c) => c.read(r.answers))].map(csvEscape).join(","),
  );
  return {
    filename: `caer-sl-section-${section.letter.toLowerCase()}-${new Date().toISOString().slice(0, 10)}.csv`,
    csv: "﻿" + [header.map(csvEscape).join(","), ...lines].join("\r\n"),
  };
}
