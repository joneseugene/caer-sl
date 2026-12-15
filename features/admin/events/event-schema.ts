import { z } from "zod";
import { parseDay } from "@/lib/dates";

export const eventFields = ["title", "summary", "startsOn", "endsOn", "location", "url", "urlLabel", "imageAlt"] as const;
export type EventField = (typeof eventFields)[number];
export type EventValues = Record<EventField, string>;

const webAddress = z.url({ protocol: /^https?$/, hostname: z.regexes.domain });

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Keep this under ${max} characters.`)
    .transform((v) => v || null);

/** "2026-03-05" from the date box, or "" when it is empty. */
const day = (message: string) =>
  z.string().transform((v, ctx) => {
    if (!v) return null;
    const date = parseDay(v);
    if (!date) ctx.addIssue({ code: "custom", message });
    return date;
  });

export const eventSchema = z
  .object({
    title: z.string().trim().min(1, "Enter the event's title.").max(160, "Keep this under 160 characters."),
    summary: z.string().trim().min(1, "Write a short description.").max(300, "Keep this under 300 characters."),
    startsOn: day("Enter a real date.").refine((d) => d !== null, "Enter the day it took place, or started."),
    endsOn: day("Enter a real date."),
    location: optionalText(160),
    /** People often leave out the https:// part. */
    url: z
      .string()
      .trim()
      .max(500, "Keep this under 500 characters.")
      .transform((v) => (v && !/^[a-z][a-z0-9+.-]*:/i.test(v) ? `https://${v}` : v))
      .refine((v) => !v || webAddress.safeParse(v).success, "Enter a web address, like www.example.org.")
      .transform((v) => v || null),
    urlLabel: optionalText(40),
    imageAlt: optionalText(200),
  })
  .superRefine((e, ctx) => {
    if (e.endsOn && e.startsOn && +e.endsOn < +e.startsOn) {
      ctx.addIssue({ code: "custom", path: ["endsOn"], message: "The last day can't be before the first." });
    }
    if (e.urlLabel && !e.url) ctx.addIssue({ code: "custom", path: ["url"], message: "Add the web address, or remove the link text." });
  })
  .transform(({ startsOn, endsOn, ...e }) => ({
    ...e,
    startsOn: startsOn as Date,
    // A one-day event needs no last day.
    endsOn: endsOn && startsOn && +endsOn !== +startsOn ? endsOn : null,
  }));

export type EventInput = z.infer<typeof eventSchema>;

/** For the date box: "2026-03-05". */
export const toDayInput = (date: Date | null) => (date ? date.toISOString().slice(0, 10) : "");

/** Turns a title into the event's web address, e.g. "Climate Week 2026" → "climate-week-2026". */
export function slugify(title: string): string {
  return title
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 70)
    .replace(/-+$/, "");
}
