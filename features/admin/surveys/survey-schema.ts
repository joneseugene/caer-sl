import { z } from "zod";

const line = (max: number, missing: string) => z.string().trim().min(1, missing).max(max, `Keep this under ${max} characters.`);

/** A date and time field ("2027-01-05T09:00"), read as GMT. Empty means no limit. */
const moment = z
  .string()
  .regex(/^(\d{4}-\d{2}-\d{2}T\d{2}:\d{2})?$/, "Enter a date and a time.")
  .transform((value, ctx) => {
    if (!value) return null;
    const date = new Date(`${value}:00Z`);
    if (!Number.isNaN(+date) && date.toISOString().startsWith(value)) return date;
    ctx.addIssue({ code: "custom", message: "Enter a real date and time." });
    return z.NEVER;
  });

export const toMomentInput = (date: Date | null) => date?.toISOString().slice(0, 16) ?? "";

export const surveySchema = z
  .object({
    name: line(100, "Name the survey."),
    edition: line(30, "Say which round this is, like 2027/28."),
    startsAt: moment,
    endsAt: moment,
    headline: line(150, "Write a headline."),
    intro: line(300, "Say in a sentence what the survey is about."),
    minutes: z
      .string()
      .trim()
      .regex(/^\d{1,3}$/, "Enter whole minutes, like 20.")
      .transform(Number)
      .refine((n) => n >= 1 && n <= 240, "Use 1 to 240 minutes."),
    consent: line(5000, "Write what people agree to."),
  })
  .refine((s) => !s.startsAt || !s.endsAt || s.endsAt > s.startsAt, {
    path: ["endsAt"],
    message: "The end must be after the start.",
    // Checked together with the other fields, so every problem shows at once.
    when: ({ value }) => {
      const s = value as { startsAt?: unknown; endsAt?: unknown };
      return s.startsAt instanceof Date && s.endsAt instanceof Date;
    },
  });

export type SurveyInput = z.infer<typeof surveySchema>;
export type SurveyField = keyof SurveyInput;
export type SurveyValues = Record<SurveyField, string>;
export const surveyFields = ["name", "edition", "startsAt", "endsAt", "headline", "intro", "minutes", "consent"] as const satisfies readonly SurveyField[];
