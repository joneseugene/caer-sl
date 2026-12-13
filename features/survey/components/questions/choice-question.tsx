"use client";

import { cn } from "@/lib/cn";
import { OTHER, type MultiChoiceQuestion, type SingleChoiceQuestion } from "../../questionnaire";
import { OptionPill, inputClass } from "./shared";

type Props<Q> = {
  question: Q;
  value: unknown;
  otherValue: unknown;
  onChange: (v: string | string[]) => void;
  onOtherChange: (v: string) => void;
};

function OtherInput({ id, value, onChange }: { id: string; value: unknown; onChange: (v: string) => void }) {
  return (
    <input
      aria-label="Please specify"
      placeholder="Please specify"
      className={cn(inputClass, "mt-1 max-w-md")}
      value={typeof value === "string" ? value : ""}
      onChange={(e) => onChange(e.target.value)}
      id={`${id}-other`}
    />
  );
}

export function SingleChoice({ question: q, value, otherValue, onChange, onOtherChange }: Props<SingleChoiceQuestion>) {
  const options = q.other ? [...q.options, OTHER] : q.options;
  return (
    <div className="flex flex-col gap-2">
      <div className={cn("flex gap-2", q.inline ? "flex-wrap" : "flex-col sm:grid sm:grid-cols-2")}>
        {options.map((opt) => (
          <OptionPill
            key={opt}
            type="radio"
            name={q.id}
            label={opt === OTHER ? "Other (please specify)" : opt}
            checked={value === opt}
            onChange={() => onChange(opt)}
          />
        ))}
      </div>
      {value === OTHER && <OtherInput id={q.id} value={otherValue} onChange={onOtherChange} />}
      {typeof value === "string" && value && (
        <button type="button" onClick={() => onChange("")} className="self-start text-sm text-muted underline hover:text-navy">
          Clear answer
        </button>
      )}
    </div>
  );
}

export function MultiChoice({ question: q, value, otherValue, onChange, onOtherChange }: Props<MultiChoiceQuestion>) {
  const options = q.other ? [...q.options, OTHER] : q.options;
  const picked = Array.isArray(value) ? (value as string[]) : [];

  function toggle(opt: string) {
    if (picked.includes(opt)) return onChange(picked.filter((p) => p !== opt));
    // Picking an exclusive option clears the rest, and vice versa.
    if (q.exclusive?.includes(opt)) return onChange([opt]);
    onChange([...picked.filter((p) => !q.exclusive?.includes(p)), opt]);
  }

  const atMax = !!q.maxChoices && picked.length >= q.maxChoices;
  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-col gap-2 sm:grid sm:grid-cols-2">
        {options.map((opt) => (
          <OptionPill
            key={opt}
            type="checkbox"
            name={q.id}
            label={opt === OTHER ? "Other (please specify)" : opt}
            checked={picked.includes(opt)}
            disabled={atMax && !picked.includes(opt) && !q.exclusive?.includes(opt)}
            onChange={() => toggle(opt)}
          />
        ))}
      </div>
      {picked.includes(OTHER) && <OtherInput id={q.id} value={otherValue} onChange={onOtherChange} />}
    </div>
  );
}
