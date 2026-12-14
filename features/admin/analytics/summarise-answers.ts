import { OTHER, optionLabel, type Option, type Question } from "@/features/survey/questionnaire";
import type { ValueCount } from "@/features/survey/server/submission-repository.types";

export type AnswerSummary =
  /** Share of respondents per option. Shares of a multiple choice can pass 100% in total. */
  | { kind: "options"; answered: number; options: { label: string; count: number }[]; average?: number }
  | { kind: "numbers"; answered: number; average: number; median: number; min: number; max: number; unit?: string }
  | { kind: "averages"; answered: number; items: { label: string; average: number; count: number }[]; scale: readonly string[] }
  | { kind: "texts"; texts: { text: string; count: number }[] }
  /** Tables, and contact details, are only shown on the response itself. */
  | { kind: "unavailable"; reason: string };

const sum = (values: ValueCount[]) => values.reduce((n, v) => n + v.count, 0);

const unlisted = (options: readonly Option[], values: ValueCount[]) =>
  [...new Set(values.map((v) => String(v.value)))].filter((v) => v !== OTHER && !options.some((o) => o.value === v));

/** Turns the distinct answers to one question into something a chart can show. */
export function summariseAnswers(q: Question, values: ValueCount[]): AnswerSummary {
  switch (q.type) {
    case "single":
    case "multi": {
      const picked = (value: unknown, option: string) => (Array.isArray(value) ? value.includes(option) : value === option);
      const countOf = (option: string) => sum(values.filter((v) => picked(v.value, option)));
      // Options no longer offered are listed only if someone chose them.
      const options = [
        ...q.options.filter((o) => o.active || countOf(o.value) > 0).map((o) => o.value),
        // Typed before this question had a list, or since taken off it.
        ...(q.type === "single" && q.list ? unlisted(q.options, values) : []),
        ...(q.other || countOf(OTHER) > 0 ? [OTHER] : []),
      ];
      return {
        kind: "options",
        answered: sum(values),
        options: options.map((value) => ({ label: optionLabel(q, value), count: countOf(value) })),
      };
    }
    case "rating": {
      const answered = sum(values);
      const total = values.reduce((n, v) => n + Number(v.value) * v.count, 0);
      return {
        kind: "options",
        answered,
        average: answered ? total / answered : undefined,
        options: [5, 4, 3, 2, 1].map((n) => ({
          label: n === 5 ? `5 (${q.high})` : n === 1 ? `1 (${q.low})` : String(n),
          count: sum(values.filter((v) => Number(v.value) === n)),
        })),
      };
    }
    case "number": {
      const numbers = values
        .map((v) => ({ n: Number(v.value), count: v.count }))
        .filter((v) => Number.isFinite(v.n))
        .sort((a, b) => a.n - b.n);
      const answered = numbers.reduce((n, v) => n + v.count, 0);
      const at = (position: number) => {
        let seen = 0;
        return numbers.find((v) => (seen += v.count) > position)?.n ?? 0;
      };
      return {
        kind: "numbers",
        answered,
        average: answered ? numbers.reduce((n, v) => n + v.n * v.count, 0) / answered : 0,
        median: (at(Math.floor((answered - 1) / 2)) + at(Math.floor(answered / 2))) / 2,
        min: numbers[0]?.n ?? 0,
        max: numbers.at(-1)?.n ?? 0,
        unit: q.unit,
      };
    }
    case "ratingGrid":
      return {
        kind: "averages",
        answered: sum(values),
        scale: q.scale,
        items: q.options.filter((o) => o.active).map(({ value, label }) => {
          const rated = values.flatMap((v) => {
            const n = Number((v.value as Record<string, string> | null)?.[value]);
            return n ? [{ n, count: v.count }] : [];
          });
          const count = rated.reduce((n, r) => n + r.count, 0);
          return { label, count, average: count ? rated.reduce((n, r) => n + r.n * r.count, 0) / count : 0 };
        }),
      };
    case "text":
      return q.inputType === "tel" || q.inputType === "email"
        ? { kind: "unavailable", reason: "Contact details aren't listed here. Open a response to see them." }
        : { kind: "texts", texts: values.map((v) => ({ text: String(v.value), count: v.count })) };
    case "table":
      return { kind: "unavailable", reason: "This question is a table. Open a response, or download the CSV, to see the figures." };
  }
}
