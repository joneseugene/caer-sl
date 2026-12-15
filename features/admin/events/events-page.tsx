import Link from "next/link";
import { DataTable, Pagination, type DataTableColumn } from "@/components/data-table";
import { QueryProvider } from "@/components/query";
import { Badge, ButtonLink, EmptyState, Icon } from "@/components/ui";
import { routes } from "@/config/routes";
import { requireAdmin } from "@/features/auth/server";
import { EventImage } from "@/features/events/event-image";
import { formatPeriod } from "@/lib/dates";
import { parseListParams, readParam, type RawParams } from "@/lib/list-params";
import { ListCard, NothingMatches } from "../shared/list-card";
import { PageHeader } from "../shared/page-header";
import { visibilityFilter } from "../shared/visibility";
import { EventActions } from "./event-actions";
import { eventSorts, listEvents, type EventRow } from "./server/events";

const sortOptions = [
  { value: "date:desc", label: "Newest first" },
  { value: "date:asc", label: "Oldest first" },
  { value: "title:asc", label: "Title, A to Z" },
  { value: "title:desc", label: "Title, Z to A" },
];

const columns: DataTableColumn<EventRow>[] = [
  {
    id: "title",
    header: "Event",
    sortKey: "title",
    card: "title",
    cell: (e) => (
      <span className="flex items-center gap-3">
        <EventImage event={e} className="aspect-[16/10] w-20 shrink-0 rounded-md" />
        <span className="min-w-0">
          <Link href={routes.admin.event(e.id)} className="font-semibold hover:underline">
            {e.title}
          </Link>
          {e.location && <span className="block text-sm text-muted">{e.location}</span>}
        </span>
      </span>
    ),
  },
  {
    id: "date",
    header: "When",
    sortKey: "date",
    firstDirection: "desc",
    cell: (e) => <span className="whitespace-nowrap">{formatPeriod(e.startsOn, e.endsOn)}</span>,
  },
  {
    id: "status",
    header: "Status",
    cell: (e) =>
      e.active ? (
        <a href={routes.event(e.slug)} target="_blank" rel="noopener noreferrer" className="hover:underline">
          <Badge tone="blue">
            Shown <Icon name="external" size={12} />
          </Badge>
        </a>
      ) : (
        <Badge tone="yellow">Hidden</Badge>
      ),
  },
  {
    id: "actions",
    header: "Actions",
    align: "right",
    cell: (e) => <EventActions event={{ id: e.id, title: e.title, active: e.active }} />,
  },
];

/** The events shown on the website. */
export async function EventsAdminPage({ searchParams }: { searchParams: Promise<RawParams> }) {
  await requireAdmin();
  const raw = await searchParams;
  const list = parseListParams(raw, { sorts: eventSorts, defaultSort: "date", defaultDirection: "desc" });
  const { rows, total, page, pageSize } = await listEvents(list, raw);
  const narrowed = Boolean(list.search || readParam(raw, "status"));

  return (
    <QueryProvider>
      <PageHeader
        title="Past events"
        description="Shown on the home page (the latest three) and on the Events page, newest first."
        actions={
          <>
            <ButtonLink href={routes.events} target="_blank" variant="outline" size="sm">
              <Icon name="external" size={17} /> View page
            </ButtonLink>
            <ButtonLink href={routes.admin.newEvent} variant="accent" size="sm">
              <Icon name="plus" size={18} /> Add event
            </ButtonLink>
          </>
        }
      />
      <ListCard searchLabel="Search title, place or description" sort={`${list.sort}:${list.direction}`} sortOptions={sortOptions} filterFields={[visibilityFilter]}>
        <DataTable
          caption="Past events"
          columns={columns}
          rows={rows}
          getRowKey={(e) => e.id}
          sort={{ key: list.sort, direction: list.direction }}
          empty={
            narrowed ? (
              <NothingMatches title="No events match" filters={["status"]} />
            ) : (
              <EmptyState
                icon="calendar"
                title="No events yet"
                action={
                  <ButtonLink href={routes.admin.newEvent} size="sm">
                    <Icon name="plus" size={18} /> Add the first event
                  </ButtonLink>
                }
              />
            )
          }
        />
        <Pagination page={page} pageSize={pageSize} total={total} label="Events" />
      </ListCard>
    </QueryProvider>
  );
}
