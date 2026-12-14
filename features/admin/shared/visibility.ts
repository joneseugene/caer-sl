import type { FilterField } from "@/components/data-table";

/** Filter by whether something is offered or shown. */
export const visibilityStatuses = ["shown", "hidden"] as const;

export const visibilityFilter: FilterField = {
  kind: "options",
  key: "status",
  label: "Status",
  options: [
    { value: "shown", label: "Shown" },
    { value: "hidden", label: "Hidden" },
  ],
};
