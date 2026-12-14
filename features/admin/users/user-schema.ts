import { z } from "zod";
import { userRoles } from "@/lib/user-roles";
import { emailField, isUuid } from "@/lib/validation";

export const userSchema = z
  .object({
    name: z.string().trim().min(1, "Enter their name.").max(100, "Keep this under 100 characters."),
    email: emailField,
    role: z.enum(userRoles, { error: "Choose a role." }),
    /** Survey ids. Only reviewers need them. */
    surveys: z.array(z.string().refine(isUuid)).max(500),
  })
  .refine((u) => u.role === "admin" || u.surveys.length > 0, { path: ["surveys"], message: "Choose at least one survey." });

export type UserInput = z.infer<typeof userSchema>;
