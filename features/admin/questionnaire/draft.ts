import { z } from "zod";
import {
  conditionTests,
  OTHER,
  questionRoles,
  questionTypes,
  withoutRetired,
  type Option,
  type Question,
  type QuestionType,
  type TableColumn,
} from "@/features/survey/questionnaire";
import { withUniversities } from "@/features/survey/questionnaire/assemble";
import { needsNumber } from "@/features/survey/questionnaire/conditions";

/**
 * A question as the editor holds it: every setting of every type, with numbers
 * as typed. The browser and the server check it with the same schema, and both
 * the live preview and the saved question are built from it.
 */

const text = (max: number) => z.string().trim().max(max, `Keep this under ${max} characters.`);

const optionDraft = z.object({
  /** Empty until the option is saved for the first time. */
  value: z.string().max(300),
  label: text(300),
  exclusive: z.boolean(),
  active: z.boolean(),
});

const columnDraft = z.object({
  id: z.string().regex(/^[A-Za-z][A-Za-z0-9_]{0,40}$/),
  label: text(200),
  type: z.enum(["number", "text", "rating", "university"]),
  decimal: z.boolean(),
  sumOf: z.array(z.string()).max(30),
  atMostColumn: z.string(),
  retired: z.boolean(),
});

const settingsDraft = z.object({
  multiline: z.boolean(),
  inputType: z.enum(["text", "tel", "email", "url", "contact"]),
  prefillEmail: z.boolean(),
  placeholder: text(100),
  min: text(20),
  max: text(20),
  decimal: z.boolean(),
  unit: text(20),
  atMostQuestion: z.string(),
  atMostMessage: text(200),
  inline: z.boolean(),
  /** Takes the options from the managed list of universities. */
  universities: z.boolean(),
  other: z.boolean(),
  maxChoices: text(5),
  low: text(60),
  high: text(60),
  scale: z.array(text(60)).length(5),
  rowHeader: text(100),
  openRows: z.boolean(),
  /** Each row people add is a university. */
  universityRows: z.boolean(),
  maxRows: text(5),
  totalRow: z.boolean(),
  sumColumn: z.string(),
  sumValue: text(20),
});

const shape = z.object({
  partId: z.uuid("Choose a part."),
  /** The question this one follows in its part, or "" for the start. */
  after: z.string(),
  number: text(12).min(1, "Give it a number, like A6."),
  type: z.enum(questionTypes),
  label: text(500).min(1, "Write the question."),
  help: text(500),
  role: z.enum(["", ...questionRoles]),
  active: z.boolean(),
  required: z.boolean(),
  showIfQuestion: z.string(),
  showIfTest: z.enum(conditionTests),
  /** The answers to wait for, or the number to compare with. */
  showIfValues: z.array(z.string()).max(200),
  unlessAnswered: z.string(),
  options: z.array(optionDraft).max(200, "Use 200 options or fewer."),
  columns: z.array(columnDraft).max(30, "Use 30 columns or fewer."),
  settings: settingsDraft,
});

export type QuestionDraft = z.infer<typeof shape>;
export type OptionDraft = z.infer<typeof optionDraft>;
export type ColumnDraft = z.infer<typeof columnDraft>;
export type SettingsDraft = z.infer<typeof settingsDraft>;

const isNumber = (s: string) => /^-?\d+(\.\d+)?$/.test(s.trim());
const toNumber = (s: string) => (isNumber(s) ? Number(s) : undefined);
const isWhole = (s: string, min: number, max: number) => /^\d+$/.test(s) && Number(s) >= min && Number(s) <= max;

/** What the list of options is called for each type. */
export const optionWords: Partial<Record<QuestionType, { one: string; many: string }>> = {
  single: { one: "option", many: "options" },
  multi: { one: "option", many: "options" },
  ratingGrid: { one: "item", many: "items" },
  table: { one: "row", many: "rows" },
};

export const usesOptions = (d: Pick<QuestionDraft, "type" | "settings">) =>
  d.type in optionWords && !(d.type === "table" && d.settings.openRows) && !(d.type === "single" && d.settings.universities);

