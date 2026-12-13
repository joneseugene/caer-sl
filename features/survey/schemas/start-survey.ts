import { z } from "zod";
import { emailField } from "@/lib/validation";
import { sectionSlugs } from "../data/sections";

export const startSurveyFields = ["section", "consent", "email"] as const;
export type StartSurveyField = (typeof startSurveyFields)[number];

export const startSurveySchema = z.object({
  section: z.enum(sectionSlugs, { error: "Choose who you are to continue." }),
  consent: z.literal("on", { error: "Tick the box to agree before you begin." }),
  email: emailField,
});

export type StartSurveyInput = z.infer<typeof startSurveySchema>;
