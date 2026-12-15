import { z } from "zod";
import { partnerSchema } from "../partners/partner-schema";

export const teamFields = ["name", "role", "bio", "url"] as const;

export const teamSchema = z.object({
  name: z.string().trim().min(1, "Enter their name.").max(120, "Keep this under 120 characters."),
  role: z.string().trim().min(1, "Enter their job, e.g. Programme Officer.").max(120, "Keep this under 120 characters."),
  bio: z
    .string()
    .trim()
    .max(800, "Keep this under 800 characters.")
    .transform((v) => v || null),
  /** Same rules as a partner's website. */
  url: partnerSchema.shape.url,
});

export type TeamInput = z.infer<typeof teamSchema>;
