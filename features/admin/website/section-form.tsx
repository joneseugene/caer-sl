"use client";

import { useEffect, useState, useTransition } from "react";
import { Alert, Button, Card, ConfirmDialog, FieldError, Icon, TextArea, TextInput, useToast } from "@/components/ui";
import type { SectionKey, SiteContent } from "@/features/site-content/defaults";
import { fieldPath, type FieldValues, type ItemField, type ListField } from "@/features/site-content/fields";
import { sectionDefs } from "@/features/site-content/sections";
import { ListRowButtons, swap } from "../questionnaire/editor/list-tools";
import { useChange } from "../shared/use-change";
import { resetWebsiteSectionAction, saveWebsiteSectionAction } from "./actions";
import { IconPicker } from "./icon-picker";

type Errors = Partial<Record<string, string>>;

type SectionFormProps<K extends SectionKey> = { sectionKey: K; initial: SiteContent[K]; /** Saved before, so it can go back to the starting text. */ edited: boolean };

/** Edits one part of the website. Its fields come from features/site-content/sections. */
export function SectionForm<K extends SectionKey>({ sectionKey, initial, edited }: SectionFormProps<K>) {
  const def = sectionDefs[sectionKey];
  const toast = useToast();
  const [values, setValues] = useState<FieldValues>(initial as FieldValues);
  const [dirty, setDirty] = useState(false);
  const [problem, setProblem] = useState<{ message?: string; errors: Errors }>({ errors: {} });
  const [pending, startTransition] = useTransition();
  const [resetting, setResetting] = useState(false);
  const reset = useChange();

  // Don't lose typing by leaving the page.
  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  function change(key: string, value: unknown) {
    setValues((v) => ({ ...v, [key]: value }));
    setDirty(true);
  }

  function save() {
    startTransition(async () => {
      const result = await saveWebsiteSectionAction(sectionKey, values);
      if (!result.ok) {
        setProblem({ message: result.message, errors: result.errors ?? {} });
        return;
      }
      setDirty(false);
      toast("Saved. The website shows it now.");
    });
  }

  return (
    <div className="flex max-w-3xl flex-col gap-4">
      {problem.message && <Alert tone="error">{problem.message}</Alert>}
      <Card className="flex flex-col gap-6">
        {def.fields.map((field) =>
          field.kind === "list" ? (
            <ListInput
              key={field.key}
              field={field}
              items={(values[field.key] as FieldValues[]) ?? []}
              errors={problem.errors}
              onChange={(items) => change(field.key, items)}
            />
          ) : (
            <ItemInput
              key={field.key}
              field={field}
              value={values[field.key]}
              error={problem.errors[field.key]}
              onChange={(value) => change(field.key, value)}
            />
          ),
        )}
      </Card>

      <div className="sticky bottom-0 z-[5] -mx-1 flex flex-wrap items-center justify-end gap-2 border-t border-line bg-white/95 px-1 py-3 backdrop-blur">
        <p role="status" className="mr-auto text-sm text-muted">
          {dirty ? "You have unsaved changes." : edited ? "Saved." : "This is the starting text."}
        </p>
        {edited && (
          <Button variant="outline" size="sm" onClick={() => setResetting(true)}>
            Go back to starting text
          </Button>
        )}
        <Button size="sm" disabled={pending || !dirty} onClick={save}>
          {pending ? "Saving…" : "Save and publish"}
        </Button>
      </div>

      <ConfirmDialog
        open={resetting}
        danger
        title="Go back to the starting text?"
        confirmLabel="Use starting text"
        pending={reset.pending}
        error={reset.error}
        onClose={() => setResetting(false)}
        onConfirm={() => reset.run(() => resetWebsiteSectionAction(sectionKey), "The starting text is back", () => setResetting(false))}
      >
        <p className="text-left">The website shows the text it started with again. Your wording is deleted.</p>
      </ConfirmDialog>
    </div>
  );
}

type ItemInputProps = { field: ItemField; value: unknown; error?: string; onChange: (value: unknown) => void };

function ItemInput({ field, value, error, onChange }: ItemInputProps) {
  const common = {
    label: field.label,
    hint: field.hint,
    error,
    required: "optional" in field ? !field.optional : field.kind !== "number" || undefined,
    value: value == null ? "" : String(value),
    onChange: (e: { target: { value: string } }) => onChange(e.target.value),
  };
  switch (field.kind) {
    case "icon":
      return <IconPicker label={field.label} value={String(value ?? "")} error={error} onChange={onChange} />;
    case "textarea":
      return <TextArea rows={field.rows ?? 3} maxLength={field.max} {...common} />;
    case "text":
      return <TextInput maxLength={field.max} autoComplete="off" {...common} />;
    case "email":
      return <TextInput type="email" autoComplete="off" {...common} />;
    case "link":
      return (
        <TextInput
          autoComplete="off"
          placeholder="e.g. /survey, #ranking or www.example.org"
          {...common}
          hint={field.hint ?? "A page of this site (/survey), a part of the home page (#ranking), or a web address."}
        />
      );
    case "number":
      return <TextInput inputMode="numeric" className="max-w-40" {...common} required />;
  }
}

type ListInputProps = { field: ListField; items: FieldValues[]; errors: Errors; onChange: (items: FieldValues[]) => void };

function ListInput({ field, items, errors, onChange }: ListInputProps) {
  const blank = () => Object.fromEntries(field.fields.map((f) => [f.key, f.kind === "icon" ? "award" : ""]));
  const setItem = (i: number, key: string, value: unknown) => onChange(items.map((item, j) => (j === i ? { ...item, [key]: value } : item)));
  const name = field.itemName;
  const Name = name[0].toUpperCase() + name.slice(1);

  return (
    <fieldset className="flex flex-col gap-3 border-t border-line pt-6 first:border-t-0 first:pt-0">
      <legend className="contents">
        <span className="text-base font-semibold">{field.label}</span>
      </legend>
      {field.hint && <p className="-mt-2 text-sm text-muted">{field.hint}</p>}
      <FieldError message={errors[field.key]} />
      <ol className="flex flex-col gap-3">
        {items.map((item, i) => {
          const title = String(item[field.titleKey] ?? "").trim();
          return (
            <li key={i} className="rounded-lg border border-line bg-surface/50">
              <div className="flex items-center gap-2 border-b border-line py-1.5 pl-4 pr-1.5">
                <p className="min-w-0 flex-1 truncate text-sm font-semibold">
                  {Name} {i + 1}
                  {title && <span className="font-normal text-muted">: {title}</span>}
                </p>
                {!field.fixed && (
                  <ListRowButtons
                    name={`${name} ${i + 1}`}
                    isFirst={i === 0}
                    isLast={i === items.length - 1}
                    onMove={(step) => onChange(swap(items, i, i + step))}
                    onRemove={() => onChange(items.filter((_, j) => j !== i))}
                  />
                )}
              </div>
              <div className="grid gap-4 p-4">
                {field.fields.map((f) => (
                  <ItemInput
                    key={f.key}
                    field={f}
                    value={item[f.key]}
                    error={errors[fieldPath(field.key, i, f.key)]}
                    onChange={(value) => setItem(i, f.key, value)}
                  />
                ))}
              </div>
            </li>
          );
        })}
      </ol>
      {!field.fixed && items.length < field.max && (
        <Button variant="outline" size="sm" className="self-start" onClick={() => onChange([...items, blank()])}>
          <Icon name="plus" size={18} /> Add {name}
        </Button>
      )}
    </fieldset>
  );
}
