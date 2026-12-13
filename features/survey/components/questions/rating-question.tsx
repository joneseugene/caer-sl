"use client";

import { cn } from "@/lib/cn";
import type { RatingGridQuestion, RatingQuestion } from "../../questionnaire";

const scale = ["1", "2", "3", "4", "5"];

function RatingRow({
  name,
  value,
  onChange,
  labelledBy,
}: {
  name: string;
  value: unknown;
  onChange: (v: string) => void;
  labelledBy?: string;
}) {
  return (
    <div role="radiogroup" aria-labelledby={labelledBy} className="flex gap-2">
      {scale.map((n) => {
        const on = value === n;
        return (
          <label
            key={n}
            className={cn(
              "flex size-11 cursor-pointer items-center justify-center rounded-lg border text-base font-semibold has-focus-visible:outline-3 has-focus-visible:outline-offset-1 has-focus-visible:outline-brand-green",
              on ? "border-brand-green bg-brand-green text-white" : "border-line bg-white hover:border-line-strong",
            )}
          >
            <input type="radio" name={name} value={n} checked={on} onChange={() => onChange(n)} className="sr-only" />
            {n}
          </label>
        );
      })}
    </div>
  );
}

export function Rating({ question: q, value, onChange }: { question: RatingQuestion; value: unknown; onChange: (v: string) => void }) {
  return (
    <div className="flex flex-col gap-2">
      <RatingRow name={q.id} value={value} onChange={onChange} labelledBy={`${q.id}-label`} />
      <p className="text-sm text-muted">
        1 = {q.low}, 5 = {q.high}
      </p>
    </div>
  );
}

export function RatingGrid({
  question: q,
  value,
  onChange,
}: {
  question: RatingGridQuestion;
  value: unknown;
  onChange: (v: Record<string, string>) => void;
}) {
  const grid = value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, string>) : {};
  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm text-muted">{q.scale.map((s, i) => `${i + 1} = ${s}`).join(", ")}</p>
      <div className="flex flex-col divide-y divide-line rounded-lg border border-line bg-white">
        {q.items.map((item, i) => (
          <div key={item} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-3">
            <span id={`${q.id}-item-${i}`} className="text-[15px]">
              {item}
            </span>
            <RatingRow
              name={`${q.id}-${i}`}
              value={grid[item]}
              labelledBy={`${q.id}-item-${i}`}
              onChange={(v) => onChange({ ...grid, [item]: v })}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
