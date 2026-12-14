import { DataTable, FilterChips, FilterDrawer, Pagination, SearchBox, SortSelect, ViewToggle } from "@/components/data-table";
import { QueryLink, QueryProvider, QueryResults } from "@/components/query";
import { Card, EmptyState, buttonClasses } from "@/components/ui";
import { submissionSorts } from "@/features/survey/server/submission-repository.types";
import { parseListParams, readParam, type RawParams } from "@/lib/list-params";
import { hasFilters, parseResponseFilters, responseFilterFields } from "../lib/filters";
import { listResponses } from "../server/responses";
import { getCurrentSurvey } from "../server/survey-access";
import { NoSurvey } from "../shared/no-survey";
import { PageHeader } from "../shared/page-header";
import { responseColumns } from "./columns";
import { ExportDialog } from "./export-dialog";

const sortOptions = [
  { value: "submitted:desc", label: "Newest first" },
  { value: "submitted:asc", label: "Oldest first" },
  { value: "respondent:asc", label: "Respondent, A to Z" },
  { value: "respondent:desc", label: "Respondent, Z to A" },
  { value: "section:asc", label: "Section, first to last" },
  { value: "section:desc", label: "Section, last to first" },
  { value: "region:asc", label: "Region, A to Z" },
  { value: "region:desc", label: "Region, Z to A" },
  { value: "answered:desc", label: "Most answered" },
  { value: "answered:asc", label: "Least answered" },
];

export async function ResponsesPage({ searchParams }: { searchParams: Promise<RawParams> }) {
  const [raw, current] = await Promise.all([searchParams, getCurrentSurvey()]);
  if (!current) return <NoSurvey title="Responses" />;
  const { survey } = current;
  const filters = parseResponseFilters(raw, survey);
  const filterFields = responseFilterFields(survey);
  const list = parseListParams(raw, { sorts: submissionSorts, defaultSort: "submitted", defaultDirection: "desc" });
  const view = readParam(raw, "view") === "cards" ? "cards" : "table";
  const { rows, total, page, pageSize } = await listResponses(list, filters);
  const narrowed = Boolean(list.search) || hasFilters(filters);

  return (
    <QueryProvider>
      <PageHeader
        title="Responses"
        description="Every submitted survey section. Respondents' email addresses are never stored."
        actions={
          survey.length > 0 && <ExportDialog sections={survey.map(({ slug, letter, title }) => ({ slug, letter, title }))} />
        }
      />
      <Card padding="none" className="overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-line p-4">
          <div className="flex flex-wrap items-center gap-2">
            <SearchBox label="Search reference or answers" className="w-full sm:w-auto sm:min-w-64 sm:flex-1 sm:max-w-md" />
            <div className="flex flex-1 flex-wrap items-center gap-2 sm:justify-end">
              <SortSelect value={`${list.sort}:${list.direction}`} options={sortOptions} />
              <FilterDrawer fields={filterFields} />
              <span className="hidden md:block">
                <ViewToggle view={view} />
              </span>
            </div>
          </div>
          <FilterChips fields={filterFields} />
        </div>
        <QueryResults>
          <DataTable
            caption="Responses"
            columns={responseColumns}
            rows={rows}
            getRowKey={(r) => r.id}
            sort={{ key: list.sort, direction: list.direction }}
            view={view}
            empty={
              narrowed ? (
                <EmptyState
                  icon="search"
                  title="No responses match"
                  action={
                    <QueryLink
                      patch={{ q: null, section: null, region: null, range: null, from: null, to: null }}
                      className={buttonClasses({ variant: "outline", size: "sm" })}
                    >
                      Clear search and filters
                    </QueryLink>
                  }
                >
                  Try a different search, or remove a filter.
                </EmptyState>
              ) : (
                <EmptyState title="No responses yet">They appear here as people submit the survey.</EmptyState>
              )
            }
          />
          <Pagination page={page} pageSize={pageSize} total={total} label="Responses" />
        </QueryResults>
      </Card>
    </QueryProvider>
  );
}
