"use client";

import Link from "next/link";
import { useActionState } from "react";
import { routes } from "@/config/routes";
import { Alert, Button, Field } from "@/components/ui";
import { useFormValidation } from "@/hooks/use-form-validation";
import { initialFormState, type FormState } from "@/lib/form";
import { login } from "../actions";
import { loginSchema, type LoginField } from "../schemas";

export function LoginForm({ next, notice }: { next?: string; notice?: string }) {
  const [state, action, pending] = useActionState(login, initialFormState as FormState<LoginField>);
  const { errors, onSubmit, clearError } = useFormValidation(loginSchema, state);

  return (
    <form action={action} onSubmit={onSubmit} noValidate className="flex flex-col gap-4.5">
      {notice && state.status === "idle" && <Alert tone="success">{notice}</Alert>}
      {state.message && <Alert tone="error">{state.message}</Alert>}
      {next && <input type="hidden" name="next" value={next} />}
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
      <div className="flex flex-col gap-1.5">
        <Field
          label="Password"
          required
          name="password"
          type="password"
          autoComplete="current-password"
          error={errors.password}
          onChange={() => clearError("password")}
        />
        <Link href={routes.auth.forgotPassword} className="self-end text-sm font-medium text-blue hover:underline">
          Forgot password?
        </Link>
      </div>
      <Button type="submit" size="lg" fullWidth disabled={pending}>
        {pending ? "Signing in…" : "Sign in"}
      </Button>
    </form>
  );
}
