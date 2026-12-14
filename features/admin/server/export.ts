import "server-only";
import { requireAdmin } from "@/features/auth/server";
import { findSection } from "@/features/survey/questionnaire";
import { csvEscape, toCsvColumns } from "@/features/survey/questionnaire/format";
import { getSubmissionRepository } from "@/features/survey/server/submission-repository";
import { getSurvey } from "@/features/survey/server/survey";
import { MAX_SEARCH, readParam, type RawParams } from "@/lib/list-params";
import { parseResponseFilters, toSubmissionFilter } from "../lib/filters";

/** One section's responses as CSV, one column per answer. Follows the list's search and filters. */
export async function exportSectionCsv(slug: string, raw: RawParams): Promise<{ filename: string; csv: string } | null> {
  await requireAdmin();
  const survey = await getSurvey();
  const section = findSection(survey, slug);
  if (!section) return null;

  const filter = {
    ...toSubmissionFilter(parseResponseFilters(raw, survey), new Date(), readParam(raw, "q").slice(0, MAX_SEARCH)),
    sections: [section.slug],
  };
  const rows = await (await getSubmissionRepository()).list(filter, {
    sort: "submitted",
    direction: "desc",
    limit: 100_000,
    offset: 0,
  });
  const columns = toCsvColumns(section);
  const header = ["reference", "submitted_at", ...columns.map((c) => c.header)];
  const lines = rows.map((r) =>
    [r.id, r.submittedAt.toISOString(), ...columns.map((c) => c.read(r.answers))].map(csvEscape).join(","),
  );
  return {
    filename: `caer-sl-section-${section.letter.toLowerCase()}-${new Date().toISOString().slice(0, 10)}.csv`,
    csv: "﻿" + [header.map(csvEscape).join(","), ...lines].join("\r\n"),
  };
}
