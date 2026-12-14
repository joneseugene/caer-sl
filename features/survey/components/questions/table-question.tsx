"use client";

import { Button, Icon } from "@/components/ui";
import { cn } from "@/lib/cn";
import { cellLabel, type TableQuestion, type TableRowValue, type TableValue } from "../../questionnaire";
import { cellInputClass } from "./shared";
import { UniversityCell } from "./university-select";

function computeRow(q: TableQuestion, row: TableRowValue): TableRowValue {
  const out = { ...row };
  for (const col of q.columns) {
    if (!col.sumOf) continue;
    const nums = col.sumOf.map((id) => Number(row[id])).filter((n) => !Number.isNaN(n));
    const any = col.sumOf.some((id) => row[id]?.trim());
    out[col.id] = any ? String(nums.reduce((a, b) => a + b, 0)) : "";
  }
  return out;
}

/** Number and text grid. Fixed rows come from the question; otherwise people add rows. */
export function TableInput({
  question: q,
  value,
  onChange,
}: {
  question: TableQuestion;
  value: unknown;
  onChange: (v: TableValue) => void;
}) {
  const fixed = !q.openRows;
  const rows: [string, TableRowValue][] = fixed
    ? q.options.map((o) => [o.value, ((value as Record<string, TableRowValue>) ?? {})[o.value] ?? {}])
    : (Array.isArray(value) && value.length ? (value as TableRowValue[]) : [{}]).map((r, i) => [String(i), r]);

  const dataColumns = q.columns.filter((c) => !(c.id === "row" && !fixed));
  const firstColumn = q.columns.find((c) => c.id === "row");
  const max = q.maxRows ?? 20;

  function setCell(key: string, col: string, cell: string) {
    if (fixed) {
      const current = (value as Record<string, TableRowValue>) ?? {};
      onChange({ ...current, [key]: computeRow(q, { ...(current[key] ?? {}), [col]: cell }) });
    } else {
      const list = rows.map(([, r]) => r);
      list[Number(key)] = computeRow(q, { ...list[Number(key)], [col]: cell });
      onChange(list);
    }
  }

  const totals = q.totalRow
    ? Object.fromEntries(
        q.columns
          .filter((c) => c.type === "number")
          .map((c) => [c.id, rows.reduce((sum, [, r]) => sum + (Number(r[c.id]) || 0), 0)]),
      )
    : null;

  return (
    <div className="flex flex-col gap-3">
      <div className="overflow-x-auto rounded-lg border border-line bg-white">
        <table className="w-full min-w-max border-collapse text-left text-[15px]">
          <thead className="bg-surface text-sm text-muted">
            <tr>
              <th scope="col" className="px-3 py-2.5 font-semibold">
                {q.rowHeader}
              </th>
              {dataColumns.map((c) => (
                <th key={c.id} scope="col" className="px-3 py-2.5 font-semibold">
                  {c.label}
                </th>
              ))}
              {!fixed && <th scope="col" className="w-12"><span className="sr-only">Remove row</span></th>}
            </tr>
          </thead>
          <tbody>
            {rows.map(([key, row], i) => {
              const rowLabel = fixed ? q.options[i].label : cellLabel(firstColumn, row.row ?? "") || `Row ${i + 1}`;
              return (
                <tr key={key} className="border-t border-line">
                  <th scope="row" className={cn("px-3 py-2 font-medium", !fixed && "align-top")}>
                    {fixed ? (
                      rowLabel
                    ) : firstColumn?.type === "university" ? (
                      <UniversityCell
                        label={`${q.rowHeader}, row ${i + 1}`}
                        options={firstColumn.options ?? []}
                        value={row.row ?? ""}
                        onChange={(v) => setCell(key, "row", v)}
                      />
                    ) : (
                      <input
                        aria-label={`${q.rowHeader}, row ${i + 1}`}
                        className={cellInputClass + " min-w-44"}
                        value={row.row ?? ""}
                        onChange={(e) => setCell(key, "row", e.target.value)}
                      />
                    )}
                  </th>
                  {dataColumns.map((c) => (
                    <td key={c.id} className={cn("px-3 py-2", !fixed && "align-top")}>
                      {c.sumOf ? (
                        <output aria-label={`${rowLabel}, ${c.label}`} className="block px-2.5 font-semibold">
                          {row[c.id] || "–"}
                        </output>
                      ) : c.type === "university" ? (
                        <UniversityCell
                          label={`${rowLabel}, ${c.label}`}
                          options={c.options ?? []}
                          value={row[c.id] ?? ""}
                          onChange={(v) => setCell(key, c.id, v)}
                        />
                      ) : (
                        <input
                          aria-label={`${rowLabel}, ${c.label}`}
                          inputMode={c.type === "text" ? "text" : c.decimal ? "decimal" : "numeric"}
                          maxLength={c.type === "rating" ? 1 : undefined}
                          placeholder={c.type === "rating" ? "1–5" : undefined}
                          className={cellInputClass}
                          value={row[c.id] ?? ""}
                          onChange={(e) => setCell(key, c.id, e.target.value)}
                        />
                      )}
                    </td>
                  ))}
                  {!fixed && (
                    <td className="px-2 py-2 align-top">
                      <button
                        type="button"
                        aria-label={`Remove row ${i + 1}`}
                        onClick={() => onChange(rows.filter(([k]) => k !== key).map(([, r]) => r))}
                        className="flex size-10 items-center justify-center rounded text-muted hover:bg-surface hover:text-danger"
                      >
                        ×
                      </button>
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
          {totals && (
            <tfoot>
              <tr className="border-t-2 border-line-strong bg-surface font-semibold">
                <th scope="row" className="px-3 py-2.5">Total</th>
                {dataColumns.map((c) => (
                  <td key={c.id} className="px-5 py-2.5">
                    {c.type === "number" ? totals[c.id] : ""}
                  </td>
                ))}
                {!fixed && <td />}
              </tr>
            </tfoot>
          )}
        </table>
      </div>
      {!fixed && rows.length < max && (
        <Button
          variant="outline"
          className="self-start"
          onClick={() => onChange([...rows.map(([, r]) => r), {}])}
        >
          <Icon name="plus" size={18} /> Add a row
        </Button>
      )}
    </div>
  );
}
