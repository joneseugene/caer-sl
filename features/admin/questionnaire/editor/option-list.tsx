"use client";

import { useRef } from "react";
import { Button, FieldError, Icon } from "@/components/ui";
import { cn } from "@/lib/cn";
import { blankOption, type DraftErrors, type OptionDraft } from "../draft";
import { ListRowButtons, RemovedList, swap } from "./list-tools";

type OptionListProps = {
  options: OptionDraft[];
  words: { one: string; many: string };
  errors: Partial<DraftErrors>;
  /** Offers "can't be combined", for multiple choice. */
  canBeExclusive: boolean;
  answered: boolean;
  /** The questions each option opens, by the option's saved value. */
  opens: Record<string, string[]>;
  onChange: (options: OptionDraft[]) => void;
};

/** Options, rating grid items or table rows: add, reword, reorder and remove. */
export function OptionList({ options, words, errors, canBeExclusive, answered, opens, onChange }: OptionListProps) {
  const list = useRef<HTMLUListElement>(null);
  const shown = options.map((option, index) => ({ option, index })).filter(({ option }) => option.active);
  const update = (index: number, patch: Partial<OptionDraft>) => onChange(options.map((o, i) => (i === index ? { ...o, ...patch } : o)));

  function addAfter(position: number) {
    const index = shown[position]?.index ?? options.length - 1;
    onChange([...options.slice(0, index + 1), blankOption(), ...options.slice(index + 1)]);
    requestAnimationFrame(() => list.current?.querySelectorAll<HTMLInputElement>("input[type=text]")[position + 1]?.focus());
  }

  /** A pasted list becomes one entry per line. */
  function paste(event: React.ClipboardEvent, index: number) {
    const lines = event.clipboardData.getData("text").split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    if (lines.length < 2) return;
    event.preventDefault();
    const current = options[index];
    const added = lines.map((label) => ({ ...blankOption(), label }));
    const first = current.label ? [current] : [{ ...current, label: added.shift()!.label }];
    onChange([...options.slice(0, index), ...first, ...added, ...options.slice(index + 1)]);
  }

  function remove(index: number) {
    // Once people have answered, a removed option is kept so their answers stay readable.
    if (answered && options[index].value) update(index, { active: false });
    else onChange(options.filter((_, i) => i !== index));
  }

  return (
    <div className="flex flex-col gap-3" data-error={errors.options ? "" : undefined}>
      <ul ref={list} className="flex flex-col gap-2">
        {shown.map(({ option, index }, position) => {
          const error = errors[`options.${index}`];
          const name = option.label || `${words.one} ${position + 1}`;
          return (
            <li key={index}>
              <div className="flex items-center gap-1">
                <input
                  type="text"
                  aria-label={`Wording of ${words.one} ${position + 1}`}
                  aria-invalid={error ? true : undefined}
                  value={option.label}
                  maxLength={300}
                  placeholder={`New ${words.one}`}
                  onChange={(e) => update(index, { label: e.target.value })}
                  onPaste={(e) => paste(e, index)}
                  onKeyDown={(e) => {
                    if (e.key !== "Enter") return;
                    e.preventDefault();
                    addAfter(position);
                  }}
                  className={cn("h-10 min-w-0 flex-1 rounded-md border bg-white px-3 text-[15px]", error ? "border-danger" : "border-line-input")}
                />
                <ListRowButtons
                  name={name}
                  isFirst={position === 0}
                  isLast={position === shown.length - 1}
                  onMove={(step) => onChange(swap(options, index, shown[position + step].index))}
                  onRemove={() => remove(index)}
                />
              </div>
              <div className="flex flex-wrap items-center gap-x-4 text-[13px] text-muted">
                {canBeExclusive && option.label && (
                  <label className="flex min-h-8 cursor-pointer items-center gap-2">
                    <input
                      type="checkbox"
                      checked={option.exclusive}
                      onChange={(e) => update(index, { exclusive: e.target.checked })}
                      className="size-4 accent-blue"
                    />
                    Can&apos;t be combined with others
                  </label>
                )}
                {opens[option.value] && <span className="py-1">Opens {opens[option.value].join(", ")}</span>}
              </div>
              <FieldError message={error} />
            </li>
          );
        })}
      </ul>
      <FieldError message={errors.options} />
      <div className="flex flex-wrap items-center gap-3">
        <Button variant="outline" size="sm" onClick={() => addAfter(shown.length - 1)}>
          <Icon name="plus" size={18} /> Add {words.one}
        </Button>
        <span className="text-[13px] text-muted">You can paste a whole list, one per line.</span>
      </div>
      {answered && (
        <p className="text-[13px] text-muted">
          New wording also shows on past answers. If the meaning changes, remove the {words.one} and add a new one.
        </p>
      )}
      <RemovedList
        items={options.filter((o) => !o.active).map((o) => ({ key: o.value, label: o.label }))}
        onRestore={(value) => onChange(options.map((o) => (o.value === value ? { ...o, active: true } : o)))}
      />
    </div>
  );
}
