import { z } from "zod";
import { OTHER } from "@/features/survey/questionnaire/types";

export const universityName = z
  .string()
  .trim()
  .min(1, "Enter a name.")
  .max(200, "Keep each name under 200 characters.")
  .refine((name) => name.toLowerCase() !== OTHER.toLowerCase(), "“Other” is always offered, so it doesn't need adding.");

/** One name per line. */
export const splitNames = (text: string) =>
  text
    .split(/\r?\n/)
    .map((line) => line.trim().replace(/\s+/g, " "))
    .filter(Boolean);

export const universityNames = z
  .array(universityName)
  .min(1, "Enter at least one name.")
  .max(200, "Add 200 or fewer at a time.");
