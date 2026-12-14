"use client";

import { useActionState } from "react";
import { Alert, Button, Field } from "@/components/ui";
import { useFormValidation } from "@/hooks/use-form-validation";
import { initialFormState, type FormState } from "@/lib/form";
import { requestPasswordReset } from "../actions";
import { forgotPasswordSchema, type ForgotPasswordField } from "../schemas";

export function ForgotPasswordForm() {
  const [state, action, pending] = useActionState(
    requestPasswordReset,
    initialFormState as FormState<ForgotPasswordField>,
  );
  const { errors, onSubmit, clearError } = useFormValidation(forgotPasswordSchema, state);

  if (state.status === "success") return <Alert tone="success">{state.message}</Alert>;

  return (
    <form action={action} onSubmit={onSubmit} noValidate className="flex flex-col gap-4.5">
      <Field
        label="Email"
        required
        name="email"
        type="email"
        autoComplete="username"
        defaultValue={state.values?.email}
        error={errors.email}
        onChange={() => clearError("email")}
      />
      <Button type="submit" size="lg" fullWidth disabled={pending}>
        {pending ? "Sending…" : "Send reset link"}
      </Button>
    </form>
  );
}
