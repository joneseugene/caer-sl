import { BarList } from "@/components/charts";
import { QueryDialog } from "@/components/query";
import { EmptyState } from "@/components/ui";
import type { ResponseFilters } from "../lib/filters";
import { getQuestionResults } from "../server/analytics";
import type { AnswerSummary } from "./summarise-answers";

const decimal = new Intl.NumberFormat("en-GB", { maximumFractionDigits: 1 });
const plural = (n: number, one: string, many = `${one}s`) => `${n.toLocaleString("en-GB")} ${n === 1 ? one : many}`;

/** The answers to one question, for the responses the page is filtered to. */
export async function QuestionDialog({ id, filters }: { id: string; filters: ResponseFilters }) {
  const found = await getQuestionResults(id, filters);
  if (!found) return null;
  const { question, results } = found;
  const answered = "answered" in results ? results.answered : undefined;
  return (
    <QueryDialog
      param="question"
      title={`${question.number}. ${question.label}`}
      description={answered === undefined ? undefined : `${plural(answered, "answer")}, with the page's filters applied`}
    >
      {answered === 0 ? <NoAnswers /> : <Results results={results} multiple={question.type === "multi"} />}
    </QueryDialog>
  );
}

const NoAnswers = () => <EmptyState title="No answers yet">Nobody in this selection has answered this question.</EmptyState>;

function Results({ results, multiple }: { results: AnswerSummary; multiple: boolean }) {
  switch (results.kind) {
    case "options":
      return (
        <>
          {results.average !== undefined && <Headline value={decimal.format(results.average)} label="average out of 5" />}
          <BarList
            max={results.answered}
            items={results.options.map((o) => ({
              key: o.label,
              label: (
                <>
                  {o.label} <span className="text-muted">({o.count.toLocaleString("en-GB")})</span>
                </>
              ),
              value: o.count,
              display: `${Math.round((o.count / results.answered) * 100)}%`,
            }))}
          />
          {multiple && <Note>People could choose more than one, so the shares can add up to more than 100%.</Note>}
        </>
      );
    case "numbers":
      return (
        <dl className="grid grid-cols-2 gap-3">
          {(["average", "median", "min", "max"] as const).map((key) => (
            <div key={key} className="rounded-lg bg-surface p-4">
              <dt className="text-sm text-muted">{{ average: "Average", median: "Middle value", min: "Lowest", max: "Highest" }[key]}</dt>
              <dd className="break-words text-xl font-semibold">
                {decimal.format(results[key])} {results.unit}
              </dd>
            </div>
          ))}
        </dl>
      );
    case "averages":
      return (
        <>
          <BarList
            max={5}
            items={results.items.map((i) => ({
              key: i.label,
              label: i.label,
              value: i.average,
              display: i.count ? `${decimal.format(i.average)} of 5` : "–",
            }))}
          />
          <Note>
            Average rating, from 1 ({results.scale[0]}) to 5 ({results.scale[4]}).
          </Note>
        </>
      );
    case "texts":
      if (results.texts.length === 0) return <NoAnswers />;
      return (
        <>
          <ul className="divide-y divide-line">
            {results.texts.map((t) => (
              <li key={t.text} className="flex justify-between gap-4 py-2.5 text-[15px]">
                <span className="min-w-0 whitespace-pre-line break-words">{t.text}</span>
                {t.count > 1 && <span className="shrink-0 text-sm text-muted">{plural(t.count, "time")}</span>}
              </li>
            ))}
          </ul>
          <Note>The most common answers, up to 20. Download the CSV for all of them.</Note>
        </>
      );
    case "unavailable":
      return <p className="text-[15px] text-muted">{results.reason}</p>;
  }
}

function Headline({ value, label }: { value: string; label: string }) {
  return (
    <p className="mb-5 flex items-baseline gap-2">
      <span className="text-4xl font-semibold">{value}</span>
      <span className="text-sm text-muted">{label}</span>
    </p>
  );
}

const Note = ({ children }: { children: React.ReactNode }) => <p className="mt-5 text-[13px] text-muted">{children}</p>;
