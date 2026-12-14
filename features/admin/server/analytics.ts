import "server-only";
import { requireAdmin } from "@/features/auth/server";
import type { Survey } from "@/features/survey/questionnaire";
import { isQuestionKey, questionIndex, regionOptions } from "@/features/survey/questionnaire/summary";
import { getSubmissionRepository, type Period, type PeriodCount } from "@/features/survey/server/submission-repository";
import { getSurvey } from "@/features/survey/server/survey";
import { addDays, daysBetween, nextPeriod, startOfPeriod } from "@/lib/dates";
import { clampPage, type ListParams, type Page } from "@/lib/list-params";
import { summariseAnswers } from "../analytics/summarise-answers";
import { lastDays, toSubmissionFilter, type ResponseFilters } from "../lib/filters";

/** Adds the periods with no responses, so gaps show as zero. */
function fillPeriods(counts: PeriodCount[], period: Period, from: Date, to: Date): PeriodCount[] {
  const byStart = new Map(counts.map((c) => [+c.start, c.count]));
  const filled: PeriodCount[] = [];
  for (let start = startOfPeriod(from, period); start <= to; start = nextPeriod(start, period)) {
    filled.push({ start, count: byStart.get(+start) ?? 0 });
  }
  return filled;
}

const periodFor = (days: number): Period => (days <= 45 ? "day" : days <= 270 ? "week" : "month");

/** Closed sections are listed only if they have responses. */
const sectionCounts = (survey: Survey, counts: Partial<Record<string, number>>) =>
  survey
    .map((section) => ({ section, count: counts[section.slug] ?? 0 }))
    .filter(({ section, count }) => section.active || count > 0);

export async function getDashboard() {
  await requireAdmin();
  const [repository, survey] = await Promise.all([getSubmissionRepository(), getSurvey()]);
  const now = new Date();
  const month = lastDays(30, now);
  const week = lastDays(7, now);
  const [bySection, daily] = await Promise.all([
    repository.countBySection(),
    // Two months back, so each figure can be compared with the period before it.
    repository.countByPeriod("day", { from: lastDays(60, now) }),
  ]);
  const between = (from: Date, before: Date) =>
    daily.reduce((sum, d) => (d.start >= from && d.start < before ? sum + d.count : sum), 0);
  const tomorrow = addDays(now, 1);
  const sections = sectionCounts(survey, bySection);
  return {
    total: sections.reduce((sum, s) => sum + s.count, 0),
    sections,
    today: between(startOfPeriod(now, "day"), tomorrow),
    week: { current: between(week, tomorrow), previous: between(addDays(week, -7), week) },
    month: { current: between(month, tomorrow), previous: between(addDays(month, -30), month) },
    trend: fillPeriods(daily, "day", month, now),
  };
}

export async function getAnalytics(filters: ResponseFilters) {
  await requireAdmin();
  const [repository, survey] = await Promise.all([getSubmissionRepository(), getSurvey()]);
  const now = new Date();
  const filter = toSubmissionFilter(filters, now);
  const from = filter.from ?? (await repository.earliest(filter)) ?? lastDays(30, now);
  // Don't chart days that haven't happened yet.
  const to = filter.before && filter.before < now ? addDays(filter.before, -1) : now;
  const days = Math.max(1, daysBetween(startOfPeriod(from, "day"), startOfPeriod(to, "day")) + 1);
  const period = periodFor(days);
  const [bySection, byRegion, byPeriod, answers] = await Promise.all([
    repository.countBySection(filter),
    repository.countByRegion(filter),
    repository.countByPeriod(period, filter),
    repository.countAnswersByQuestion(filter),
  ]);
  const sections = sectionCounts(survey, bySection);
  const total = sections.reduce((sum, s) => sum + s.count, 0);
  const answered = Object.entries(answers).reduce((sum, [key, n]) => (isQuestionKey(key) ? sum + n : sum), 0);
  const regions = regionOptions(survey).map((r) => ({ ...r, count: byRegion[r.value] ?? 0 }));
  return {
    total,
    days,
    answersPerResponse: total ? answered / total : 0,
    sections: filters.sections.length ? sections.filter((s) => filters.sections.includes(s.section.slug)) : sections,
    regions: regions.sort((a, b) => b.count - a.count),
    /** Professional bodies aren't asked for a region. */
    withoutRegion: total - regions.reduce((sum, r) => sum + r.count, 0),
    period,
    trend: fillPeriods(byPeriod, period, from, to),
  };
}

export const questionSorts = ["question", "answered", "rate"] as const;
export type QuestionSort = (typeof questionSorts)[number];
export type QuestionRow = Awaited<ReturnType<typeof listQuestions>>["rows"][number];

/** How often each question was answered, one page at a time. */
export async function listQuestions(list: ListParams<QuestionSort>, filters: ResponseFilters) {
  await requireAdmin();
  const [repository, survey] = await Promise.all([getSubmissionRepository(), getSurvey()]);
  const filter = toSubmissionFilter(filters, new Date());
  const [answers, bySection] = await Promise.all([
    repository.countAnswersByQuestion(filter),
    repository.countBySection(filter),
  ]);
  const needle = list.search.toLowerCase();
  const matches = questionIndex(survey)
    .map(({ section, question }, order) => {
      const asked = bySection[section.slug] ?? 0;
      const answered = answers[question.id] ?? 0;
      return {
        id: question.id,
        order,
        number: question.number,
        label: question.label,
        type: question.type,
        conditional: Boolean(question.showIf),
        active: question.active && section.active,
        section,
        answered,
        asked,
        rate: asked ? answered / asked : 0,
      };
    })
    .filter(
      (q) =>
        (q.active || q.answered > 0) &&
        (!filters.sections.length || filters.sections.includes(q.section.slug)) &&
        (!needle || q.number.toLowerCase() === needle || q.label.toLowerCase().includes(needle)),
    );
  const key = { question: "order", answered: "answered", rate: "rate" } as const;
  const sign = list.direction === "asc" ? 1 : -1;
  matches.sort((a, b) => sign * (a[key[list.sort]] - b[key[list.sort]]) || a.order - b.order);
  const page = clampPage(list.page, matches.length, list.pageSize);
  const start = (page - 1) * list.pageSize;
  return {
    rows: matches.slice(start, start + list.pageSize),
    total: matches.length,
    page,
    pageSize: list.pageSize,
  } satisfies Page<unknown>;
}

/** Text answers can all be different, so only the most common are fetched. */
const TEXT_LIMIT = 20;

export async function getQuestionResults(id: string, filters: ResponseFilters) {
  await requireAdmin();
  const [repository, survey] = await Promise.all([getSubmissionRepository(), getSurvey()]);
  const found = questionIndex(survey).find((q) => q.question.id === id);
  if (!found) return null;
  const { question } = found;
  const values = await repository.countValues(
    question.id,
    toSubmissionFilter(filters, new Date()),
    question.type === "text" ? TEXT_LIMIT : undefined,
  );
  return { question, results: summariseAnswers(question, values) };
}
