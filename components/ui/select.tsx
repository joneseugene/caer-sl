import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";
import { Icon } from "./icon";

export type SelectOption = { value: string; label: string };

type SelectProps = ComponentProps<"select"> & { label: string; options: readonly SelectOption[] };

/** A compact native select. `label` is read out by screen readers. */
export function Select({ label, options, className, ...props }: SelectProps) {
  return (
    <span className={cn("relative inline-flex", className)}>
      <select
        aria-label={label}
        className="h-10 w-full cursor-pointer appearance-none rounded-md border border-line-strong bg-white pl-3 pr-9 text-sm font-medium text-navy hover:border-line-input"
        {...props}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <Icon name="chevronDown" size={16} className="pointer-events-none absolute right-3 top-3 text-muted" />
    </span>
  );
}
