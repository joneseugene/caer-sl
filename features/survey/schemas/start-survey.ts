import { z } from "zod";
import { emailField } from "@/lib/validation";

export const startSurveyFields = ["section", "consent", "agree", "email"] as const;
export type StartSurveyField = (typeof startSurveyFields)[number];

const fields = {
  section: z.string({ error: "Choose who you are to continue." }).min(1, "Choose who you are to continue."),
  consent: z.literal("on", { error: "Tick the box to agree before you begin." }),
  email: emailField,
};

/** `agree` is for the Terms & Conditions and the Privacy Policy, once there are any. */
export const startSurveySchema = (mustAgree: boolean) =>
  z.object({
    ...fields,
    agree: mustAgree ? z.literal("on", { error: "Agree to this before you begin." }) : z.string().optional(),
  });
