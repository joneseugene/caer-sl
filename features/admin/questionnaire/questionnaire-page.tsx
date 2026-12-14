import Link from "next/link";
import { Panel } from "@/components/charts";
import {
  DataTable,
  FilterChips,
  FilterDrawer,
  Pagination,
  rowLinkClass,
  SearchBox,
  SortSelect,
  type DataTableColumn,
  type FilterField,
} from "@/components/data-table";
import { QueryLink, QueryProvider, QueryResults } from "@/components/query";
import { Badge, buttonClasses, Card, EmptyState, Icon } from "@/components/ui";
import { routes } from "@/config/routes";
import { requireAdmin } from "@/features/auth/server";
import { surveyTitle } from "@/features/survey/questionnaire/schedule";
import { questionTypes } from "@/features/survey/questionnaire";
import { formatDate } from "@/lib/dates";
import { parseListParams, type RawParams } from "@/lib/list-params";
import { getCurrentSurvey } from "../server/survey-access";
import { NoSurvey } from "../shared/no-survey";
import { PageHeader } from "../shared/page-header";
import { moveSectionAction } from "./actions";
import { MoveButtons } from "./move-buttons";
import { questionTypeInfo } from "./question-types";
import { StatusBadge } from "./section-builder-page";
import { SectionDialog } from "./section-dialog";
import {
  listAllQuestions,
  listSections,
  parseQuestionFilters,
  questionListSorts,
  type QuestionListRow,
  type SectionSummary,
} from "./server/queries";

