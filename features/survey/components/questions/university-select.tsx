"use client";

import { useState } from "react";
import { Combobox } from "@/components/ui";
import { cn } from "@/lib/cn";
import { OTHER, type Option } from "../../questionnaire";
import { cellInputClass, inputClass } from "./shared";

type UniversitySelectProps = {
  options: readonly Option[];
  value: string;
  onChange: (value: string) => void;
  className?: string;
  id?: string;
  "aria-label"?: string;
  "aria-describedby"?: string;
  "aria-invalid"?: true;
};

/** The managed list of universities, with "Other" always in reach. */
export function UniversitySelect({ options, className = inputClass, ...props }: UniversitySelectProps) {
  return (
    <Combobox
      placeholder="Choose a university"
      options={[...options.map(({ value, label }) => ({ value, label })), { value: OTHER, label: "Other (please specify)", pinned: true }]}
      className={className}
      {...props}
    />
  );
}

/**
 * A university in a table cell. The cell holds one text: a university from the
 * list, or the name typed after choosing "Other".
 */
export function UniversityCell({ options, value, onChange, label }: { options: readonly Option[]; value: string; onChange: (value: string) => void; label: string }) {
  const [typing, setTyping] = useState(false);
  const listed = options.some((o) => o.value === value);
  const other = value !== "" && (typing || !listed);
  return (
    <div className="flex min-w-56 flex-col gap-2">
      <UniversitySelect
        aria-label={label}
        options={options}
        value={other ? OTHER : value}
        onChange={(next) => {
          setTyping(next === OTHER);
          onChange(next);
        }}
        className={cn(cellInputClass, "font-normal")}
      />
      {other && (
        <input
          aria-label={`${label}, please specify`}
          placeholder="Please specify"
          maxLength={300}
          className={cn(cellInputClass, "font-normal")}
          value={value === OTHER ? "" : value}
          onChange={(e) => onChange(e.target.value || OTHER)}
        />
      )}
    </div>
  );
}
