import { z } from "zod";
import { choiceValues } from "./index";
import { visibleQuestions } from "./visibility";
import {
  OTHER,
  otherKey,
  type Answers,
  type Question,
  type SurveySection,
  type TableQuestion,
  type TableRowValue,
} from "./types";

/**
 * Validates and cleans answers against the section's question definitions.
 * Runs in the browser (per part, before moving on) and on the server (all parts,
 * before saving). A question may be skipped unless it is required and shown:
 * a hidden follow-up never holds anyone up. What is answered must be well formed.
 */
export type ValidationResult = {
  ok: boolean;
  /** One message per question id. */
  errors: Record<string, string>;
  /** Answers with hidden questions, unknown keys and blank values removed. */
  data: Answers;
};

const TEXT_MAX = 300;
const LONG_TEXT_MAX = 3000;
const OTHER_MAX = 200;
const NUMBER_MAX = 1_000_000_000;

const answersInput = z.record(z.string(), z.unknown());
const emailFormat = z.email();
const urlFormat = z.url({ protocol: /^https?$/ });
const phoneFormat = /^\+?[0-9 ()-]{6,20}$/;

const isBlank = (v: unknown) => v === undefined || v === null || (typeof v === "string" && v.trim() === "");

function parseNumber(raw: string, decimal?: boolean): number | string {
  const text = raw.trim().replace(/,/g, "");
  if (!/^-?\d+(\.\d+)?$/.test(text)) return "Enter a number, using digits only.";
  const n = Number(text);
  if (!decimal && !Number.isInteger(n)) return "Enter a whole number.";
  if (Math.abs(n) > NUMBER_MAX) return "That number is too large.";
  return n;
}

export function validateAnswers(
  section: Pick<SurveySection, "parts">,
  rawAnswers: unknown,
  partIndexes: number[] = section.parts.map((_, i) => i),
): ValidationResult {
  const parsed = answersInput.safeParse(rawAnswers ?? {});
  const input = (parsed.success ? parsed.data : {}) as Answers;
  const errors: Record<string, string> = {};
  const data: Answers = {};

  // Visibility depends on answers anywhere in the section, so judge it on the full input.
  const visible = new Set(visibleQuestions(section, input));
  const questions = partIndexes.flatMap((i) => section.parts[i]?.questions ?? []);
  for (const q of questions) {
    if (!visible.has(q)) continue;
    const error = validateQuestion(q, input, data) ?? (q.required ? findGap(q, data) : undefined);
    if (error) errors[q.id] = error;
  }
  return { ok: Object.keys(errors).length === 0, errors, data };
}

/** What a required question still needs, judged on the cleaned answer. */
function findGap(q: Question, data: Answers): string | undefined {
  const answer = data[q.id];
  if (q.type === "ratingGrid") {
    const missing = q.options.find((o) => !(answer as Record<string, string> | undefined)?.[o.value]);
    return missing && `This is required. Rate “${missing.label}”.`;
  }
  if (answer !== undefined) return;
  switch (q.type) {
    case "text":
      return "This is required. Write an answer.";
    case "number":
      return "This is required. Enter a number.";
    case "multi":
      return "This is required. Choose at least one.";
    case "table":
      return "This is required. Fill in at least one row.";
    default:
      return "This is required. Choose an answer.";
  }
}

function validateQuestion(q: Question, input: Answers, out: Answers): string | undefined {
  const value = input[q.id];

  switch (q.type) {
    case "text": {
      if (isBlank(value)) return;
      if (typeof value !== "string") return "Enter text.";
      const text = value.trim();
      const max = q.multiline ? LONG_TEXT_MAX : TEXT_MAX;
      if (text.length > max) return `Keep this under ${max} characters.`;
      if (q.inputType === "email" && !emailFormat.safeParse(text).success) return "Enter a valid email address.";
      if (q.inputType === "url" && !urlFormat.safeParse(text).success) return "Enter a full link starting with https://";
      if (q.inputType === "contact" && !emailFormat.safeParse(text).success && !phoneFormat.test(text)) {
        return "Enter a phone number, like +232 76 123 456, or an email address.";
      }
      if (q.inputType === "tel" && !phoneFormat.test(text)) return "Enter a phone number, like +232 76 123 456.";
      out[q.id] = text;
      return;
    }

    case "number": {
      if (isBlank(value)) return;
      if (typeof value !== "string") return "Enter a number.";
      const n = parseNumber(value, q.decimal);
      if (typeof n === "string") return n;
      if (q.min !== undefined && n < q.min) return `Enter ${q.min} or more.`;
      if (q.max !== undefined && n > q.max) return `Enter ${q.max} or less.`;
      if (q.min === undefined && n < 0) return "Enter 0 or more.";
      if (q.atMost) {
        const other = input[q.atMost.question];
        const limit = typeof other === "string" ? parseNumber(other, true) : NaN;
        if (typeof limit === "number" && n > limit) return q.atMost.message;
      }
      out[q.id] = String(n);
      return;
    }

    case "single": {
      if (isBlank(value)) return;
      if (typeof value !== "string" || !choiceValues(q).includes(value)) return "Choose one of the options.";
      out[q.id] = value;
      if (value === OTHER) return takeOther(q.id, input, out);
      return;
    }

    case "multi": {
      if (isBlank(value) || (Array.isArray(value) && value.length === 0)) return;
      if (!Array.isArray(value)) return "Choose from the options.";
      const allowed = choiceValues(q);
      const picked = [...new Set((value as unknown[]).filter((v): v is string => typeof v === "string"))];
      if (picked.some((v) => !allowed.includes(v))) return "Choose from the options.";
      if (q.maxChoices && picked.length > q.maxChoices) return `Choose up to ${q.maxChoices}.`;
      const exclusive = q.options.find((o) => o.exclusive && picked.includes(o.value));
      if (exclusive && picked.length > 1) return `"${exclusive.label}" can't be combined with other answers.`;
      if (picked.length) out[q.id] = picked;
      if (picked.includes(OTHER)) return takeOther(q.id, input, out);
      return;
    }

    case "rating": {
      if (isBlank(value)) return;
      if (typeof value !== "string" || !/^[1-5]$/.test(value)) return "Choose a rating from 1 to 5.";
      out[q.id] = value;
      return;
    }

    case "ratingGrid": {
      if (isBlank(value)) return;
      if (typeof value !== "object" || Array.isArray(value)) return "Choose a rating for each item.";
      const grid: Record<string, string> = {};
      for (const item of q.options) {
        const v = (value as Record<string, unknown>)[item.value];
        if (isBlank(v)) continue;
        if (typeof v !== "string" || !/^[1-5]$/.test(v)) return `Choose a rating from 1 to 5 for "${item.label}".`;
        grid[item.value] = v;
      }
      if (Object.keys(grid).length) out[q.id] = grid;
      return;
    }

    case "table":
      return validateTable(q, value, out);
  }
}

