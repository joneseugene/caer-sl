import { BarList, Change, Panel, StatTile, TrendChart } from "@/components/charts";
import { DataTable } from "@/components/data-table";
import { ButtonLink, EmptyState, Icon } from "@/components/ui";
import { routes } from "@/config/routes";
import { getCurrentUser } from "@/features/auth/server";
import { surveyTitle } from "@/features/survey/questionnaire/schedule";
import { responseColumns } from "../responses/columns";
import { getDashboard } from "../server/analytics";
import { getLatestResponses } from "../server/responses";
import { getCurrentSurvey } from "../server/survey-access";
import { NoSurvey } from "../shared/no-survey";
import { PageHeader } from "../shared/page-header";
import { SectionLabel } from "../shared/section-label";
import { toTrendPoints } from "../shared/trend-points";

const LATEST = 5;

export async function DashboardPage() {
  const [user, current] = await Promise.all([getCurrentUser(), getCurrentSurvey()]);
  if (!current) return <NoSurvey title="Dashboard" />;
  const [data, latest] = await Promise.all([getDashboard(), getLatestResponses(LATEST)]);
  const started = data.sections.filter((s) => s.count > 0).length;

  return (
    <>
      <PageHeader
        title="Dashboard"
        description={surveyTitle(current.info)}
        actions={
          user?.role === "admin" && (
            <ButtonLink href={routes.admin.questionnaire} variant="accent" size="sm">
              <Icon name="edit" size={17} /> Edit questionnaire
            </ButtonLink>
          )
        }
      />
      <div className="mb-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatTile label="Total responses" value={data.total.toLocaleString("en-GB")} icon="inbox" featured>
          {data.today.toLocaleString("en-GB")} today
        </StatTile>
        <StatTile label="Last 7 days" value={data.week.current.toLocaleString("en-GB")} icon="calendar">
          <Change {...data.week} versus="vs the 7 days before" />
        </StatTile>
        <StatTile label="Last 30 days" value={data.month.current.toLocaleString("en-GB")} icon="chart">
          <Change {...data.month} versus="vs the 30 days before" />
        </StatTile>
        <StatTile label="Sections with responses" value={`${started} of ${data.sections.length}`} icon="clipboard">
          {started === data.sections.length ? "Every group has taken part" : "Some groups haven't taken part yet"}
        </StatTile>
      </div>
      <div className="mb-4 grid gap-4 xl:grid-cols-[3fr_2fr]">
        <Panel
          title="Responses per day"
          description="Last 30 days"
          action={
            <ButtonLink href={routes.admin.analytics} variant="outline" size="sm">
              Open analytics
            </ButtonLink>
          }
        >
          <TrendChart points={toTrendPoints(data.trend, "day")} unit="responses" label="Responses per day, last 30 days" />
        </Panel>
        <Panel title="Responses by section" description="All time">
          <BarList
            items={data.sections.map(({ section, count }) => ({
              key: section.slug,
              label: <SectionLabel section={section} />,
              value: count,
            }))}
          />
        </Panel>
      </div>
      <Panel
        flush
        title="Latest responses"
        action={
          <ButtonLink href={routes.admin.responses} variant="outline" size="sm">
            View all
          </ButtonLink>
        }
      >
        <DataTable
          caption="Latest responses"
          columns={responseColumns}
          rows={latest}
          getRowKey={(r) => r.id}
          empty={<EmptyState title="No responses yet">They appear here as people submit the survey.</EmptyState>}
        />
      </Panel>
    </>
  );
}
