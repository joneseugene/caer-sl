import { z } from "zod";
import { iconNames } from "@/components/ui/icon";
import { isSafeLink } from "@/lib/rich-text";

/**
 * What a website section's form holds. One description draws the admin form
 * and builds the rules the server checks, so the two can't disagree.
 */
type Base = { key: string; label: string; hint?: string };
export type TextField = Base & { kind: "text" | "textarea"; max: number; optional?: boolean; rows?: number };
/** A web address, an email or phone link, a page of this site ("/survey") or a part of a page ("/survey#ranking" or "#events"). */
export type LinkField = Base & { kind: "link"; optional?: boolean };
export type EmailField = Base & { kind: "email" };
export type IconField = Base & { kind: "icon" };
export type NumberField = Base & { kind: "number"; min: number; max: number };
export type ItemField = TextField | LinkField | EmailField | IconField | NumberField;
export type ListField = Base & {
  kind: "list";
  /** One entry, e.g. "pillar". */
  itemName: string;
  /** The field whose value names an entry in the form. */
  titleKey: string;
  fields: ItemField[];
  min: number;
  max: number;
  /** Entries can be reworded, but not added, removed or moved. */
  fixed?: boolean;
};
export type Field = ItemField | ListField;

export type FieldValues = Record<string, unknown>;

/** Lets people leave out https://, and keeps links that can't run scripts. */
export function normaliseLink(value: string): string {
  const v = value.trim();
  if (!v || /^([a-z][a-z0-9+.-]*:|#|\/)/i.test(v)) return v;
  return `https://${v}`;
}

function textRule(field: TextField) {
  const base = z.string().trim().max(field.max, `Keep this under ${field.max} characters.`);
  return field.optional ? base : base.min(1, "Fill this in.");
}

const linkRule = (field: LinkField) =>
  z
    .string()
    .max(500, "Keep this under 500 characters.")
    .transform(normaliseLink)
    .superRefine((v, ctx) => {
      if (!v && !field.optional) ctx.addIssue({ code: "custom", message: "Fill this in." });
      else if (v && !isSafeLink(v)) {
        ctx.addIssue({ code: "custom", message: "Enter a web address like www.example.org, or a page like /survey or /survey#ranking." });
      }
    });

function itemRule(field: ItemField) {
  switch (field.kind) {
    case "text":
    case "textarea":
      return textRule(field);
    case "link":
      return linkRule(field);
    case "email":
      return z.string().trim().min(1, "Fill this in.").pipe(z.email("Enter an email address, like name@example.com."));
    case "icon":
      return z.enum(iconNames, "Choose an icon.");
    case "number":
      // An empty box would otherwise count as 0.
      return z.preprocess(
        (v) => (typeof v === "string" && !v.trim() ? undefined : v),
        z.coerce
          .number("Enter a number.")
          .int("Use a whole number.")
          .min(field.min, `Use ${field.min} or more.`)
          .max(field.max, `Use ${field.max} or less.`),
      );
  }
}

function fieldRule(field: Field) {
  if (field.kind !== "list") return itemRule(field);
  const item = z.object(Object.fromEntries(field.fields.map((f) => [f.key, itemRule(f)])));
  const name = field.itemName;
  return z
    .array(item)
    .min(field.min, field.min === 1 ? `Add at least one ${name}.` : `Add at least ${field.min} ${name}s.`)
    .max(field.max, `Use ${field.max} ${name}s or fewer.`);
}

export function sectionRule(fields: readonly Field[]) {
  return z.object(Object.fromEntries(fields.map((f) => [f.key, fieldRule(f)])));
}

/** Where a field's error goes: "items.2.title" for a field inside a list. */
export const fieldPath = (...parts: (string | number)[]) => parts.join(".");

/** One message per field path, the first one found. */
export function pathErrors(error: z.ZodError): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const issue of error.issues) {
    const path = fieldPath(...issue.path.map((p) => (typeof p === "symbol" ? String(p) : p)));
    errors[path] ??= issue.message;
  }
  return errors;
}
