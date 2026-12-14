"use client";

import { useState } from "react";
import { useQuery } from "@/components/query";
import { Button, Dialog, Icon } from "@/components/ui";
import { activeFilters, dateKeys, emptyFilters, type FilterField } from "./filters";

type Draft = Record<string, string>;

/** A "Filters" button that opens every filter in a side panel. Nothing changes until Apply. */
export function FilterDrawer({ fields }: { fields: readonly FilterField[] }) {
  const { params, update } = useQuery();
  const [draft, setDraft] = useState<Draft | null>(null);
  const get = (key: string) => params.get(key) ?? "";
  const count = activeFilters(fields, get).length;
  const change = (patch: Draft) => setDraft((d) => ({ ...d, ...patch }));
  const close = () => setDraft(null);

  return (
    <>
      <Button
        variant="outline"
        size="sm"
        className="bg-white"
        onClick={() => setDraft(Object.fromEntries(Object.keys(emptyFilters(fields)).map((key) => [key, get(key)])))}
      >
        <Icon name="filter" size={18} /> Filters
        {count > 0 && (
          <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-yellow px-1.5 text-xs font-bold">
            {count}
            <span className="sr-only"> active</span>
          </span>
        )}
      </Button>
      <Dialog
        open={draft !== null}
        onClose={close}
        placement="right"
        title="Filters"
        footer={
          <>
            <Button variant="ghost" size="sm" className="mr-auto" onClick={() => change(emptyFilters(fields))}>
              Clear
            </Button>
            <Button variant="outline" size="sm" onClick={close}>
              Cancel
            </Button>
            <Button
              size="sm"
              onClick={() => {
                if (draft) update(draft);
                close();
              }}
            >
              Apply filters
            </Button>
          </>
        }
      >
        {draft && (
          <div className="flex flex-col gap-7">
            {fields.map((field) =>
              field.kind === "dates" ? (
                <DatesField key="dates" field={field} draft={draft} onChange={change} />
              ) : (
                <OptionsField
                  key={field.key}
                  field={field}
                  value={draft[field.key]}
                  onChange={(value) => change({ [field.key]: value })}
                />
              ),
            )}
          </div>
        )}
      </Dialog>
    </>
  );
}

const legendClass = "mb-2 text-sm font-semibold";
const optionClass = "flex min-h-11 cursor-pointer items-center gap-3 rounded-md px-2 text-[15px] hover:bg-surface";
const tickClass = "size-4.5 shrink-0 accent-blue";

type OptionsFieldProps = {
  field: Extract<FilterField, { kind: "options" }>;
  value: string;
  onChange: (value: string) => void;
};

function OptionsField({ field, value, onChange }: OptionsFieldProps) {
  const picked = value ? value.split(",") : [];
  return (
    <fieldset>
      <legend className={legendClass}>{field.label}</legend>
      {field.options.map((o) => (
        <label key={o.value} className={optionClass}>
          <input
            type="checkbox"
            className={tickClass}
            checked={picked.includes(o.value)}
            onChange={(e) =>
              onChange((e.target.checked ? [...picked, o.value] : picked.filter((p) => p !== o.value)).join(","))
            }
          />
          {o.label}
        </label>
      ))}
    </fieldset>
  );
}

type DatesFieldProps = {
  field: Extract<FilterField, { kind: "dates" }>;
  draft: Draft;
  onChange: (patch: Draft) => void;
};

function DatesField({ field, draft, onChange }: DatesFieldProps) {
  const { preset, from, to } = dateKeys;
  const custom = Boolean(draft[from] || draft[to]);
  const days = [
    { key: from, label: "From", min: undefined, max: draft[to] || undefined },
    { key: to, label: "To", min: draft[from] || undefined, max: undefined },
  ];
  return (
    <fieldset>
      <legend className={legendClass}>{field.label}</legend>
      {[{ value: "", label: "Any time" }, ...field.presets].map((p) => (
        <label key={p.value} className={optionClass}>
          <input
            type="radio"
            name="date-preset"
            className={tickClass}
            checked={!custom && draft[preset] === p.value}
            onChange={() => onChange({ [preset]: p.value, [from]: "", [to]: "" })}
          />
          {p.label}
        </label>
      ))}
      <div className="mt-3 grid grid-cols-2 gap-3 border-t border-line pt-4">
        {days.map((d) => (
          <label key={d.key} className="flex min-w-0 flex-col gap-1 text-[13px] font-medium text-muted">
            {d.label}
            <input
              type="date"
              value={draft[d.key]}
              min={d.min}
              max={d.max}
              onChange={(e) => onChange({ [d.key]: e.target.value, [preset]: "" })}
              className="h-10 w-full min-w-0 rounded-md border border-line-strong bg-white px-2.5 text-sm text-navy"
            />
          </label>
        ))}
      </div>
    </fieldset>
  );
}
