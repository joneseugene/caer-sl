import type { surveys } from "@/lib/db/schema";
import { formatDateTime } from "@/lib/dates";

/** A survey without its questions. */
export type SurveyInfo = Omit<typeof surveys.$inferSelect, "createdAt">;

export type SurveyStatus = "draft" | "scheduled" | "open" | "ended";

type Schedule = Pick<SurveyInfo, "published" | "startsAt" | "endsAt">;

/** The one place that decides whether a survey takes answers: only while it is "open". */
export function surveyStatus({ published, startsAt, endsAt }: Schedule, now: Date): SurveyStatus {
  if (!published) return "draft";
  if (endsAt && endsAt <= now) return "ended";
  return startsAt && startsAt > now ? "scheduled" : "open";
}

/** Sierra Leone's time is GMT all year, so times are kept, entered and shown in GMT. */
export const formatMoment = (date: Date) => `${formatDateTime(date)} GMT`;

/** "Closes 31 Jan 2027, 17:00 GMT" */
export function describeSchedule(schedule: Schedule, status: SurveyStatus): string {
  const { startsAt, endsAt } = schedule;
  switch (status) {
    case "draft":
      return "Only admins can see it";
    case "scheduled":
      return `Opens ${formatMoment(startsAt!)}`;
    case "ended":
      return `Closed ${formatMoment(endsAt!)}`;
    case "open":
      return endsAt ? `Closes ${formatMoment(endsAt)}` : "No end date set";
  }
}

export const surveyTitle = ({ name, edition }: Pick<SurveyInfo, "name" | "edition">) => `${name} ${edition}`;

/** The next survey to open, if one is scheduled. */
export const nextSurvey = <T extends Schedule>(surveys: readonly T[], now: Date): T | undefined =>
  surveys.filter((s) => surveyStatus(s, now) === "scheduled").sort((a, b) => +a.startsAt! - +b.startsAt!)[0];
