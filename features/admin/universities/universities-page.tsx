import { DataTable, Pagination, type DataTableColumn } from "@/components/data-table";
import { QueryProvider } from "@/components/query";
import { Badge, EmptyState } from "@/components/ui";
import { requireAdmin } from "@/features/auth/server";
import { formatDate } from "@/lib/dates";
import { parseListParams, readParam, type RawParams } from "@/lib/list-params";
import { ListCard, NothingMatches } from "../shared/list-card";
import { PageHeader } from "../shared/page-header";
import { visibilityFilter } from "../shared/visibility";
import { AddUniversities } from "./add-universities";
import { listUniversities, universitySorts, type UniversityRow } from "./server/universities";
import { UniversityActions } from "./university-actions";

const sortOptions = [
  { value: "name:asc", label: "Name, A to Z" },
  { value: "name:desc", label: "Name, Z to A" },
  { value: "added:desc", label: "Newest first" },
  { value: "added:asc", label: "Oldest first" },
];

const columns: DataTableColumn<UniversityRow>[] = [
  { id: "name", header: "Name", sortKey: "name", card: "title", cell: (u) => <span className="font-semibold">{u.name}</span> },
  { id: "status", header: "Status", cell: (u) => <Badge tone={u.active ? "blue" : "yellow"}>{u.active ? "Shown" : "Hidden"}</Badge> },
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
    cell: (u) => <UniversityActions university={{ id: u.id, name: u.name, active: u.active }} />,
  },
];

/** The list people choose a university from in every survey. */
export async function UniversitiesPage({ searchParams }: { searchParams: Promise<RawParams> }) {
  await requireAdmin();
  const raw = await searchParams;
  const list = parseListParams(raw, { sorts: universitySorts, defaultSort: "name" });
  const { rows, total, page, pageSize } = await listUniversities(list, raw);
  const narrowed = Boolean(list.search || readParam(raw, "status"));

  return (
    <QueryProvider>
      <PageHeader
        title="Universities"
        description="The choices wherever a survey asks for a university. People can always pick “Other” and type one."
        actions={<AddUniversities />}
      />
      <ListCard
        searchLabel="Search universities"
        sort={`${list.sort}:${list.direction}`}
        sortOptions={sortOptions}
        filterFields={[visibilityFilter]}
      >
        <DataTable
          caption="Universities"
          columns={columns}
          rows={rows}
          getRowKey={(u) => u.id}
          sort={{ key: list.sort, direction: list.direction }}
          empty={
            narrowed ? (
              <NothingMatches title="No universities match" filters={["status"]} />
            ) : (
              <EmptyState icon="university" title="No universities yet" />
            )
          }
        />
        <Pagination page={page} pageSize={pageSize} total={total} label="Universities" />
      </ListCard>
    </QueryProvider>
  );
}
