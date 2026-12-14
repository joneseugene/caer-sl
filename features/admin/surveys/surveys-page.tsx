import { Badge, Card, EmptyState, Icon } from "@/components/ui";
import { describeSchedule, formatMoment, surveyTitle } from "@/features/survey/questionnaire/schedule";
import { cn } from "@/lib/cn";
import { PageHeader } from "../shared/page-header";
import { listSurveySummaries, type SurveySummary } from "./server/surveys";
import { statusInfo } from "./status";
import { SurveyActions } from "./survey-actions";
import { SurveyDialog } from "./survey-dialog";

/** Every survey: when it runs, how far it has got, and what can be done with it. */
export async function SurveysPage() {
  const surveys = await listSurveySummaries();
  return (
    <>
      <PageHeader
        title="Surveys"
        description="Each survey has its own dates, questionnaire and responses."
        actions={<SurveyDialog surveys={surveys.map((s) => s.survey)} />}
      />
      {surveys.length === 0 ? (
        <Card padding="none">
          <EmptyState icon="clipboard" title="No surveys yet">
            Add one, write its questionnaire, then publish it.
          </EmptyState>
        </Card>
      ) : (
        <ul className="grid gap-4 xl:grid-cols-2">
          {surveys.map((s) => (
            <SurveyCard key={s.survey.id} summary={s} />
          ))}
        </ul>
      )}
    </>
  );
}

function SurveyCard({ summary }: { summary: SurveySummary }) {
  const { survey, status, responses, sections } = summary;
  const { name, tone, dot } = statusInfo[status];
  const facts = [
    { label: "Starts", value: survey.startsAt ? formatMoment(survey.startsAt) : "When published" },
    { label: "Ends", value: survey.endsAt ? formatMoment(survey.endsAt) : "No end date" },
    { label: "Sections", value: sections.toLocaleString("en-GB") },
    { label: "Responses", value: responses.toLocaleString("en-GB") },
  ];
  return (
    <li>
      <Card padding="none" className="flex h-full flex-col">
        <div className="flex items-start gap-3.5 p-5">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-yellow-soft">
            <Icon name="clipboard" size={22} />
          </span>
          <div className="min-w-0 flex-1">
            <h2 className="text-lg font-semibold leading-snug">{surveyTitle(survey)}</h2>
            <p className="mt-0.5 text-sm text-muted">{describeSchedule(survey, status)}</p>
          </div>
          <Badge tone={tone}>
            <span aria-hidden="true" className={cn("size-1.5 rounded-full", dot)} />
            {name}
          </Badge>
        </div>
        <dl className="grid grid-cols-2 gap-x-4 gap-y-3 border-t border-line px-5 py-4 text-sm sm:grid-cols-4">
          {facts.map((f) => (
            <div key={f.label}>
              <dt className="text-muted">{f.label}</dt>
              <dd className="font-medium">{f.value}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-auto flex flex-wrap items-center gap-2 border-t border-line p-3">
          <SurveyActions survey={survey} status={status} responses={responses} />
        </div>
      </Card>
    </li>
  );
}
