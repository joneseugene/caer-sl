import type { TrendPoint } from "@/components/charts";
import { formatDate, formatDayMonth, formatMonth, type Period } from "@/lib/dates";

/** Names each period for a chart: "3 Dec", "Week of 1 Dec 2026", "Dec 2026". */
export function toTrendPoints(counts: { start: Date; count: number }[], period: Period): TrendPoint[] {
  return counts.map(({ start, count }) => ({
    value: count,
    label: period === "month" ? formatMonth(start) : formatDayMonth(start),
    title:
      period === "month" ? formatMonth(start) : period === "week" ? `Week of ${formatDate(start)}` : formatDate(start),
  }));
}
