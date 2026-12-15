"use client";

import { useId } from "react";
import { FieldError, Icon, iconNames, type IconName } from "@/components/ui";
import { cn } from "@/lib/cn";

/** Icons that only make sense as buttons in the app. */
const controls = new Set<IconName>([
  "arrowLeft", "arrowRight", "check", "plus", "close", "menu", "sidebar", "filter", "sort", "logout", "trash", "copy",
  "edit", "download", "external", "chevronUp", "chevronDown", "chevronLeft", "chevronRight", "dashboard", "inbox", "grid", "table", "list",
]);
const choices = iconNames.filter((name) => !controls.has(name));

const spoken = (name: string) => name.replace(/[A-Z]/g, (c) => ` ${c.toLowerCase()}`);

type IconPickerProps = { label: string; value: string; error?: string; onChange: (icon: IconName) => void };

/** The chosen icon, and the others to pick from when opened. */
export function IconPicker({ label, value, error, onChange }: IconPickerProps) {
  const name = useId();
  const current = choices.find((c) => c === value);
  return (
    <fieldset className="flex flex-col gap-1.5">
      <legend className="mb-1.5 text-sm font-semibold">{label}</legend>
      <details className="group rounded-lg border border-line-input">
        <summary className="flex cursor-pointer list-none items-center gap-3 rounded-lg px-2 py-1.5 hover:bg-surface focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-blue [&::-webkit-details-marker]:hidden">
          <span className="flex size-9 items-center justify-center rounded-md bg-yellow-soft">
            {current ? <Icon name={current} size={20} /> : <Icon name="plus" size={18} className="text-muted" />}
          </span>
          <span className="text-sm font-semibold text-blue">
            {current ? `${spoken(current)}, change` : "Choose an icon"}
          </span>
          <Icon name="chevronDown" size={18} className="ml-auto text-muted transition-transform group-open:rotate-180" />
        </summary>
        <div className="grid grid-cols-[repeat(auto-fill,minmax(2.75rem,1fr))] gap-1 border-t border-line p-2">
          {choices.map((icon) => (
            <label key={icon} title={spoken(icon)} className="cursor-pointer">
              <input
                type="radio"
                name={name}
                value={icon}
                checked={icon === value}
                onChange={() => onChange(icon)}
                className="peer sr-only"
              />
              <span className="sr-only">{spoken(icon)}</span>
              <span
                aria-hidden="true"
                className={cn(
                  "flex h-11 items-center justify-center rounded-md transition-colors peer-focus-visible:outline-3 peer-focus-visible:outline-blue",
                  icon === value ? "bg-navy text-yellow" : "hover:bg-surface",
                )}
              >
                <Icon name={icon} size={20} />
              </span>
            </label>
          ))}
        </div>
      </details>
      <FieldError message={error} />
    </fieldset>
  );
}