export const questionDraftSchema = shape.superRefine((d, ctx) => {
  const fail = (path: (string | number)[], message: string) => ctx.addIssue({ code: "custom", path, message });
  const s = d.settings;

  if (d.showIfQuestion) {
    if (needsNumber(d.showIfTest) && !isNumber(d.showIfValues[0] ?? "")) fail(["showIf"], "Enter a number.");
    if (d.showIfTest === "oneOf" && d.showIfValues.length === 0) fail(["showIf"], "Choose at least one answer that shows this question.");
  }
  if (d.role === "region" && d.type !== "single") fail(["role"], "The region question has to be a single choice.");
  if (d.role === "region" && d.type === "single" && s.universities) fail(["role"], "The region question needs its own options.");
  if (d.role === "name" && d.type !== "text" && !(d.type === "single" && s.universities)) {
    fail(["role"], "The name question has to be a text question or use the list of universities.");
  }

  if (usesOptions(d)) {
    const words = optionWords[d.type]!;
    const seen = new Set<string>();
    d.options.forEach((o, i) => {
      if (!o.active) return;
      const label = o.label.toLowerCase();
      if (!label) fail(["options", i], `Write the ${words.one}, or remove it.`);
      else if (seen.has(label)) fail(["options", i], `This ${words.one} is already in the list.`);
      else if (label === OTHER.toLowerCase() && d.type !== "ratingGrid" && d.type !== "table") {
        fail(["options", i], "Use the “Other, please specify” setting instead.");
      }
      seen.add(label);
    });
    const isChoice = d.type === "single" || d.type === "multi";
    const count = d.options.filter((o) => o.active).length + (isChoice && s.other ? 1 : 0);
    if (count < (isChoice ? 2 : 1)) fail(["options"], isChoice ? "Add at least two options." : `Add at least one ${words.one}.`);
  }

  if (d.type === "number") {
    for (const key of ["min", "max"] as const) {
      if (s[key] && !isNumber(s[key])) fail(["settings", key], "Enter a number.");
    }
    if (isNumber(s.min) && isNumber(s.max) && Number(s.min) > Number(s.max)) {
      fail(["settings", "max"], "This has to be at least the lowest number.");
    }
    if (s.atMostQuestion && !s.atMostMessage) fail(["settings", "atMostMessage"], "Write the message people see.");
  }
  if (d.type === "multi" && s.maxChoices && !isWhole(s.maxChoices, 1, 200)) {
    fail(["settings", "maxChoices"], "Enter a whole number from 1, or leave it blank.");
  }
  if (d.type === "rating") {
    if (!s.low) fail(["settings", "low"], "Say what 1 means.");
    if (!s.high) fail(["settings", "high"], "Say what 5 means.");
  }
  if (d.type === "ratingGrid" && s.scale.some((label) => !label)) fail(["settings", "scale"], "Say what each score means.");

  if (d.type === "table") checkTable(d, fail);
});

function checkTable(d: QuestionDraft, fail: (path: (string | number)[], message: string) => void) {
  const s = d.settings;
  if (!s.rowHeader) fail(["settings", "rowHeader"], "Give the first column a heading.");
  if (s.openRows && s.maxRows && !isWhole(s.maxRows, 1, 100)) fail(["settings", "maxRows"], "Enter a whole number from 1 to 100.");
  const active = d.columns.filter((c) => !c.retired);
  if (active.length === 0) fail(["columns"], "Add at least one column.");
  if (new Set(d.columns.map((c) => c.id)).size !== d.columns.length) fail(["columns"], "Two columns are the same.");
  const figures = new Map(active.filter((c) => c.type === "number").map((c) => [c.id, c]));
  d.columns.forEach((c, i) => {
    if (c.retired) return;
    if (!c.label) fail(["columns", i], "Write the column heading, or remove it.");
    if (c.type !== "number") return;
    if (c.sumOf.some((id) => id === c.id || !figures.has(id) || figures.get(id)!.sumOf.length > 0)) {
      fail(["columns", i], "A total can only add up number columns that people fill in.");
    }
    if (c.atMostColumn && (c.atMostColumn === c.id || !figures.has(c.atMostColumn))) {
      fail(["columns", i], "The limit has to be another number column.");
    }
  });
  if (s.sumColumn) {
    if (!figures.has(s.sumColumn)) fail(["settings", "sumColumn"], "Choose a number column.");
    if (!isNumber(s.sumValue)) fail(["settings", "sumValue"], "Enter the total it has to reach.");
  }
}

/** One message per field, keyed by its path, e.g. "settings.min" or "options.2". */
export type DraftErrors = Record<string, string>;

