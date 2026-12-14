import {
  DataTable,
  FilterChips,
  FilterDrawer,
  Pagination,
  SearchBox,
  SortSelect,
  type DataTableColumn,
  type FilterField,
} from "@/components/data-table";
import { QueryLink, QueryProvider, QueryResults } from "@/components/query";
import { Badge, buttonClasses, Card, EmptyState } from "@/components/ui";
import { requireAdmin } from "@/features/auth/server";
import { surveyTitle } from "@/features/survey/questionnaire/schedule";
import { listSurveys } from "@/features/survey/server/survey";
import { formatDate } from "@/lib/dates";
import { parseListParams, type RawParams } from "@/lib/list-params";
import { userRoles } from "@/lib/user-roles";
import { PageHeader } from "../shared/page-header";
import { roleInfo } from "./roles";
import { listUsers, userSorts, type UserRow } from "./server/users";
import { UserActions } from "./user-actions";
import { UserDialog, type SurveyChoice } from "./user-dialog";

const sortOptions = [
  { value: "name:asc", label: "Name, A to Z" },
  { value: "name:desc", label: "Name, Z to A" },
  { value: "role:asc", label: "Admins first" },
  { value: "role:desc", label: "Reviewers first" },
  { value: "added:desc", label: "Newest first" },
  { value: "added:asc", label: "Oldest first" },
];

const filterFields: FilterField[] = [
  { kind: "options", key: "role", label: "Role", options: userRoles.map((r) => ({ value: r, label: roleInfo[r].name })) },
];

/** Who can sign in, and what they can see. */
export async function UsersPage({ searchParams }: { searchParams: Promise<RawParams> }) {
  const admin = await requireAdmin();
  const raw = await searchParams;
  const list = parseListParams(raw, { sorts: userSorts, defaultSort: "name" });
  const [{ rows, total, page, pageSize }, surveys] = await Promise.all([listUsers(list, raw), listSurveys()]);
  const choices = surveys.map((s) => ({ id: s.id, title: surveyTitle(s) }));

  return (
    <QueryProvider>
      <PageHeader
        title="Users"
        description="People who can sign in to this admin area. Survey respondents don't need an account."
        actions={<UserDialog surveys={choices} />}
      />
      <Card padding="none" className="overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-line p-4">
          <div className="flex flex-wrap items-center gap-2">
            <SearchBox label="Search name or email" className="w-full sm:w-auto sm:min-w-64 sm:max-w-md sm:flex-1" />
            <div className="flex flex-1 flex-wrap items-center gap-2 sm:justify-end">
              <SortSelect value={`${list.sort}:${list.direction}`} options={sortOptions} />
              <FilterDrawer fields={filterFields} />
            </div>
          </div>
          <FilterChips fields={filterFields} />
        </div>
        <QueryResults>
          <DataTable
            caption="Users"
            columns={columnsFor(admin.id, choices)}
            rows={rows}
            getRowKey={(u) => u.id}
            sort={{ key: list.sort, direction: list.direction }}
            empty={
              <EmptyState
                icon="search"
                title="Nobody matches"
                action={
                  <QueryLink patch={{ q: null, role: null }} className={buttonClasses({ variant: "outline", size: "sm" })}>
                    Clear search and filters
                  </QueryLink>
                }
              />
            }
          />
          <Pagination page={page} pageSize={pageSize} total={total} label="Users" />
        </QueryResults>
      </Card>
    </QueryProvider>
  );
}

const columnsFor = (adminId: string, surveys: SurveyChoice[]): DataTableColumn<UserRow>[] => [
  {
    id: "name",
    header: "Name",
    sortKey: "name",
    card: "title",
    cell: (u) => (
      <>
        <span className="font-semibold">
          {u.name}
          {u.id === adminId && <span className="font-normal text-muted"> (you)</span>}
        </span>
        <span className="block break-all text-[13px] text-muted">{u.email}</span>
      </>
    ),
  },
  {
    id: "role",
    header: "Role",
    sortKey: "role",
    cell: (u) => (
      <span className="inline-flex flex-wrap gap-1.5">
        <Badge tone={u.role === "admin" ? "blue" : "neutral"}>{roleInfo[u.role].name}</Badge>
        {u.invited && <Badge tone="yellow">No password yet</Badge>}
      </span>
    ),
  },
  {
    id: "surveys",
    header: "Can see",
    cell: (u) => (u.role === "admin" ? "Every survey" : u.surveys.map(surveyTitle).join(", ") || "No survey"),
  },
  {
    id: "added",
    header: "Added",
    sortKey: "added",
    firstDirection: "desc",
    cell: (u) => <span className="whitespace-nowrap text-muted">{formatDate(u.createdAt)}</span>,
  },
  {
    id: "actions",
    header: "Actions",
    align: "right",
    cell: (u) => (
      <UserActions
        user={{ id: u.id, name: u.name, email: u.email, role: u.role, surveys: u.surveys.map((s) => s.id) }}
        surveys={surveys}
        isYou={u.id === adminId}
      />
    ),
  },
];
