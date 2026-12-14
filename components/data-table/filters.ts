import type { SelectOption } from "@/components/ui";

/** A filter the drawer can draw. Each one is stored in the URL under its key. */
export type FilterField =
  | { kind: "options"; key: string; label: string; options: readonly SelectOption[] }
  | { kind: "dates"; label: string; presets: readonly SelectOption[] };

/** URL keys used by a dates filter: a preset, or a custom first and last day. */
export const dateKeys = { preset: "range", from: "from", to: "to" } as const;

export const fieldKeys = (field: FilterField): string[] =>
  field.kind === "dates" ? Object.values(dateKeys) : [field.key];

/** Every filter key with an empty value. */
export const emptyFilters = (fields: readonly FilterField[]): Record<string, string> =>
  Object.fromEntries(fields.flatMap(fieldKeys).map((key) => [key, ""]));

export type ActiveFilter = { id: string; label: string; remove: Record<string, string> };

/** Describes the filters that are on, one entry per chosen value. */
export function activeFilters(fields: readonly FilterField[], get: (key: string) => string): ActiveFilter[] {
  return fields.flatMap((field): ActiveFilter[] => {
    if (field.kind === "options") {
      const picked = get(field.key).split(",");
      const chosen = field.options.filter((o) => picked.includes(o.value));
      return chosen.map((o) => ({
        id: `${field.key}:${o.value}`,
        label: o.label,
        remove: { [field.key]: chosen.filter((c) => c !== o).map((c) => c.value).join(",") },
      }));
    }
    const [from, to] = [get(dateKeys.from), get(dateKeys.to)];
    const preset = field.presets.find((p) => p.value === get(dateKeys.preset));
    const label = from && to ? [from, to].sort().join(" to ") : from ? `From ${from}` : to ? `Until ${to}` : preset?.label;
    return label ? [{ id: "dates", label, remove: emptyFilters([field]) }] : [];
  });
}
