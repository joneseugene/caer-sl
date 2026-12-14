import { allQuestions, optionLabel } from "./index";
import { OTHER, otherKey, type Question, type SurveySection, type TableRowValue } from "./types";

type Answers = Record<string, unknown>;

/** A readable answer for one question, for the admin view. */
export function formatAnswer(q: Question, answers: Answers): string | null {
  const v = answers[q.id];
  if (v === undefined || v === null || v === "") return null;
  const other = answers[otherKey(q.id)];
  const label = (s: string) => (s === OTHER && typeof other === "string" ? `Other: ${other}` : optionLabel(q, s));
  switch (q.type) {
    case "text":
      return String(v);
    case "number":
      return q.unit ? `${v} ${q.unit}` : String(v);
    case "single":
      return label(String(v));
    case "multi":
      return Array.isArray(v) ? v.map((x) => label(String(x))).join("; ") : null;
    case "rating":
      return `${v} of 5`;
    default:
      return null; // grids and tables are shown as tables
  }
}

/** Flattens answers into spreadsheet columns, one row per submission. */
export function toCsvColumns(section: SurveySection): { key: string; header: string; read: (a: Answers) => string }[] {
  const cols: { key: string; header: string; read: (a: Answers) => string }[] = [];
  for (const question of allQuestions(section)) {
    const id = question.id;
    if (question.type === "ratingGrid") {
      for (const item of question.options) {
        cols.push({ key: `${id}:${item.value}`, header: `${id} ${item.label}`, read: (a) => String((a[id] as Record<string, string> | undefined)?.[item.value] ?? "") });
      }
    } else if (question.type === "table" && !question.openRows) {
      for (const row of question.options) {
        for (const col of question.columns) {
          cols.push({
            key: `${id}:${row.value}:${col.id}`,
            header: `${id} ${row.label} - ${col.label}`,
            read: (a) => String((a[id] as Record<string, TableRowValue> | undefined)?.[row.value]?.[col.id] ?? ""),
          });
        }
      }
    } else if (question.type === "table") {
      cols.push({ key: id, header: `${id} (rows as JSON)`, read: (a) => (a[id] ? JSON.stringify(a[id]) : "") });
    } else if (question.type === "multi") {
      cols.push({ key: id, header: id, read: (a) => (Array.isArray(a[id]) ? (a[id] as string[]).map((v) => optionLabel(question, v)).join("; ") : "") });
    } else {
      cols.push({ key: id, header: id, read: (a) => optionLabel(question, String(a[id] ?? "")) });
    }
    if ((question.type === "single" || question.type === "multi") && question.other) {
      cols.push({ key: otherKey(id), header: `${id} other`, read: (a) => String(a[otherKey(id)] ?? "") });
    }
  }
  return cols;
}

export function csvEscape(value: string): string {
  // Neutralise spreadsheet formulas, then quote.
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return `"${safe.replace(/"/g, '""')}"`;
}
