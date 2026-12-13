import type { z } from "zod";

/**
 * The shape every form action returns, so every form renders
 * errors and messages the same way.
 */
export type FormState<TField extends string = string> = {
  status: "idle" | "error" | "success";
  message?: string;
  fieldErrors?: Partial<Record<TField, string>>;
  /** Echoed values, so fields keep what the user typed after a failed submit. */
  values?: Partial<Record<TField, string>>;
};

export const initialFormState: FormState = { status: "idle" };

/** Reads the named string fields from FormData. */
export function readForm<TField extends string>(
  formData: FormData,
  fields: readonly TField[],
): Record<TField, string> {
  return Object.fromEntries(
    fields.map((f) => [f, String(formData.get(f) ?? "")]),
  ) as Record<TField, string>;
}

/** Turns a Zod error into one message per field (the first one). */
export function toFieldErrors<TField extends string>(
  error: z.ZodError,
): Partial<Record<TField, string>> {
  const out: Partial<Record<TField, string>> = {};
  for (const issue of error.issues) {
    const key = issue.path[0] as TField | undefined;
    if (key && !out[key]) out[key] = issue.message;
  }
  return out;
}
