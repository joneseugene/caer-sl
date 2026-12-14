"use server";

import { redirect } from "next/navigation";
import { DEFAULT_ADMIN_REDIRECT, routes } from "@/config/routes";
import { readForm, toFieldErrors, type FormState } from "@/lib/form";
import { getAppUrl } from "@/lib/server/env";
import { mailer } from "@/lib/server/mailer";
import {
  forgotPasswordFields,
  forgotPasswordSchema,
  loginFields,
  loginSchema,
  resetPasswordFields,
  resetPasswordSchema,
  type ForgotPasswordField,
  type LoginField,
  type ResetPasswordField,
} from "../schemas";
import { getAdminRepository } from "../server/admin-repository";
import { hashPassword, verifyPassword } from "../server/password";
import { RESET_TOKEN_MINUTES, consumeResetToken, createResetToken } from "../server/password-reset";
import { clear, hit } from "../server/rate-limit";
import { createAdminSession, deleteAdminSession } from "../server/session";

const FIFTEEN_MINUTES = 15 * 60 * 1000;

/** Only allow redirects back into the admin area, never to another site. */
function safeNext(next?: string) {
  return next && next.startsWith("/admin") && !next.startsWith("//") ? next : DEFAULT_ADMIN_REDIRECT;
}

export async function login(
  _prev: FormState<LoginField>,
  formData: FormData,
): Promise<FormState<LoginField>> {
  const values = readForm(formData, loginFields);
  const parsed = loginSchema.safeParse(values);
  if (!parsed.success) {
    return { status: "error", fieldErrors: toFieldErrors(parsed.error), values: { email: values.email } };
  }

  const { email, password, next } = parsed.data;
  const limitKey = `login:${email}`;
  if (!hit(limitKey, 5, FIFTEEN_MINUTES)) {
    return {
      status: "error",
      message: "Too many attempts. Wait 15 minutes, or reset your password.",
      values: { email },
    };
  }

  const admin = await getAdminRepository().findByEmail(email);
  const ok = admin?.passwordHash ? await verifyPassword(password, admin.passwordHash) : false;
  if (!admin || !ok) {
    return { status: "error", message: "That email and password don't match.", values: { email } };
  }

  clear(limitKey);
  await createAdminSession(admin.id);
  redirect(safeNext(next));
}

export async function logout() {
  await deleteAdminSession();
  redirect(routes.auth.login);
}

export async function requestPasswordReset(
  _prev: FormState<ForgotPasswordField>,
  formData: FormData,
): Promise<FormState<ForgotPasswordField>> {
  const values = readForm(formData, forgotPasswordFields);
  const parsed = forgotPasswordSchema.safeParse(values);
  if (!parsed.success) {
    return { status: "error", fieldErrors: toFieldErrors(parsed.error), values };
  }

  const { email } = parsed.data;
  const admin = await getAdminRepository().findByEmail(email);
  if (admin && hit(`reset:${email}`, 3, FIFTEEN_MINUTES)) {
    const token = await createResetToken(admin.id);
    const link = `${getAppUrl()}${routes.auth.resetPassword}?token=${encodeURIComponent(token)}`;
    await mailer.send({
      to: admin.email,
      subject: "Reset your CAER-SL admin password",
      text: `Use this link to choose a new password. It works once and expires in ${RESET_TOKEN_MINUTES} minutes.\n\n${link}\n\nIf you didn't ask for this, you can ignore this email.`,
    });
  }

  // Same answer either way, so the form can't be used to discover admin emails.
  return {
    status: "success",
    message: `If ${email} belongs to an account, a reset link is on its way. It expires in ${RESET_TOKEN_MINUTES} minutes.`,
  };
}

export async function resetPassword(
  _prev: FormState<ResetPasswordField>,
  formData: FormData,
): Promise<FormState<ResetPasswordField>> {
  const values = readForm(formData, resetPasswordFields);
  const parsed = resetPasswordSchema.safeParse(values);
  if (!parsed.success) {
    return { status: "error", fieldErrors: toFieldErrors(parsed.error) };
  }

  const adminId = await consumeResetToken(parsed.data.token);
  if (!adminId) {
    return { status: "error", message: "This reset link has expired or was already used. Request a new one." };
  }

  await getAdminRepository().updatePassword(adminId, await hashPassword(parsed.data.password));
  await deleteAdminSession();
  redirect(`${routes.auth.login}?reset=1`);
}
