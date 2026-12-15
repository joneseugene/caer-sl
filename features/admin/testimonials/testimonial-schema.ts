import { z } from "zod";

export const testimonialFields = ["quote", "name", "role"] as const;

export const testimonialSchema = z.object({
  quote: z.string().trim().min(1, "Enter what they said.").max(600, "Keep this under 600 characters."),
  name: z.string().trim().min(1, "Enter their name.").max(120, "Keep this under 120 characters."),
  role: z
    .string()
    .trim()
    .max(140, "Keep this under 140 characters.")
    .transform((v) => v || null),
});

export type TestimonialInput = z.infer<typeof testimonialSchema>;
