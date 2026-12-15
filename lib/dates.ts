/** Date helpers. Everything is UTC, which is also Sierra Leone's time all year. */
export type Period = "day" | "week" | "month";

const DAY = 86_400_000;

export const addDays = (date: Date, days: number) => new Date(+date + days * DAY);

export const daysBetween = (from: Date, to: Date) => Math.round((+to - +from) / DAY);

/** Weeks start on Monday. */
export function startOfPeriod(date: Date, period: Period): Date {
  const [y, m, d] = [date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()];
  if (period === "month") return new Date(Date.UTC(y, m, 1));
  const back = period === "week" ? (date.getUTCDay() + 6) % 7 : 0;
  return new Date(Date.UTC(y, m, d - back));
}

export function nextPeriod(start: Date, period: Period): Date {
  if (period === "month") return new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + 1, 1));
  return addDays(start, period === "week" ? 7 : 1);
}

/** "2026-12-13" as midnight UTC, or null when it isn't a real date. */
export function parseDay(value: string | undefined): Date | null {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = new Date(`${value}T00:00:00Z`);
  return Number.isNaN(+date) || date.toISOString().slice(0, 10) !== value ? null : date;
}

const format = (options: Intl.DateTimeFormatOptions) => {
  const f = new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", ...options });
  return (date: Date) => f.format(date);
};

export const formatDate = format({ day: "numeric", month: "short", year: "numeric" });
export const formatDateTime = format({ day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
export const formatDayMonth = format({ day: "numeric", month: "short" });
export const formatMonth = format({ month: "short", year: "numeric" });

/** "3 Mar 2026", "3–5 Mar 2026", "28 Feb – 2 Mar 2026" or "30 Dec 2025 – 2 Jan 2026". */
export function formatPeriod(start: Date, end?: Date | null): string {
  if (!end || +end <= +start) return formatDate(start);
  const sameYear = start.getUTCFullYear() === end.getUTCFullYear();
  if (sameYear && start.getUTCMonth() === end.getUTCMonth()) return `${start.getUTCDate()}–${formatDate(end)}`;
  return `${sameYear ? formatDayMonth(start) : formatDate(start)} – ${formatDate(end)}`;
}
