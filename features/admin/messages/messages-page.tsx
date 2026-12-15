import { DataTable, Pagination, type DataTableColumn, type FilterField } from "@/components/data-table";
import { QueryProvider } from "@/components/query";
import { EmptyState } from "@/components/ui";
import { routes } from "@/config/routes";
import { requireAdmin } from "@/features/auth/server";
import { contactTopics, topicLabel } from "@/features/contact/contact-schema";
import { formatDateTime } from "@/lib/dates";
import { parseListParams, readParam, type RawParams } from "@/lib/list-params";
import { cn } from "@/lib/cn";
import { ListCard, NothingMatches } from "../shared/list-card";
import { PageHeader } from "../shared/page-header";
import { MessageActions, MessageStatus } from "./message-actions";
import { countNewMessages, listMessages, messageSorts, type MessageRow } from "./server/messages";

const sortOptions = [
  { value: "received:desc", label: "Newest first" },
  { value: "received:asc", label: "Oldest first" },
];

const filterFields: FilterField[] = [
  {
    kind: "options",
    key: "status",
    label: "Status",
    options: [
      { value: "new", label: "New" },
      { value: "read", label: "Read" },
    ],
  },
  { kind: "options", key: "topic", label: "Topic", options: contactTopics },
];

const columns: DataTableColumn<MessageRow>[] = [
  {
    id: "from",
    header: "From",
    card: "title",
    cell: (m) => (
      <span className="flex flex-col">
        <span className={cn(!m.readAt && "font-bold")}>{m.name}</span>
        <span className="break-all text-[13px] text-muted">{m.email}</span>
      </span>
    ),
  },
  { id: "status", header: "Status", card: "aside", cell: (m) => <MessageStatus readAt={m.readAt} /> },
  {
    id: "message",
    header: "Message",
    cell: (m) => (
      <span className="flex max-w-md flex-col">
        <span className="font-medium">{topicLabel(m.topic)}</span>
        <span className="line-clamp-1 text-muted">{m.message}</span>
      </span>
    ),
  },
  {
    id: "received",
    header: "Received",
    sortKey: "received",
    firstDirection: "desc",
    cell: (m) => <span className="whitespace-nowrap text-muted">{formatDateTime(m.createdAt)}</span>,
  },
  { id: "actions", header: "Actions", align: "right", cell: (m) => <MessageActions message={m} /> },
];

/** Messages sent with the website's contact form. */
export async function MessagesPage({ searchParams }: { searchParams: Promise<RawParams> }) {
  await requireAdmin();
  const raw = await searchParams;
  const list = parseListParams(raw, { sorts: messageSorts, defaultSort: "received", defaultDirection: "desc" });
  const [{ rows, total, page, pageSize }, unread] = await Promise.all([listMessages(list, raw), countNewMessages()]);
  const narrowed = Boolean(list.search || readParam(raw, "status") || readParam(raw, "topic"));

  return (
    <QueryProvider>
      <PageHeader
        title="Messages"
        description={`From the contact form on the website. ${unread === 0 ? "Nothing new." : unread === 1 ? "1 new message." : `${unread} new messages.`}`}
      />
      <ListCard searchLabel="Search name, email or words" sort={`${list.sort}:${list.direction}`} sortOptions={sortOptions} filterFields={filterFields}>
        <DataTable
          caption="Messages"
          columns={columns}
          rows={rows}
          getRowKey={(m) => m.id}
          sort={{ key: list.sort, direction: list.direction }}
          empty={
            narrowed ? (
              <NothingMatches title="No messages match" filters={["status", "topic"]} />
            ) : (
              <EmptyState icon="mail" title="No messages yet">
                Messages sent from the{" "}
                <a href={routes.contact} className="text-blue hover:underline">
                  Contact page
                </a>{" "}
                appear here.
              </EmptyState>
            )
          }
        />
        <Pagination page={page} pageSize={pageSize} total={total} label="Messages" />
      </ListCard>
    </QueryProvider>
  );
}
