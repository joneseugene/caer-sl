import { allQuestions, cellLabel, optionLabel, originalKey } from "./index";
import { OTHER, otherKey, type Question, type SurveySection, type TableQuestion, type TableRowValue } from "./types";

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
    // The same question has the same heading in every round of a survey.
    const name = originalKey(id);
    if (question.type === "ratingGrid") {
      for (const item of question.options) {
        cols.push({ key: `${id}:${item.value}`, header: `${name} ${item.label}`, read: (a) => String((a[id] as Record<string, string> | undefined)?.[item.value] ?? "") });
      }
    } else if (question.type === "table" && !question.openRows) {
      for (const row of question.options) {
        for (const col of question.columns) {
          cols.push({
            key: `${id}:${row.value}:${col.id}`,
            header: `${name} ${row.label} - ${col.label}`,
            read: (a) => cellLabel(col, String((a[id] as Record<string, TableRowValue> | undefined)?.[row.value]?.[col.id] ?? "")),
          });
        }
      }
    } else if (question.type === "table") {
      cols.push({ key: id, header: `${name} (rows as JSON)`, read: (a) => (a[id] ? JSON.stringify(labelRows(question, a[id])) : "") });
    } else if (question.type === "multi") {
      cols.push({ key: id, header: name, read: (a) => (Array.isArray(a[id]) ? (a[id] as string[]).map((v) => optionLabel(question, v)).join("; ") : "") });
    } else {
      cols.push({ key: id, header: name, read: (a) => optionLabel(question, String(a[id] ?? "")) });
    }
    if ((question.type === "single" || question.type === "multi") && question.other) {
      cols.push({ key: otherKey(id), header: `${name} other`, read: (a) => String(a[otherKey(id)] ?? "") });
    }
  }
  return cols;
}

/** Rows that people added, with the current names of universities. */
const labelRows = (question: TableQuestion, rows: unknown) =>
  Array.isArray(rows)
    ? (rows as TableRowValue[]).map((row) =>
        Object.fromEntries(Object.entries(row).map(([id, cell]) => [id, cellLabel(question.columns.find((c) => c.id === id), cell)])),
      )
    : rows;

export function csvEscape(value: string): string {
  // Neutralise spreadsheet formulas, then quote.
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return `"${safe.replace(/"/g, '""')}"`;
}