const letters = [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"];

/** Every section, and a searchable list of every question. */
export async function QuestionnairePage({ searchParams }: { searchParams: Promise<RawParams> }) {
  await requireAdmin();
  const [raw, current] = await Promise.all([searchParams, getCurrentSurvey()]);
  if (!current) return <NoSurvey title="Questionnaire" />;
  const list = parseListParams(raw, { sorts: questionListSorts, defaultSort: "order" });
  const [sections, filters] = await Promise.all([listSections(), parseQuestionFilters(raw)]);
  const { rows, total, page, pageSize } = await listAllQuestions(list, filters);
  const nextLetter = letters.find((l) => sections.every(({ section }) => section.letter !== l));

  const filterFields: FilterField[] = [
    {
      kind: "options",
      key: "section",
      label: "Section",
      options: sections.map(({ section: s }) => ({ value: s.slug, label: `${s.letter}. ${s.title}` })),
    },
    { kind: "options", key: "type", label: "Type", options: questionTypes.map((t) => ({ value: t, label: questionTypeInfo[t].name })) },
    { kind: "options", key: "status", label: "Status", options: [{ value: "active", label: "Active" }, { value: "inactive", label: "Inactive" }] },
    { kind: "options", key: "asked", label: "Asked", options: [{ value: "everyone", label: "Always asked" }, { value: "some", label: "Depends on another question" }] },
  ];

  return (
    <QueryProvider>
      <PageHeader
        title="Questionnaire"
        description={`${surveyTitle(current.info)}. Changes are live as soon as you save them.`}
        actions={<SectionDialog surveyId={current.info.id} nextLetter={nextLetter} />}
      />
      {sections.length === 0 ? (
        <Card padding="none">
          <EmptyState icon="list" title="No sections yet">
            Add a section for each group of people you want to ask.
          </EmptyState>
        </Card>
      ) : (
        <>
          <ul className="mb-4 grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
            {sections.map((s, i) => (
              <SectionCard key={s.section.slug} summary={s} isFirst={i === 0} isLast={i === sections.length - 1} />
            ))}
          </ul>
          <Panel flush title="All questions" description="Search every section at once">
            <div className="flex flex-col gap-3 border-b border-line px-5 pb-4">
              <div className="flex flex-wrap items-center gap-2">
                <SearchBox label="Search questions and options" className="w-full sm:w-auto sm:min-w-64 sm:max-w-md sm:flex-1" />
                <div className="flex flex-1 flex-wrap items-center gap-2 sm:justify-end">
                  <SortSelect value={`${list.sort}:${list.direction}`} options={sortOptions} />
                  <FilterDrawer fields={filterFields} />
                </div>
              </div>
              <FilterChips fields={filterFields} />
            </div>
            <QueryResults>
              <DataTable
                caption="All questions"
                columns={columns}
                rows={rows}
                getRowKey={(q) => q.key}
                sort={{ key: list.sort, direction: list.direction }}
                empty={
                  <EmptyState
                    icon="search"
                    title="No questions match"
                    action={
                      <QueryLink
                        patch={{ q: null, section: null, type: null, status: null, asked: null }}
                        className={buttonClasses({ variant: "outline", size: "sm" })}
                      >
                        Clear search and filters
                      </QueryLink>
                    }
                  >
                    Try a different word, or a question number such as A6.
                  </EmptyState>
                }
              />
              <Pagination page={page} pageSize={pageSize} total={total} label="Questions" />
            </QueryResults>
          </Panel>
        </>
      )}
    </QueryProvider>
  );
}

function SectionCard({ summary, isFirst, isLast }: { summary: SectionSummary; isFirst: boolean; isLast: boolean }) {
  const { section, questions, responses } = summary;
  return (
    <li className="relative flex items-start gap-3.5 rounded-xl border border-line bg-white p-5 shadow-card transition hover:border-line-input hover:shadow-md">
      <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-yellow-soft">
        <Icon name={section.icon} size={22} />
      </span>
      <div className="min-w-0 flex-1">
        <Link href={routes.admin.section(section.slug)} className={rowLinkClass}>
          {section.letter}. {section.title}
        </Link>
        <p className="mb-2.5 mt-1 text-sm text-muted">
          {questions} {questions === 1 ? "question" : "questions"} · {responses.toLocaleString("en-GB")}{" "}
          {responses === 1 ? "response" : "responses"}
        </p>
        <StatusBadge active={section.active} />
      </div>
      <span className="relative z-1 -mr-2 -mt-2">
        <MoveButtons
          name={section.title}
          isFirst={isFirst}
          isLast={isLast}
          move={moveSectionAction.bind(null, section.slug)}
        />
      </span>
    </li>
  );
}

const sortOptions = [
  { value: "order:asc", label: "Survey order" },
  { value: "order:desc", label: "Survey order, reversed" },
  { value: "question:asc", label: "Question, A to Z" },
  { value: "question:desc", label: "Question, Z to A" },
  { value: "type:asc", label: "Type" },
  { value: "updated:desc", label: "Last changed first" },
];

const columns: DataTableColumn<QuestionListRow>[] = [
  {
    id: "question",
    header: "Question",
    sortKey: "question",
    card: "title",
    cell: (q) => (
      <span className="flex gap-3">
        <span className="w-8 shrink-0 font-semibold text-muted">{q.number}</span>
        <Link href={routes.admin.question(q.sectionSlug, q.key)} className={rowLinkClass}>
          {q.label}
        </Link>
      </span>
    ),
  },
  { id: "section", header: "Section", cell: (q) => `${q.letter}. ${q.sectionTitle}` },
  { id: "type", header: "Type", sortKey: "type", cell: (q) => <Badge className="max-w-full">{questionTypeInfo[q.type].name}</Badge> },
  {
    id: "asked",
    header: "Asked",
    cell: (q) => (q.parentNumber ? <span className="whitespace-nowrap">Depends on {q.parentNumber}</span> : "Always"),
  },
  { id: "status", header: "Status", cell: (q) => <StatusBadge active={q.active} /> },
  {
    id: "updated",
    header: "Last changed",
    sortKey: "updated",
    firstDirection: "desc",
    cell: (q) => <span className="whitespace-nowrap text-muted">{formatDate(q.updatedAt)}</span>,
  },
];
