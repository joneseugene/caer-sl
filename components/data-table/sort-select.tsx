"use client";

import { useQuery } from "@/components/query";
import { Select, type SelectOption } from "@/components/ui";

/** Sorting for the card layout, which has no column headers. Values are "key:direction". */
export function SortSelect({ value, options }: { value: string; options: readonly SelectOption[] }) {
  const { update } = useQuery();
  return (
    <Select
      label="Sort by"
      value={value}
      options={options}
      onChange={(e) => {
        const [sort, dir] = e.target.value.split(":");
        update({ sort, dir });
      }}
    />
  );
}
