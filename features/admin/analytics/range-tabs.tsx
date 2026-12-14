import { dateKeys } from "@/components/data-table";
import { QueryLink } from "@/components/query";
import { cn } from "@/lib/cn";
import { ranges, type ResponseFilters } from "../lib/filters";

/** One-tap date presets. Custom dates are in the filter drawer. */
export function RangeTabs({ filters }: { filters: ResponseFilters }) {
  const custom = Boolean(filters.from || filters.to);
  const tabs = [{ value: "", label: "All time", short: "All" }, ...ranges.map((r) => ({ ...r, short: r.value }))];
  return (
    <div role="group" aria-label="Date range" className="flex h-10 rounded-md border border-line-strong bg-white p-0.5">
      {tabs.map((t) => {
        const active = !custom && (filters.range?.value ?? "") === t.value;
        return (
          <QueryLink
            key={t.value}
            patch={{ [dateKeys.preset]: t.value, [dateKeys.from]: null, [dateKeys.to]: null }}
            aria-label={t.label}
            aria-current={active ? "true" : undefined}
            className={cn(
              "flex items-center rounded px-3 text-sm font-medium",
              active ? "bg-navy text-white" : "text-muted hover:text-navy",
            )}
          >
            <span className="sm:hidden">{t.short}</span>
            <span className="hidden sm:inline">{t.label}</span>
          </QueryLink>
        );
      })}
    </div>
  );
}
