import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";

type FieldProps = ComponentProps<"input"> & {
  label: string;
  name: string;
  error?: string;
  hint?: ReactNode;
};

/** A labelled input with hint and error text wired up for screen readers. */
export function Field({ label, name, error, hint, id, className, ...props }: FieldProps) {
  const inputId = id ?? name;
  const hintId = hint ? `${inputId}-hint` : undefined;
  const errorId = error ? `${inputId}-error` : undefined;
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label htmlFor={inputId} className="text-[15px] font-semibold text-navy">
        {label}
        {props.required && <RequiredMark />}
      </label>
      <input
        id={inputId}
        name={name}
        aria-invalid={error ? true : undefined}
        aria-describedby={cn(hintId, errorId) || undefined}
        className={cn(
          "h-12 rounded-md border bg-white px-3.5 text-base text-navy placeholder:text-muted/70",
          error ? "border-danger" : "border-line-input",
        )}
        {...props}
      />
      {hint && !error && (
        <p id={hintId} className="text-[13px] text-muted">
          {hint}
        </p>
      )}
      <FieldError id={errorId} message={error} />
    </div>
  );
}

/**
 * The red star of a required field. Screen readers already hear "required" from
 * an input with that attribute; `spoken` says it for everything else.
 */
export function RequiredMark({ spoken = false }: { spoken?: boolean }) {
  return (
    <>
      <span aria-hidden="true" className="ml-0.5 font-semibold text-danger">
        *
      </span>
      {spoken && <span className="sr-only"> (required)</span>}
    </>
  );
}

export function FieldError({ id, message }: { id?: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="text-[13px] font-medium text-danger">
      {message}
    </p>
  );
}
