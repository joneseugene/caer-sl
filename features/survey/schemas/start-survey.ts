import { z } from "zod";
import { emailField } from "@/lib/validation";

export const startSurveyFields = ["section", "consent", "email"] as const;
export type StartSurveyField = (typeof startSurveyFields)[number];

export const startSurveySchema = z.object({
  section: z.string({ error: "Choose who you are to continue." }).min(1, "Choose who you are to continue."),
  consent: z.literal("on", { error: "Tick the box to agree before you begin." }),
  email: emailField,
});

export type StartSurveyInput = z.infer<typeof startSurveySchema>;
