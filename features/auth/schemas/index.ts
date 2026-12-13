import { z } from "zod";
import { emailField, passwordField } from "@/lib/validation";

export const loginFields = ["email", "password", "next"] as const;
export type LoginField = (typeof loginFields)[number];
export const loginSchema = z.object({
  email: emailField,
  password: z.string().min(1, "Enter your password."),
  next: z.string().optional(),
});

export const forgotPasswordFields = ["email"] as const;
export type ForgotPasswordField = (typeof forgotPasswordFields)[number];
export const forgotPasswordSchema = z.object({ email: emailField });

export const resetPasswordFields = ["token", "password", "confirmPassword"] as const;
export type ResetPasswordField = (typeof resetPasswordFields)[number];
export const resetPasswordSchema = z
  .object({
    token: z.string().min(1, "This reset link is incomplete. Request a new one."),
    password: passwordField,
    confirmPassword: z.string().min(1, "Type the new password again."),
  })
  .refine((v) => v.password === v.confirmPassword, {
    path: ["confirmPassword"],
    message: "The two passwords don't match.",
  });
