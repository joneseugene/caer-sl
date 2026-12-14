"use client";

import Link from "next/link";
import { useActionState } from "react";
import { routes } from "@/config/routes";
import { Alert, Button, Field } from "@/components/ui";
import { useFormValidation } from "@/hooks/use-form-validation";
import { initialFormState, type FormState } from "@/lib/form";
import { resetPassword } from "../actions";
import { resetPasswordSchema, type ResetPasswordField } from "../schemas";

export function ResetPasswordForm({ token }: { token: string }) {
  const [state, action, pending] = useActionState(
    resetPassword,
    initialFormState as FormState<ResetPasswordField>,
  );
  const { errors, onSubmit, clearError } = useFormValidation(resetPasswordSchema, state);

  return (
    <form action={action} onSubmit={onSubmit} noValidate className="flex flex-col gap-4.5">
      {(state.message || errors.token) && (
        <Alert tone="error">
          {state.message ?? errors.token}{" "}
          <Link href={routes.auth.forgotPassword} className="font-semibold underline">
            Request a new link
          </Link>
        </Alert>
      )}
      <input type="hidden" name="token" value={token} />
      <Field
        label="New password"
        required
        name="password"
        type="password"
        autoComplete="new-password"
        hint="At least 10 characters, with a letter and a number."
        error={errors.password}
        onChange={() => clearError("password")}
      />
      <Field
        label="Confirm new password"
        required
        name="confirmPassword"
        type="password"
        autoComplete="new-password"
        error={errors.confirmPassword}
        onChange={() => clearError("confirmPassword")}
      />
      <Button type="submit" size="lg" fullWidth disabled={pending}>
        {pending ? "Saving…" : "Save new password"}
      </Button>
    </form>
  );
}
