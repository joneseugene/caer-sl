"use client";

import { Button, FieldError, Icon, SelectInput, Switch, TextInput } from "@/components/ui";
import { blankColumn, type ColumnDraft, type DraftErrors } from "../draft";
import { ListRowButtons, RemovedList, swap } from "./list-tools";

const columnTypes = [
  { value: "number", label: "Number" },
  { value: "text", label: "Text" },
  { value: "rating", label: "Rating, 1 to 5" },
  { value: "university", label: "University" },
];

type ColumnListProps = {
  columns: ColumnDraft[];
  errors: Partial<DraftErrors>;
  answered: boolean;
  onChange: (columns: ColumnDraft[]) => void;
};

/** A table's columns, with totals and limits between them. */
export function ColumnList({ columns, errors, answered, onChange }: ColumnListProps) {
  const shown = columns.map((column, index) => ({ column, index })).filter(({ column }) => !column.retired);
  const figures = shown.map((s) => s.column).filter((c) => c.type === "number");
  const update = (index: number, patch: Partial<ColumnDraft>) => onChange(columns.map((c, i) => (i === index ? { ...c, ...patch } : c)));

  return (
    <div className="flex flex-col gap-3" data-error={errors.columns ? "" : undefined}>
      <h3 className="text-sm font-semibold">Columns</h3>
      <ul className="flex flex-col gap-3">
        {shown.map(({ column, index }, position) => (
          <li key={column.id} className="flex flex-col gap-3 rounded-lg border border-line p-3">
            <div className="flex flex-wrap items-start justify-end gap-x-1 gap-y-2">
              <div className="grid min-w-full flex-1 gap-3 sm:min-w-0 sm:grid-cols-[1fr_10rem]">
                <TextInput
                  label="Heading"
                  value={column.label}
                  error={errors[`columns.${index}`]}
                  onChange={(e) => update(index, { label: e.target.value })}
                />
                <SelectInput
                  label="Holds"
                  value={column.type}
                  options={columnTypes}
                  onChange={(e) => update(index, { type: e.target.value as ColumnDraft["type"], sumOf: [], atMostColumn: "" })}
                />
              </div>
              <span className="sm:pt-6.5">
                <ListRowButtons
                  name={column.label || `column ${position + 1}`}
                  isFirst={position === 0}
                  isLast={position === shown.length - 1}
                  onMove={(step) => onChange(swap(columns, index, shown[position + step].index))}
                  onRemove={() =>
                    answered ? update(index, { retired: true }) : onChange(columns.filter((_, i) => i !== index))
                  }
                />
              </span>
            </div>
            {column.type === "number" && (
              <FigureSettings column={column} others={figures.filter((c) => c.id !== column.id)} onChange={(patch) => update(index, patch)} />
            )}
          </li>
        ))}
      </ul>
      <FieldError message={errors.columns} />
      <Button variant="outline" size="sm" className="self-start" onClick={() => onChange([...columns, blankColumn()])}>
        <Icon name="plus" size={18} /> Add column
      </Button>
      <RemovedList
        items={columns.filter((c) => c.retired).map((c) => ({ key: c.id, label: c.label }))}
        onRestore={(id) => onChange(columns.map((c) => (c.id === id ? { ...c, retired: false } : c)))}
      />
    </div>
  );
}

type FigureSettingsProps = { column: ColumnDraft; others: ColumnDraft[]; onChange: (patch: Partial<ColumnDraft>) => void };

/** A number column is filled in by people, or worked out from other columns. */
function FigureSettings({ column, others, onChange }: FigureSettingsProps) {
  const addable = others.filter((c) => c.sumOf.length === 0);
  return (
    <>
      {addable.length > 0 && (
        <div role="group" aria-label="Worked out by adding" className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
          <span className="text-muted">Worked out by adding:</span>
          {addable.map((c) => (
            <label key={c.id} className="flex min-h-8 cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                className="size-4 accent-blue"
                checked={column.sumOf.includes(c.id)}
                onChange={(e) => onChange({ sumOf: e.target.checked ? [...column.sumOf, c.id] : column.sumOf.filter((id) => id !== c.id) })}
              />
              {c.label || "Untitled"}
            </label>
          ))}
        </div>
      )}
      {column.sumOf.length === 0 && (
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <Switch label="Allow decimals" checked={column.decimal} onChange={(decimal) => onChange({ decimal })} />
          {others.length > 0 && (
            <SelectInput
              label="Can't be more than"
              className="w-56"
              value={column.atMostColumn}
              options={[{ value: "", label: "No limit" }, ...others.map((c) => ({ value: c.id, label: c.label || "Untitled" }))]}
              onChange={(e) => onChange({ atMostColumn: e.target.value })}
            />
          )}
        </div>
      )}
    </>
  );
}
