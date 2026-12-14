import "server-only";
import { findSection } from "@/features/survey/questionnaire";
import { csvEscape, toCsvColumns } from "@/features/survey/questionnaire/format";
import { MAX_SEARCH, readParam, type RawParams } from "@/lib/list-params";
import { parseResponseFilters, toSubmissionFilter } from "../lib/filters";
import { getResultsOfSection } from "./survey-access";

/** One section's responses as CSV, one column per answer. Follows the list's search and filters. */
export async function exportSectionCsv(slug: string, raw: RawParams): Promise<{ filename: string; csv: string } | null> {
  const results = await getResultsOfSection(slug);
  const section = results && findSection(results.survey, slug);
  if (!section) return null;
  const { info, survey, repository } = results;

  const filter = {
    ...toSubmissionFilter(parseResponseFilters(raw, survey), new Date(), readParam(raw, "q").slice(0, MAX_SEARCH)),
    sections: [section.slug],
  };
  const rows = await repository.list(filter, {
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
    filename: `${info.slug}-section-${section.letter.toLowerCase()}-${new Date().toISOString().slice(0, 10)}.csv`,
    csv: "﻿" + [header.map(csvEscape).join(","), ...lines].join("\r\n"),
  };
}
