import type { ComponentProps, ReactNode } from "react";
import { FieldError, RequiredMark } from "./field";

type CheckboxProps = Omit<ComponentProps<"input">, "type"> & {
  name: string;
  label: ReactNode;
  error?: string;
};

export function Checkbox({ name, label, error, id, ...props }: CheckboxProps) {
  const inputId = id ?? name;
  const errorId = error ? `${inputId}-error` : undefined;
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={inputId} className="flex cursor-pointer items-start gap-3 font-medium text-navy">
        <input
          id={inputId}
          name={name}
          type="checkbox"
          aria-invalid={error ? true : undefined}
          aria-describedby={errorId}
          className="mt-0.5 size-5.5 shrink-0 accent-blue"
          {...props}
        />
        <span>
          {label}
          {props.required && <RequiredMark />}
        </span>
      </label>
      <FieldError id={errorId} message={error} />
    </div>
  );
}
