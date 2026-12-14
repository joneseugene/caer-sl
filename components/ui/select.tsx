import { cn } from "@/lib/cn";
import { Combobox, type SelectOption } from "./combobox";

/** What a control's onChange gets, the same shape as a native input's event. */
export type SelectChange = { target: { value: string } };

type SelectProps = {
  /** Read out by screen readers. */
  label: string;
  value: string | number;
  options: readonly SelectOption[];
  onChange: (event: SelectChange) => void;
  className?: string;
};

/** A compact searchable select, for toolbars. */
export function Select({ label, value, options, onChange, className }: SelectProps) {
  return (
    <Combobox
      aria-label={label}
      value={String(value)}
      options={options}
      onChange={(next) => onChange({ target: { value: next } })}
      className={cn("h-10 rounded-md border border-line-strong bg-white px-3 text-sm font-medium text-navy hover:border-line-input", className)}
    />
  );
}
