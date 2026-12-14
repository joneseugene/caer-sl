import { DataTable } from "@/components/data-table";
import { cellLabel, optionLabel, type Question, type RatingGridQuestion, type TableQuestion, type TableRowValue } from "@/features/survey/questionnaire";
import { formatAnswer } from "@/features/survey/questionnaire/format";

/** The database doesn't keep the order of keys, so put them back in the questionnaire's. */
function inOrder<T>(value: Record<string, T>, question: RatingGridQuestion | TableQuestion): [string, T][] {
  const order = question.options.map((o) => o.value);
  return Object.entries(value).sort(([a], [b]) => order.indexOf(a) - order.indexOf(b));
}

/** One answer, laid out to suit its question. */
export function AnswerValue({ question, answers }: { question: Question; answers: Record<string, unknown> }) {
  const value = answers[question.id];
  if (question.type === "ratingGrid") {
    return (
      <ul className="flex flex-col gap-1">
        {inOrder(value as Record<string, string>, question).map(([item, rating]) => (
          <li key={item} className="flex justify-between gap-4">
            {optionLabel(question, item)} <strong className="shrink-0">{rating} of 5</strong>
          </li>
        ))}
      </ul>
    );
  }
  if (question.type === "table") return <AnswerTable question={question} value={value} />;
  return <span className="whitespace-pre-line">{formatAnswer(question, answers)}</span>;
}

type Row = { key: string; label: string; cells: TableRowValue };

function AnswerTable({ question, value }: { question: TableQuestion; value: unknown }) {
  const rows: Row[] = Array.isArray(value)
    ? (value as TableRowValue[]).map((cells, i) => ({
        key: String(i),
        label: cellLabel(question.columns.find((c) => c.id === "row"), cells.row ?? ""),
        cells,
      }))
    : inOrder(value as Record<string, TableRowValue>, question).map(([key, cells]) => ({ key, label: optionLabel(question, key), cells }));
  return (
    <div className="overflow-hidden rounded-lg border border-line">
      <DataTable
        caption={question.label}
        rows={rows}
        getRowKey={(r) => r.key}
        columns={[
          {
            id: "row",
            header: question.rowHeader,
            card: "title",
            cell: (r) => <span className="font-semibold">{r.label}</span>,
          },
          ...question.columns
            .filter((c) => c.id !== "row" && (!c.retired || rows.some((r) => r.cells[c.id])))
            .map((c) => ({
              id: c.id,
              header: c.label,
              align: c.type === "text" || c.type === "university" ? ("left" as const) : ("right" as const),
              cell: (r: Row) => cellLabel(c, r.cells[c.id] ?? "–"),
            })),
        ]}
      />
    </div>
  );
}
