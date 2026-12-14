"use client";

import { cn } from "@/lib/cn";
import { OTHER, type MultiChoiceQuestion, type Option, type SingleChoiceQuestion } from "../../questionnaire";
import { OptionPill, inputClass } from "./shared";
import { UniversitySelect } from "./university-select";

type Props<Q> = {
  question: Q;
  value: unknown;
  otherValue: unknown;
  onChange: (v: string | string[]) => void;
  onOtherChange: (v: string) => void;
};

/** The options to draw, with "Other" last when the question allows it. */
function withOther(q: SingleChoiceQuestion | MultiChoiceQuestion): readonly Option[] {
  return q.other ? [...q.options, { value: OTHER, label: "Other (please specify)", active: true }] : q.options;
}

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

export function SingleChoice({ question: q, value, otherValue, onChange, onOtherChange, invalid }: Props<SingleChoiceQuestion> & { invalid?: boolean }) {
  return (
    <div className="flex flex-col gap-2">
      {q.list ? (
        <UniversitySelect
          id={q.id}
          options={q.options}
          value={typeof value === "string" ? value : ""}
          onChange={onChange}
          aria-invalid={invalid || undefined}
          aria-describedby={invalid ? `${q.id}-error` : undefined}
          className={cn(inputClass, "max-w-xl")}
        />
      ) : (
        <div className={cn("flex gap-2", q.inline ? "flex-wrap" : "flex-col sm:grid sm:grid-cols-2")}>
          {withOther(q).map((opt) => (
            <OptionPill
              key={opt.value}
              type="radio"
              name={q.id}
              label={opt.label}
              checked={value === opt.value}
              onChange={() => onChange(opt.value)}
            />
          ))}
        </div>
      )}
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
  const picked = Array.isArray(value) ? (value as string[]) : [];
  const isExclusive = (v: string) => q.options.some((o) => o.value === v && o.exclusive);

  function toggle(opt: string) {
    if (picked.includes(opt)) return onChange(picked.filter((p) => p !== opt));
    // Picking an exclusive option clears the rest, and vice versa.
    if (isExclusive(opt)) return onChange([opt]);
    onChange([...picked.filter((p) => !isExclusive(p)), opt]);
  }

  const atMax = !!q.maxChoices && picked.length >= q.maxChoices;
  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-col gap-2 sm:grid sm:grid-cols-2">
        {withOther(q).map((opt) => (
          <OptionPill
            key={opt.value}
            type="checkbox"
            name={q.id}
            label={opt.label}
            checked={picked.includes(opt.value)}
            disabled={atMax && !picked.includes(opt.value) && !opt.exclusive}
            onChange={() => toggle(opt.value)}
          />
        ))}
      </div>
      {picked.includes(OTHER) && <OtherInput id={q.id} value={otherValue} onChange={onOtherChange} />}
    </div>
  );
}
