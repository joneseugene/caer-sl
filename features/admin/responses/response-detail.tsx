import Link from "next/link";
import { notFound } from "next/navigation";
import { Card, Icon, Meter } from "@/components/ui";
import { routes } from "@/config/routes";
import type { Answers } from "@/features/survey/questionnaire";
import { legalKinds, legalTitles } from "@/features/legal/documents";
import { visibleQuestions } from "@/features/survey/questionnaire/visibility";
import { cn } from "@/lib/cn";
import { formatDateTime } from "@/lib/dates";
import { getResponse } from "../server/responses";
import { PageHeader } from "../shared/page-header";
import { SectionLabel } from "../shared/section-label";
import { AnswerValue } from "./answer-value";

export async function ResponseDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const response = await getResponse(id);
  if (!response?.section) notFound();
  const { agreement, answers, progress, section } = response;
  const asked = new Set(visibleQuestions(section, answers as Answers));
  // Questions switched off since then are listed only if they were answered.
  const parts = section.parts
    .map((part) => ({ ...part, questions: part.questions.filter((q) => q.active || answers[q.id] !== undefined) }))
    .filter((part) => part.questions.length > 0);

  const facts = [
    { label: "Section", value: <SectionLabel section={section} /> },
    { label: "Region", value: response.region ?? "Not given" },
    { label: "Submitted", value: formatDateTime(response.submittedAt) },
    {
      label: "Answered",
      value: (
        <span className="flex items-center gap-3">
          {progress.answered} of {progress.total}
          <Meter value={progress.answered} max={progress.total} className="w-20" />
        </span>
      ),
    },
    {
      label: "Agreed to",
      value: agreement ? (
        <>
          {legalKinds
            .filter((kind) => agreement.versions[kind])
            .map((kind) => (
              <span key={kind} className="block">
                {legalTitles[kind]}, version {agreement.versions[kind]}
              </span>
            ))}
          <span className="block text-[13px] font-normal text-muted">{formatDateTime(agreement.agreedAt)}</span>
        </>
      ) : (
        "Not recorded"
      ),
    },
  ];

  return (
    <div className="group/answers">
      <Link
        href={routes.admin.responses}
        className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-muted hover:text-navy"
      >
        <Icon name="arrowLeft" size={17} /> All responses
      </Link>
      <PageHeader
        title={response.institution ?? "Unnamed respondent"}
        description={<span className="break-all font-mono text-[13px]">{response.id}</span>}
      />
      <Card padding="md" className="mb-4">
        <dl className="grid gap-5 sm:grid-cols-2 xl:grid-cols-[repeat(4,minmax(0,1fr))_auto]">
          {facts.map((f) => (
            <div key={f.label}>
              <dt className="mb-1 text-[13px] text-muted">{f.label}</dt>
              <dd className="text-[15px] font-medium">{f.value}</dd>
            </div>
          ))}
        </dl>
      </Card>
      <label className="mb-4 flex w-fit cursor-pointer items-center gap-2.5 text-sm font-medium">
        <input id="hide-unanswered" type="checkbox" className="size-4.5 accent-blue" />
        Hide unanswered questions
      </label>
      <div className="flex flex-col gap-4">
        {parts.map((part, i) => (
          <Card key={part.id} padding="none">
            <h2 className="border-b border-line px-5 py-4 text-base font-semibold">
              Part {i + 1}: {part.title}
            </h2>
            <dl className="divide-y divide-line">
              {part.questions.map((q) => {
                const unanswered = answers[q.id] === undefined;
                return (
                  <div
                    key={q.id}
                    className={cn(
                      "grid px-5 py-3.5",
                      // A filled-in table needs the whole row.
                      q.type === "table" && !unanswered ? "gap-3" : "gap-1 md:grid-cols-2 md:gap-8",
                      unanswered && "group-has-[#hide-unanswered:checked]/answers:hidden",
                    )}
                  >
                    <dt className="text-[15px] text-muted">
                      <span className="mr-2 font-semibold text-navy">{q.number}</span>
                      {q.label}
                    </dt>
                    <dd className="min-w-0 break-words text-[15px]">
                      {unanswered ? (
                        <span className="text-muted">{asked.has(q) ? "No answer" : "Not asked"}</span>
                      ) : (
                        <AnswerValue question={q} answers={answers} />
                      )}
                    </dd>
                  </div>
                );
              })}
            </dl>
          </Card>
        ))}
      </div>
    </div>
  );
}
