import { z } from "zod";
import type { IconName } from "@/components/ui";

/** Icons that suit a group of respondents. */
export const sectionIcons = [
  "university", "briefcase", "graduate", "government", "family", "award", "clipboard", "chart",
] as const satisfies readonly IconName[];

export const iconNames: Record<(typeof sectionIcons)[number], string> = {
  university: "University", briefcase: "Briefcase", graduate: "Graduation cap", government: "Public building",
  family: "People", award: "Award", clipboard: "Clipboard", chart: "Chart",
};

const line = (max: number, missing: string) =>
  z.string().trim().min(1, missing).max(max, `Keep this under ${max} characters.`);

export const sectionSchema = z.object({
  letter: z.string().trim().toUpperCase().regex(/^[A-Z][A-Z0-9]?$/, "Use a letter, like G."),
  title: line(100, "Name the section."),
  icon: z.enum(sectionIcons, { error: "Choose an icon." }),
  choice: line(100, "Write what people choose, like “I'm a graduate”."),
  examples: line(150, "Say who belongs in this section."),
  greeting: line(100, "Write a greeting."),
  why: line(300, "Say why their answers matter."),
  haveReady: line(200, "Say what to have ready, or “Nothing”."),
  privacy: line(300, "Say how their answers are kept private."),
});

export type SectionInput = z.infer<typeof sectionSchema>;
export type SectionField = keyof SectionInput;
export const sectionFields = Object.keys(sectionSchema.shape) as SectionField[];

export const partTitleSchema = line(100, "Name the part.");
