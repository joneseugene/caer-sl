import Link from "next/link";
import { notFound } from "next/navigation";
import { routes } from "@/config/routes";
import { Card, Icon } from "@/components/ui";
import { getQuestionnaire, type TableRowValue } from "@/features/survey/questionnaire";
import { formatAnswer } from "@/features/survey/questionnaire/format";
import { getResponse } from "../server/queries";
import { AdminPageHeader } from "./page-header";

const dateFormat = new Intl.DateTimeFormat("en-GB", { dateStyle: "long", timeStyle: "short" });

export async function ResponseDetail({ id }: { id: string }) {
  const response = await getResponse(id);
  const questionnaire = response && getQuestionnaire(response.slug);
  if (!response || !questionnaire || !response.section) notFound();
  const answers = response.answers as Record<string, unknown>;

  return (
    <>
      <Link href={routes.admin.responses} className="mb-4 inline-flex items-center gap-2 text-[15px] text-muted hover:text-navy">
        <Icon name="arrowLeft" size={18} /> All responses
      </Link>
      <AdminPageHeader
        title={`Section ${response.section.letter}: ${response.section.title}`}
        description={`Reference ${response.id.slice(0, 8)} · ${dateFormat.format(response.submittedAt)}`}
      />
      <div className="flex flex-col gap-6">
        {questionnaire.parts.map((part, i) => (
          <Card key={part.title} className="flex flex-col gap-5 p-0">
            <h2 className="border-b border-line px-6 py-4 font-semibold">
              Part {i + 1}: {part.title}
            </h2>
            <dl className="flex flex-col divide-y divide-line">
              {part.questions.map((q) => {
                const value = answers[q.id];
                const text = formatAnswer(q, answers);
                return (
                  <div key={q.id} className="grid gap-1 px-6 py-3.5 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] sm:gap-6">
                    <dt className="text-[15px] text-muted">
                      <span className="mr-2 font-semibold text-navy">{q.id.split("_")[0]}</span>
                      {q.label}
                    </dt>
                    <dd className="min-w-0 text-[15px]">
                      {value === undefined ? (
                        <span className="text-muted">No answer</span>
                      ) : q.type === "ratingGrid" ? (
                        <ul>
                          {Object.entries(value as Record<string, string>).map(([item, r]) => (
                            <li key={item}>
                              {item}: <strong>{r}</strong>
                            </li>
                          ))}
                        </ul>
                      ) : q.type === "table" ? (
                        <AnswerTable
                          columns={q.columns.filter((c) => c.id !== "row").map((c) => ({ id: c.id, label: c.label }))}
                          rows={
                            Array.isArray(value)
                              ? (value as TableRowValue[]).map((r) => [r.row ?? "", r] as const)
                              : Object.entries(value as Record<string, TableRowValue>)
                          }
                        />
                      ) : (
                        <span className="whitespace-pre-line">{text}</span>
                      )}
                    </dd>
                  </div>
                );
              })}
            </dl>
          </Card>
        ))}
      </div>
    </>
  );
}

function AnswerTable({
  columns,
  rows,
}: {
  columns: { id: string; label: string }[];
  rows: readonly (readonly [string, TableRowValue])[];
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="text-muted">
          <tr>
            <th className="py-1 pr-3 font-medium" />
            {columns.map((c) => (
              <th key={c.id} className="py-1 pr-3 font-medium">{c.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(([label, r]) => (
            <tr key={label} className="border-t border-line">
              <th className="py-1 pr-3 font-medium">{label}</th>
              {columns.map((c) => (
                <td key={c.id} className="py-1 pr-3">{r[c.id] ?? ""}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
