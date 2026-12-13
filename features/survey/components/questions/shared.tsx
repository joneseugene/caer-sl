import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export const inputClass =
  "h-12 w-full rounded-md border border-line-input bg-white px-3.5 text-base text-navy focus-visible:outline-3 focus-visible:outline-offset-1 focus-visible:outline-brand-green aria-invalid:border-danger";

export const cellInputClass =
  "h-10 w-full min-w-20 rounded border border-line-input bg-white px-2.5 text-[15px] text-navy focus-visible:outline-3 focus-visible:outline-offset-1 focus-visible:outline-brand-green";

/** A pill-shaped radio or checkbox option. The real input stays focusable. */
export function OptionPill({
  type,
  name,
  label,
  checked,
  onChange,
  disabled,
}: {
  type: "radio" | "checkbox";
  name: string;
  label: ReactNode;
  checked: boolean;
  onChange: () => void;
  disabled?: boolean;
}) {
  return (
    <label
      className={cn(
        "flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border px-3.5 py-2.5 text-[15px] has-focus-visible:outline-3 has-focus-visible:outline-offset-1 has-focus-visible:outline-brand-green",
        checked ? "border-brand-green bg-green-soft font-medium" : "border-line bg-white hover:border-line-strong",
        disabled && "cursor-not-allowed opacity-50",
      )}
    >
      <input
        type={type}
        name={name}
        checked={checked}
        onChange={onChange}
        disabled={disabled}
        className="size-4.5 shrink-0 accent-brand-green"
      />
      <span>{label}</span>
    </label>
  );
}
