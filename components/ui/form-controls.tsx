import { useId, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { FieldError, RequiredMark } from "./field";
import { Combobox, type SelectOption } from "./combobox";
import type { SelectChange } from "./select";

type LabelledProps = { label: ReactNode; hint?: ReactNode; error?: string; className?: string; required?: boolean };

const controlClass = "w-full rounded-md border bg-white px-3 text-[15px] text-navy placeholder:text-muted/70 disabled:bg-surface disabled:text-muted";
const borderClass = (error?: string) => (error ? "border-danger" : "border-line-input");

/** Label, control, hint and error, wired together for screen readers. */
function Labelled({
  label,
  hint,
  error,
  className,
  required,
  children,
}: LabelledProps & { children: (control: { id: string; "aria-describedby"?: string; "aria-invalid"?: true; required?: boolean }) => ReactNode }) {
  const id = useId();
  const noteId = `${id}-note`;
  return (
    <div className={cn("flex min-w-0 flex-col gap-1.5", className)}>
      <label htmlFor={id} className="text-sm font-semibold">
        {label}
        {required && <RequiredMark />}
      </label>
      {children({ id, "aria-describedby": hint || error ? noteId : undefined, "aria-invalid": error ? true : undefined, required })}
      {error ? <FieldError id={noteId} message={error} /> : hint && <p id={noteId} className="text-[13px] text-muted">{hint}</p>}
    </div>
  );
}

type Control<T extends "input" | "textarea"> = Omit<ComponentProps<T>, "id" | "className"> & LabelledProps;

/** Compact form controls for the admin area. Give each one its label. */
export function TextInput({ label, hint, error, className, required, ...props }: Control<"input">) {
  return (
    <Labelled {...{ label, hint, error, className, required }}>
      {(control) => <input type="text" {...control} {...props} className={cn(controlClass, "h-10", borderClass(error))} />}
    </Labelled>
  );
}

export function TextArea({ label, hint, error, className, required, rows = 2, ...props }: Control<"textarea">) {
  return (
    <Labelled {...{ label, hint, error, className, required }}>
      {(control) => <textarea rows={rows} {...control} {...props} className={cn(controlClass, "py-2", borderClass(error))} />}
    </Labelled>
  );
}

type SelectInputProps = LabelledProps & {
  value: string;
  options: readonly SelectOption[];
  onChange: (event: SelectChange) => void;
  placeholder?: string;
  disabled?: boolean;
};

/** A searchable select. */
export function SelectInput({ label, hint, error, className, required, onChange, ...props }: SelectInputProps) {
  return (
    <Labelled {...{ label, hint, error, className, required }}>
      {(control) => (
        <Combobox
          {...control}
          {...props}
          onChange={(value) => onChange({ target: { value } })}
          className={cn(controlClass, "h-10", borderClass(error))}
        />
      )}
    </Labelled>
  );
}

type SwitchProps = { label: ReactNode; hint?: ReactNode; checked: boolean; onChange: (checked: boolean) => void; disabled?: boolean };

/** An on/off setting. */
export function Switch({ label, hint, checked, onChange, disabled }: SwitchProps) {
  return (
    <label className={cn("flex items-start gap-3 text-[15px]", disabled ? "cursor-not-allowed opacity-60" : "cursor-pointer")}>
      <input
        type="checkbox"
        role="switch"
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange(e.target.checked)}
        className="peer sr-only"
      />
      <span
        aria-hidden="true"
        className="relative mt-0.5 h-5.5 w-10 shrink-0 rounded-full bg-line-input transition-colors after:absolute after:left-0.5 after:top-0.5 after:size-4.5 after:rounded-full after:bg-white after:transition-transform peer-checked:bg-blue peer-checked:after:translate-x-4.5 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-blue"
      />
      <span>
        <span className="font-medium">{label}</span>
        {hint && <span className="block text-[13px] text-muted">{hint}</span>}
      </span>
    </label>
  );
}
