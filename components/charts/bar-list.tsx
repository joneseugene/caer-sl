import type { ReactNode } from "react";

export type BarListItem = {
  key: string;
  label: ReactNode;
  value: number;
  /** Printed at the end of the row. Defaults to the value. */
  display?: string;
};

/** Horizontal bars, one per category, each with its number. `max` is the full width; it defaults to the largest value. */
export function BarList({ items, max }: { items: readonly BarListItem[]; max?: number }) {
  const full = max ?? Math.max(1, ...items.map((i) => i.value));
  return (
    <ul className="flex flex-col gap-4">
      {items.map((item) => (
        <li key={item.key} className="flex flex-col gap-1.5">
          <div className="flex items-baseline justify-between gap-4 text-sm">
            <span className="min-w-0">{item.label}</span>
            <span className="shrink-0 font-semibold tabular-nums">{item.display ?? item.value.toLocaleString("en-GB")}</span>
          </div>
          <span aria-hidden="true" className="block h-2 overflow-hidden rounded-r bg-surface">
            <span className="block h-full rounded-r bg-blue" style={{ width: `${(item.value / full) * 100}%` }} />
          </span>
        </li>
      ))}
    </ul>
  );
}
