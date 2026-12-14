import { DataTable, Pagination, type DataTableColumn } from "@/components/data-table";
import { QueryProvider } from "@/components/query";
import { Badge, EmptyState } from "@/components/ui";
import { requireAdmin } from "@/features/auth/server";
import { PartnerLogo } from "@/features/partners/partner-logo";
import { formatDate } from "@/lib/dates";
import { parseListParams, readParam, type RawParams } from "@/lib/list-params";
import { ListCard, NothingMatches } from "../shared/list-card";
import { PageHeader } from "../shared/page-header";
import { visibilityFilter } from "../shared/visibility";
import { PartnerActions } from "./partner-actions";
import { PartnerDialog } from "./partner-dialog";
import { listPartners, partnerSorts, type PartnerRow } from "./server/partners";

const sortOptions = [
  { value: "name:asc", label: "Name, A to Z" },
  { value: "name:desc", label: "Name, Z to A" },
  { value: "added:desc", label: "Newest first" },
  { value: "added:asc", label: "Oldest first" },
];

const columns: DataTableColumn<PartnerRow>[] = [
  {
    id: "name",
    header: "Partner",
    sortKey: "name",
    card: "title",
    cell: (p) => (
      <span className="flex items-center gap-3">
        <PartnerLogo partner={p} className="h-11 w-16" />
        <span className="font-semibold">{p.name}</span>
      </span>
    ),
  },
  {
    id: "url",
    header: "Website",
    cell: (p) =>
      p.url ? (
        <a href={p.url} target="_blank" rel="noopener noreferrer" className="break-all text-blue hover:underline">
          {p.url.replace(/^https?:\/\/|\/$/g, "")}
        </a>
      ) : (
        <span className="text-muted">None</span>
      ),
  },
  { id: "status", header: "Status", cell: (p) => <Badge tone={p.active ? "blue" : "yellow"}>{p.active ? "Shown" : "Hidden"}</Badge> },
  {
    id: "added",
    header: "Added",
    sortKey: "added",
    firstDirection: "desc",
    cell: (p) => <span className="whitespace-nowrap text-muted">{formatDate(p.createdAt)}</span>,
  },
  {
    id: "actions",
    header: "Actions",
    align: "right",
    cell: (p) => <PartnerActions partner={{ id: p.id, name: p.name, url: p.url, active: p.active, updatedAt: p.updatedAt }} />,
  },
];

/** The organisations shown on the home page. */
export async function PartnersPage({ searchParams }: { searchParams: Promise<RawParams> }) {
  await requireAdmin();
  const raw = await searchParams;
  const list = parseListParams(raw, { sorts: partnerSorts, defaultSort: "name" });
  const { rows, total, page, pageSize } = await listPartners(list, raw);
  const narrowed = Boolean(list.search || readParam(raw, "status"));

  return (
    <QueryProvider>
      <PageHeader title="Partners" description="Shown on the home page, A to Z." actions={<PartnerDialog />} />
      <ListCard
        searchLabel="Search name or website"
        sort={`${list.sort}:${list.direction}`}
        sortOptions={sortOptions}
        filterFields={[visibilityFilter]}
      >
        <DataTable
          caption="Partners"
          columns={columns}
          rows={rows}
          getRowKey={(p) => p.id}
          sort={{ key: list.sort, direction: list.direction }}
          empty={
            narrowed ? (
              <NothingMatches title="No partners match" filters={["status"]} />
            ) : (
              <EmptyState icon="briefcase" title="No partners yet" />
            )
          }
        />
        <Pagination page={page} pageSize={pageSize} total={total} label="Partners" />
      </ListCard>
    </QueryProvider>
  );
}
