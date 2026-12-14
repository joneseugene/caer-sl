import { Suspense } from "react";
import { BarList, Panel, StatTile, TrendChart } from "@/components/charts";
import { FilterChips, FilterDrawer } from "@/components/data-table";
import { QueryProvider, QueryResults } from "@/components/query";
import { EmptyState } from "@/components/ui";
import { parseListParams, readParam, type RawParams } from "@/lib/list-params";
import { parseResponseFilters, responseFilterFields } from "../lib/filters";
import { getAnalytics, questionSorts } from "../server/analytics";
import { getCurrentSurvey } from "../server/survey-access";
import { NoSurvey } from "../shared/no-survey";
import { PageHeader } from "../shared/page-header";
import { SectionLabel } from "../shared/section-label";
import { toTrendPoints } from "../shared/trend-points";
import { QuestionDialog } from "./question-dialog";
import { QuestionsPanel } from "./questions-panel";
import { RangeTabs } from "./range-tabs";

const decimal = new Intl.NumberFormat("en-GB", { maximumFractionDigits: 1 });
const whole = new Intl.NumberFormat("en-GB");

export async function AnalyticsPage({ searchParams }: { searchParams: Promise<RawParams> }) {
  const [raw, current] = await Promise.all([searchParams, getCurrentSurvey()]);
  if (!current) return <NoSurvey title="Analytics" />;
  const { survey } = current;
  const filters = parseResponseFilters(raw, survey);
  const filterFields = responseFilterFields(survey);
  const list = parseListParams(raw, { sorts: questionSorts, defaultSort: "question" });
  const question = readParam(raw, "question");
  const data = await getAnalytics(filters);
  const regionsReached = data.regions.filter((r) => r.count > 0).length;
  const trendLabel = `Responses per ${data.period}`;

  return (
    <QueryProvider>
      <PageHeader title="Analytics" description="Who has responded, when, and what they said." />
      <div className="mb-4 flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <RangeTabs filters={filters} />
          <FilterDrawer fields={filterFields} />
        </div>
        <FilterChips fields={filterFields} />
      </div>
      <QueryResults className="flex flex-col gap-4">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatTile label="Responses" value={whole.format(data.total)} icon="inbox" featured>
            Over {whole.format(data.days)} {data.days === 1 ? "day" : "days"}
          </StatTile>
          <StatTile label="Average per day" value={decimal.format(data.total / data.days)} icon="calendar" />
          <StatTile label="Questions answered" value={decimal.format(data.answersPerResponse)} icon="clipboard">
            Average per response
          </StatTile>
          <StatTile label="Regions reached" value={`${regionsReached} of ${data.regions.length}`} icon="pin">
            Including outside Sierra Leone
          </StatTile>
        </div>
        <Panel title={trendLabel}>
          <TrendChart points={toTrendPoints(data.trend, data.period)} unit="responses" label={trendLabel} />
        </Panel>
        <div className="grid gap-4 lg:grid-cols-2">
          <Panel title="By section">
            <BarList
              items={data.sections.map(({ section, count }) => ({
                key: section.slug,
                label: <SectionLabel section={section} />,
                value: count,
              }))}
            />
          </Panel>
          <Panel
            title="By region"
            description={data.withoutRegion > 0 && `${whole.format(data.withoutRegion)} didn't give a region or weren't asked`}
          >
            {data.total > data.withoutRegion ? (
              <BarList items={data.regions.map((r) => ({ key: r.value, label: r.label, value: r.count }))} />
            ) : (
              <EmptyState icon="pin" title="No regions to show" />
            )}
          </Panel>
        </div>
        <QuestionsPanel list={list} filters={filters} />
      </QueryResults>
      {question && (
        <Suspense key={question} fallback={null}>
          <QuestionDialog id={question} filters={filters} />
        </Suspense>
      )}
    </QueryProvider>
  );
}
