import type { SurveyStatus } from "@/features/survey/questionnaire/schedule";

/** How each survey status is named and coloured. */
export const statusInfo: Record<SurveyStatus, { name: string; tone: "neutral" | "blue" | "yellow"; dot: string }> = {
  draft: { name: "Draft", tone: "neutral", dot: "bg-line-input" },
  scheduled: { name: "Scheduled", tone: "yellow", dot: "bg-yellow-strong" },
  open: { name: "Open", tone: "blue", dot: "bg-emerald-500" },
  ended: { name: "Ended", tone: "neutral", dot: "bg-danger" },
};
