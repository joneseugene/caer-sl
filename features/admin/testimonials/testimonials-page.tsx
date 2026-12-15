import { DataTable, Pagination, type DataTableColumn } from "@/components/data-table";
import { QueryProvider } from "@/components/query";
import { Alert, Badge, EmptyState, PersonPhoto } from "@/components/ui";
import { routes } from "@/config/routes";
import { requireAdmin } from "@/features/auth/server";
import { MIN_TESTIMONIALS } from "@/features/site-content/sections";
import { formatDate } from "@/lib/dates";
import { parseListParams, readParam, type RawParams } from "@/lib/list-params";
import { ListCard, NothingMatches } from "../shared/list-card";
import { PageHeader } from "../shared/page-header";
import { visibilityFilter } from "../shared/visibility";
import { countShownTestimonials, listTestimonials, testimonialSorts, type TestimonialRow } from "./server/testimonials";
import { TestimonialActions } from "./testimonial-actions";
import { TestimonialDialog } from "./testimonial-dialog";

const sortOptions = [
  { value: "added:desc", label: "Newest first" },
  { value: "added:asc", label: "Oldest first" },
  { value: "name:asc", label: "Name, A to Z" },
  { value: "name:desc", label: "Name, Z to A" },
];

const columns: DataTableColumn<TestimonialRow>[] = [
  {
    id: "name",
    header: "Person",
    sortKey: "name",
    card: "title",
    cell: (t) => (
      <span className="flex items-center gap-3">
        <PersonPhoto name={t.name} src={t.hasPhoto ? routes.testimonialPhoto(t.id, +t.updatedAt) : null} className="size-10 text-xs" />
        <span className="flex flex-col">
          <span className="font-semibold">{t.name}</span>
          {t.role && <span className="text-[13px] text-muted">{t.role}</span>}
        </span>
      </span>
    ),
  },
  { id: "quote", header: "What they said", cell: (t) => <span className="line-clamp-2 max-w-md">{t.quote}</span> },
  { id: "status", header: "Status", cell: (t) => <Badge tone={t.active ? "blue" : "yellow"}>{t.active ? "Shown" : "Hidden"}</Badge> },
  {
    id: "added",
    header: "Added",
    sortKey: "added",
    firstDirection: "desc",
    cell: (t) => <span className="whitespace-nowrap text-muted">{formatDate(t.createdAt)}</span>,
  },
  { id: "actions", header: "Actions", align: "right", cell: (t) => <TestimonialActions testimonial={t} /> },
];

/** What people say about CAER-SL. */
export async function TestimonialsAdminPage({ searchParams }: { searchParams: Promise<RawParams> }) {
  await requireAdmin();
  const raw = await searchParams;
  const list = parseListParams(raw, { sorts: testimonialSorts, defaultSort: "added", defaultDirection: "desc" });
  const [{ rows, total, page, pageSize }, shown] = await Promise.all([listTestimonials(list, raw), countShownTestimonials()]);
  const narrowed = Boolean(list.search || readParam(raw, "status"));
  const missing = MIN_TESTIMONIALS - shown;

  return (
    <QueryProvider>
      <PageHeader
        title="Testimonials"
        description={`On the home page, newest first, once at least ${MIN_TESTIMONIALS} are shown. The 6 newest appear.`}
        actions={<TestimonialDialog />}
      />
      {missing > 0 && (
        <div className="mb-6">
          <Alert tone="info">
            {shown === 0 ? "None are" : shown === 1 ? "1 is" : `${shown} are`} shown. Show {missing} more and they appear on the home page.
          </Alert>
        </div>
      )}
      <ListCard searchLabel="Search name or words" sort={`${list.sort}:${list.direction}`} sortOptions={sortOptions} filterFields={[visibilityFilter]}>
        <DataTable
          caption="Testimonials"
          columns={columns}
          rows={rows}
          getRowKey={(t) => t.id}
          sort={{ key: list.sort, direction: list.direction }}
          empty={
            narrowed ? (
              <NothingMatches title="No testimonials match" filters={["status"]} />
            ) : (
              <EmptyState icon="quote" title="No testimonials yet" />
            )
          }
        />
        <Pagination page={page} pageSize={pageSize} total={total} label="Testimonials" />
      </ListCard>
    </QueryProvider>
  );
}
