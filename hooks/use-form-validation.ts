"use client";

import { useState, type FormEvent } from "react";
import type { z } from "zod";
import { toFieldErrors, type FormState } from "@/lib/form";

/**
 * Validates a form in the browser with the same Zod schema the server action uses,
 * so people see mistakes before submitting. The server still validates again.
 *
 * Returns the errors to show (browser errors first, then the server's), an onSubmit
 * handler that blocks invalid submits, and clearError for onChange.
 */
export function useFormValidation<TField extends string>(
  schema: z.ZodType,
  serverState: FormState<TField>,
) {
  const [clientErrors, setClientErrors] = useState<Partial<Record<TField, string>>>({});
  const [seenServerState, setSeenServerState] = useState(serverState);

  // A new server response replaces stale browser errors.
  if (seenServerState !== serverState) {
    setSeenServerState(serverState);
    setClientErrors({});
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    const data = Object.fromEntries(new FormData(event.currentTarget));
    const result = schema.safeParse(data);
    if (!result.success) {
      event.preventDefault();
      const errors = toFieldErrors<TField>(result.error);
      setClientErrors(errors);
      const first = Object.keys(errors)[0];
      if (first) event.currentTarget.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
    } else {
      setClientErrors({});
    }
  }

  function clearError(field: TField) {
    setClientErrors((prev) => (prev[field] ? { ...prev, [field]: undefined } : prev));
  }

  const errors: Partial<Record<TField, string>> = {
    ...serverState.fieldErrors,
    ...Object.fromEntries(Object.entries(clientErrors).filter(([, v]) => v)),
  };

  return { errors, onSubmit, clearError };
}
