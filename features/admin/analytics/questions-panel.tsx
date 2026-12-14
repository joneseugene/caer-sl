import { Panel } from "@/components/charts";
import { DataTable, Pagination, SearchBox, SortSelect, rowLinkClass, type DataTableColumn } from "@/components/data-table";
import { QueryLink } from "@/components/query";
import { Badge, EmptyState, Meter } from "@/components/ui";
import type { ListParams } from "@/lib/list-params";
import type { ResponseFilters } from "../lib/filters";
import { questionTypeInfo } from "../questionnaire/question-types";
import { listQuestions, type QuestionRow, type QuestionSort } from "../server/analytics";


const columns: DataTableColumn<QuestionRow>[] = [
  {
    id: "question",
    header: "Question",
    sortKey: "question",
    card: "title",
    cell: (q) => (
      <span className="flex gap-3">
        <span className="w-8 shrink-0 font-semibold text-muted">{q.number}</span>
        <QueryLink patch={{ question: q.id }} keepPage className={rowLinkClass}>
          {q.label}
        </QueryLink>
      </span>
    ),
  },
  {
    id: "type",
    header: "Type",
    cell: (q) => (
      <span className="inline-flex flex-wrap justify-end gap-1.5">
        <Badge>{questionTypeInfo[q.type].name}</Badge>
        {q.conditional && <Badge tone="yellow">Not asked to all</Badge>}
        {!q.active && <Badge>Inactive</Badge>}
      </span>
    ),
  },
  {
    id: "answered",
    header: "Answers",
    sortKey: "answered",
    firstDirection: "desc",
    align: "right",
    cell: (q) => q.answered.toLocaleString("en-GB"),
  },
  {
    id: "rate",
    header: "Answer rate",
    sortKey: "rate",
    firstDirection: "desc",
    align: "right",
    cell: (q) => (
      <span className="inline-flex items-center gap-3">
        <Meter value={q.answered} max={q.asked} className="w-16" />
        <span className="w-10 tabular-nums">{q.asked ? `${Math.round(q.rate * 100)}%` : "–"}</span>
      </span>
    ),
  },
];

const sortOptions = [
  { value: "question:asc", label: "Survey order" },
  { value: "question:desc", label: "Survey order, reversed" },
  { value: "answered:desc", label: "Most answers" },
  { value: "answered:asc", label: "Fewest answers" },
  { value: "rate:desc", label: "Highest answer rate" },
  { value: "rate:asc", label: "Lowest answer rate" },
];

/** Every question with how often it was answered. Each row opens its results. */
export async function QuestionsPanel({ list, filters }: { list: ListParams<QuestionSort>; filters: ResponseFilters }) {
  const { rows, total, page, pageSize } = await listQuestions(list, filters);
  return (
    <Panel flush title="Results by question" description="Choose a question to see its answers">
      <div className="flex flex-wrap items-center gap-2 border-b border-line px-5 pb-4">
        <SearchBox label="Search questions" className="w-full sm:w-auto sm:min-w-64 sm:flex-1 sm:max-w-md" />
        <span className="sm:ml-auto">
          <SortSelect value={`${list.sort}:${list.direction}`} options={sortOptions} />
        </span>
      </div>
      <DataTable
        caption="Questions and how often they were answered"
        columns={columns}
        rows={rows}
        getRowKey={(q) => q.id}
        sort={{ key: list.sort, direction: list.direction }}
        empty={
          <EmptyState icon="search" title="No questions match">
            Try a different search, or a question number such as A6.
          </EmptyState>
        }
      />
      <Pagination page={page} pageSize={pageSize} total={total} label="Questions" />
    </Panel>
  );
}
