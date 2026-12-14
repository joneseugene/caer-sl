"use client";

import { QueryLink, useQuery } from "@/components/query";
import { Icon } from "@/components/ui";
import { activeFilters, emptyFilters, type FilterField } from "./filters";

/** The filters that are on, each with a way to remove it. */
export function FilterChips({ fields }: { fields: readonly FilterField[] }) {
  const { params } = useQuery();
  const active = activeFilters(fields, (key) => params.get(key) ?? "");
  if (active.length === 0) return null;
  return (
    <ul aria-label="Active filters" className="flex flex-wrap items-center gap-2 text-sm">
      {active.map((f) => (
        <li key={f.id}>
          <QueryLink
            patch={f.remove}
            aria-label={`Remove filter: ${f.label}`}
            className="inline-flex min-h-8 items-center gap-1.5 rounded-full bg-blue-soft py-1 pl-3 pr-2 font-medium text-blue hover:bg-blue/15"
          >
            {f.label} <Icon name="close" size={14} />
          </QueryLink>
        </li>
      ))}
      <li>
        <QueryLink patch={emptyFilters(fields)} className="px-2 py-1 font-medium text-muted hover:text-navy hover:underline">
          Clear all
        </QueryLink>
      </li>
    </ul>
  );
}