function takeOther(id: string, input: Answers, out: Answers): string | undefined {
  const text = input[otherKey(id)];
  if (typeof text !== "string" || !text.trim()) return 'Please specify your "Other" answer.';
  if (text.trim().length > OTHER_MAX) return `Keep "Other" under ${OTHER_MAX} characters.`;
  out[otherKey(id)] = text.trim();
}

function validateTable(q: TableQuestion, value: unknown, out: Answers): string | undefined {
  if (isBlank(value)) return;
  const fixed = !q.openRows;
  if (fixed ? typeof value !== "object" || Array.isArray(value) : !Array.isArray(value)) {
    return "Fill in the table.";
  }

  const entries: { key: string; name: string; row: unknown }[] = fixed
    ? q.options.map((o) => ({ key: o.value, name: o.label, row: (value as Record<string, unknown>)[o.value] }))
    : (value as unknown[]).map((row, i) => ({ key: String(i), name: `Row ${i + 1}`, row }));

  if (!fixed && entries.length > (q.maxRows ?? 20)) return `Add at most ${q.maxRows ?? 20} rows.`;

  const cleanRows: [string, TableRowValue][] = [];
  for (const { key, name: rowName, row } of entries) {
    if (!row || typeof row !== "object") continue;
    const clean: TableRowValue = {};
    for (const col of q.columns) {
      if (col.sumOf) continue;
      const cell = (row as Record<string, unknown>)[col.id];
      if (isBlank(cell)) continue;
      if (typeof cell !== "string") return `${rowName}: check "${col.label}".`;
      if (col.type === "university" && cell.trim() === OTHER) return `${rowName}: write the name of the university.`;
      if (col.type === "text" || col.type === "university") {
        if (cell.trim().length > TEXT_MAX) return `${rowName}: "${col.label}" is too long.`;
        clean[col.id] = cell.trim();
      } else if (col.type === "rating") {
        if (!/^[1-5]$/.test(cell.trim())) return `${rowName}: "${col.label}" must be 1 to 5.`;
        clean[col.id] = cell.trim();
      } else {
        const n = parseNumber(cell, col.decimal);
        if (typeof n === "string") return `${rowName}, "${col.label}": ${n}`;
        if (n < 0) return `${rowName}, "${col.label}": enter 0 or more.`;
        clean[col.id] = String(n);
      }
    }
    if (Object.keys(clean).length === 0) continue;
    const label = fixed ? rowName : clean.row;
    if (!fixed && !label) return `${rowName}: give the ${q.rowHeader.toLowerCase()} name.`;

    for (const col of q.columns) {
      if (col.sumOf) {
        const parts = col.sumOf.map((id) => Number(clean[id] ?? NaN)).filter((n) => !Number.isNaN(n));
        if (parts.length) clean[col.id] = String(parts.reduce((a, b) => a + b, 0));
      }
      if (col.atMostColumn && clean[col.id] && clean[col.atMostColumn]) {
        if (Number(clean[col.id]) > Number(clean[col.atMostColumn])) {
          const limit = q.columns.find((c) => c.id === col.atMostColumn)?.label ?? col.atMostColumn;
          return `${label}: "${col.label}" can't be more than "${limit}".`;
        }
      }
    }
    cleanRows.push([key, clean]);
  }

  if (cleanRows.length === 0) return;

  if (q.columnSumsTo) {
    const { column, value: target } = q.columnSumsTo;
    const sum = cleanRows.reduce((a, [, r]) => a + Number(r[column] ?? 0), 0);
    if (Math.abs(sum - target) > 0.01) return `These should add up to ${target}. They add up to ${sum}.`;
  }

  out[q.id] = fixed ? Object.fromEntries(cleanRows) : cleanRows.map(([, r]) => r);
}
