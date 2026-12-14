"use client";

import { useQuery } from "@/components/query";
import { Select } from "@/components/ui";
import { pageSizes } from "@/lib/list-params";

export function PageSizeSelect({ pageSize }: { pageSize: number }) {
  const { update } = useQuery();
  return (
    <Select
      label="Rows per page"
      value={pageSize}
      onChange={(e) => update({ size: Number(e.target.value) === pageSizes[0] ? null : e.target.value })}
      options={pageSizes.map((n) => ({ value: String(n), label: `${n} per page` }))}
    />
  );
}