export function checkDraft(input: unknown): { draft: QuestionDraft; errors: null } | { draft: null; errors: DraftErrors } {
  const parsed = questionDraftSchema.safeParse(input);
  if (parsed.success) return { draft: parsed.data, errors: null };
  const errors: DraftErrors = {};
  for (const issue of parsed.error.issues) {
    // An option's or column's error belongs to its row.
    const [field, index] = issue.path;
    const path = field === "options" || field === "columns" ? [field, index].filter((p) => p !== undefined) : issue.path;
    errors[path.join(".")] ??= issue.message;
  }
  return { draft: null, errors };
}

/* ---------- Draft to question ---------- */

/** Leaves out settings that are off or blank. */
function compact<T extends Record<string, unknown>>(settings: T) {
  return Object.fromEntries(
    Object.entries(settings).filter(([, v]) => v !== undefined && v !== "" && v !== false && !(Array.isArray(v) && !v.length)),
  );
}

function toColumn(c: ColumnDraft): TableColumn {
  const isFigure = c.type === "number";
  return {
    id: c.id,
    label: c.label,
    type: c.type,
    ...compact({
      decimal: isFigure && c.decimal,
      sumOf: isFigure ? c.sumOf : [],
      atMostColumn: isFigure ? c.atMostColumn : "",
      retired: c.retired,
    }),
  };
}

/** Only plain text that can hold an email address can start with one. */
export const canPrefillEmail = (s: SettingsDraft) => !s.multiline && ["text", "email", "contact"].includes(s.inputType);

/** The settings to save: those of the question's type, and no others. */
export const buildConfig = (d: QuestionDraft): Record<string, unknown> => ({
  ...typeConfig(d),
  ...compact({ unlessAnswered: d.unlessAnswered }),
});

/** The condition to save, without values its test doesn't use. */
export function buildCondition(d: QuestionDraft) {
  if (!d.showIfQuestion) return { showIfQuestion: null, showIfTest: null, showIfValues: null };
  const values = d.showIfTest === "oneOf" ? d.showIfValues : needsNumber(d.showIfTest) ? [d.showIfValues[0].trim()] : [];
  return { showIfQuestion: d.showIfQuestion, showIfTest: d.showIfTest === "oneOf" ? null : d.showIfTest, showIfValues: values };
}

/** Whether the condition is finished enough to put in words. */
export const checkCondition = (d: QuestionDraft) =>
  needsNumber(d.showIfTest) ? isNumber(d.showIfValues[0] ?? "") : d.showIfTest !== "oneOf" || d.showIfValues.length > 0;

function typeConfig({ type, settings: s, columns }: QuestionDraft): Record<string, unknown> {
  switch (type) {
    case "text":
      return compact({
        multiline: s.multiline,
        inputType: !s.multiline && s.inputType !== "text" && s.inputType,
        placeholder: !s.multiline && s.placeholder,
        prefill: s.prefillEmail && canPrefillEmail(s) && "email",
      });
    case "number":
      return compact({
        min: toNumber(s.min),
        max: toNumber(s.max),
        decimal: s.decimal,
        unit: s.unit,
        atMost: s.atMostQuestion ? { question: s.atMostQuestion, message: s.atMostMessage } : undefined,
      });
    case "single":
      // The list can't hold every university, so people can always type another.
      return s.universities ? { list: "universities", other: true } : compact({ other: s.other, inline: s.inline });
    case "multi":
      return compact({ other: s.other, maxChoices: toNumber(s.maxChoices) });
    case "rating":
      return { low: s.low, high: s.high };
    case "ratingGrid":
      return { scale: s.scale };
    case "table":
      return {
        rowHeader: s.rowHeader,
        // Rows people add need a first column to name them in.
        columns: [...(s.openRows ? [{ id: "row", label: s.rowHeader, type: s.universityRows ? "university" : "text" }] : []), ...columns.map(toColumn)],
        ...compact({
          openRows: s.openRows,
          maxRows: s.openRows ? toNumber(s.maxRows) : undefined,
          totalRow: s.totalRow,
          columnSumsTo: s.sumColumn ? { column: s.sumColumn, value: toNumber(s.sumValue) ?? 0 } : undefined,
        }),
      };
  }
}

