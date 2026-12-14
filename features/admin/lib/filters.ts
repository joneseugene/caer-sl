import type { FilterField } from "@/components/data-table";
import type { Survey } from "@/features/survey/questionnaire";
import { regionOptions } from "@/features/survey/questionnaire/summary";
import type { SubmissionFilter } from "@/features/survey/server/submission-repository.types";
import { addDays, parseDay, startOfPeriod } from "@/lib/dates";
import { readOptions, readParam, type RawParams } from "@/lib/list-params";

/** Date presets: the last N days, today included. */
export const ranges = [
  { value: "7d", label: "Last 7 days", days: 7 },
  { value: "30d", label: "Last 30 days", days: 30 },
  { value: "90d", label: "Last 90 days", days: 90 },
] as const;

/** The filters shared by the responses list, analytics and the CSV export. */
export const responseFilterFields = (survey: Survey): FilterField[] => [
  { kind: "dates", label: "Submitted", presets: ranges.map(({ value, label }) => ({ value, label })) },
  {
    kind: "options",
    key: "section",
    label: "Section",
    options: survey.map((s) => ({ value: s.slug, label: `${s.letter}. ${s.title}` })),
  },
  { kind: "options", key: "region", label: "Region", options: regionOptions(survey) },
];

export type ResponseFilters = {
  sections: string[];
  regions: string[];
  range: (typeof ranges)[number] | undefined;
  from: Date | null;
  to: Date | null;
};

export function parseResponseFilters(raw: RawParams, survey: Survey): ResponseFilters {
  let from = parseDay(readParam(raw, "from"));
  let to = parseDay(readParam(raw, "to"));
  if (from && to && from > to) [from, to] = [to, from];
  return {
    sections: readOptions(raw, "section", survey.map((s) => s.slug)),
    regions: readOptions(raw, "region", regionOptions(survey).map((r) => r.value)),
    range: ranges.find((r) => r.value === readParam(raw, "range")),
    from,
    to,
  };
}

export const lastDays = (days: number, now: Date) => addDays(startOfPeriod(now, "day"), 1 - days);

export function toSubmissionFilter(filters: ResponseFilters, now: Date, search?: string): SubmissionFilter {
  const { sections, regions, range, from, to } = filters;
  const custom = from || to;
  return {
    search,
    sections,
    regions,
    from: from ?? (range && !custom ? lastDays(range.days, now) : undefined),
    // "To" includes that whole day.
    before: to ? addDays(to, 1) : undefined,
  };
}

export const hasFilters = (f: ResponseFilters) =>
  Boolean(f.sections.length || f.regions.length || f.range || f.from || f.to);
