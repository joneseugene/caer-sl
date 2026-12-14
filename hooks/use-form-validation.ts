"use client";

import { useState, type FormEvent } from "react";
import type { z } from "zod";
import { toFieldErrors, type FormState } from "@/lib/form";

/**
 * Validates a form in the browser with the same Zod schema the server action uses,
 * so people see mistakes before submitting. The server still validates again.
 *
 * Returns the errors to show (from the latest check, in the browser or on the server),
 * an onSubmit handler that blocks invalid submits, and clearError for onChange.
 */
export function useFormValidation<TField extends string>(
  schema: z.ZodType,
  serverState: FormState<TField>,
) {
  const [errors, setErrors] = useState<Partial<Record<TField, string>>>(serverState.fieldErrors ?? {});
  const [seenServerState, setSeenServerState] = useState(serverState);

  // A new server response replaces the errors shown before it.
  if (seenServerState !== serverState) {
    setSeenServerState(serverState);
    setErrors(serverState.fieldErrors ?? {});
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    const data = Object.fromEntries(new FormData(event.currentTarget));
    const result = schema.safeParse(data);
    if (!result.success) {
      event.preventDefault();
      const found = toFieldErrors<TField>(result.error);
      setErrors(found);
      const first = Object.keys(found)[0];
      if (first) event.currentTarget.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
    } else {
      setErrors({});
    }
  }

  function clearError(field: TField) {
    setErrors((prev) => (prev[field] ? { ...prev, [field]: undefined } : prev));
  }

  return { errors, onSubmit, clearError };
}