/** The question as respondents would see it, for the live preview. Works on unfinished drafts. */
export function draftToQuestion(id: string, d: QuestionDraft, universities: readonly Option[]): Question {
  const question = {
    ...buildConfig(d),
    id,
    number: d.number || "–",
    type: d.type,
    label: d.label || "Your question",
    help: d.help || undefined,
    required: d.required,
    active: true,
    options: usesOptions(d)
      ? d.options
          .map((o, i) => ({ ...o, value: o.value || `new-${i}`, label: o.label || "…" }))
          .filter((o) => o.active)
      : [],
  } as Question;
  return withoutRetired(withUniversities(question, universities));
}

/* ---------- Question to draft ---------- */

const blankSettings: SettingsDraft = {
  multiline: false, inputType: "text", placeholder: "", prefillEmail: false,
  min: "", max: "", decimal: false, unit: "", atMostQuestion: "", atMostMessage: "",
  inline: false, universities: false, other: false, maxChoices: "",
  low: "Very poor", high: "Very good", scale: ["Very poor", "Poor", "Fair", "Good", "Very good"],
  rowHeader: "Item", openRows: false, universityRows: false, maxRows: "", totalRow: false, sumColumn: "", sumValue: "",
};

export const blankOption = (): OptionDraft => ({ value: "", label: "", exclusive: false, active: true });

export const blankColumn = (): ColumnDraft => ({
  id: `c${Math.random().toString(36).slice(2, 10)}`,
  label: "", type: "number", decimal: false, sumOf: [], atMostColumn: "", retired: false,
});

type Place = Pick<QuestionDraft, "partId" | "after">;

export function newDraft(place: Place, number: string): QuestionDraft {
  return {
    ...place, number, type: "single", label: "", help: "", role: "", active: true, required: false,
    showIfQuestion: "", showIfTest: "oneOf", showIfValues: [], unlessAnswered: "",
    options: [blankOption(), blankOption()],
    columns: [{ id: "number", label: "Number", type: "number", decimal: false, sumOf: [], atMostColumn: "", retired: false }],
    settings: blankSettings,
  };
}

export function questionToDraft(q: Question, place: Place): QuestionDraft {
  const draft = newDraft(place, q.number);
  const settings = { ...blankSettings };
  switch (q.type) {
    case "text":
      Object.assign(settings, compact({ multiline: q.multiline, inputType: q.inputType, placeholder: q.placeholder, prefillEmail: q.prefill === "email" }));
      break;
    case "number":
      Object.assign(settings, {
        min: String(q.min ?? ""), max: String(q.max ?? ""), decimal: Boolean(q.decimal), unit: q.unit ?? "",
        atMostQuestion: q.atMost?.question ?? "", atMostMessage: q.atMost?.message ?? "",
      });
      break;
    case "single":
      Object.assign(settings, { other: Boolean(q.other), inline: Boolean(q.inline), universities: Boolean(q.list) });
      break;
    case "multi":
      Object.assign(settings, { other: Boolean(q.other), maxChoices: String(q.maxChoices ?? "") });
      break;
    case "rating":
      Object.assign(settings, { low: q.low, high: q.high });
      break;
    case "ratingGrid":
      settings.scale = [...q.scale];
      break;
    case "table":
      Object.assign(settings, {
        rowHeader: q.rowHeader, openRows: Boolean(q.openRows),
        universityRows: q.columns.some((c) => c.id === "row" && c.type === "university"), maxRows: String(q.maxRows ?? ""), totalRow: Boolean(q.totalRow),
        sumColumn: q.columnSumsTo?.column ?? "", sumValue: String(q.columnSumsTo?.value ?? ""),
      });
      draft.columns = q.columns
        .filter((c) => c.id !== "row")
        .map((c) => ({
          id: c.id, label: c.label, type: c.type, decimal: Boolean(c.decimal), sumOf: [...(c.sumOf ?? [])],
          atMostColumn: c.atMostColumn ?? "", retired: Boolean(c.retired),
        }));
  }
  if ("options" in q && !(q.type === "single" && q.list)) {
    draft.options = q.options.map((o) => ({ value: o.value, label: o.label, exclusive: Boolean(o.exclusive), active: o.active }));
  }
  return {
    ...draft, settings, type: q.type, label: q.label, help: q.help ?? "", role: q.role ?? "", active: q.active,
    required: Boolean(q.required), unlessAnswered: q.unlessAnswered ?? "",
    showIfQuestion: q.showIf?.question ?? "", showIfTest: q.showIf?.test ?? "oneOf", showIfValues: [...(q.showIf?.anyOf ?? [])],
  };
}
