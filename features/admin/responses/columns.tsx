import Link from "next/link";
import { rowLinkClass, type DataTableColumn } from "@/components/data-table";
import { Meter } from "@/components/ui";
import { routes } from "@/config/routes";
import { formatDateTime } from "@/lib/dates";
import type { ResponseRow } from "../server/responses";
import { SectionLabel } from "../shared/section-label";

const none = <span className="text-muted">Not given</span>;

/** Used by the responses page and the dashboard's latest list. */
export const responseColumns: DataTableColumn<ResponseRow>[] = [
  {
    id: "respondent",
    header: "Respondent",
    sortKey: "respondent",
    card: "title",
    cell: (r) => (
      <>
        <Link href={routes.admin.response(r.id)} className={rowLinkClass}>
          {r.institution ?? "Unnamed respondent"}
        </Link>
        <span className="block font-mono text-xs text-muted">{r.reference}</span>
      </>
    ),
  },
  {
    id: "section",
    header: "Section",
    sortKey: "section",
    cell: (r) => (r.section ? <SectionLabel section={r.section} /> : "Unknown"),
  },
  { id: "region", header: "Region", sortKey: "region", cell: (r) => r.region ?? none },
  {
    id: "answered",
    header: "Answered",
    sortKey: "answered",
    firstDirection: "desc",
    cell: (r) => (
      <span className="inline-flex items-center gap-3 whitespace-nowrap tabular-nums">
        {r.progress.answered} of {r.progress.total}
        <Meter value={r.progress.answered} max={r.progress.total} className="w-16" />
      </span>
    ),
  },
  {
    id: "submitted",
    header: "Submitted",
    sortKey: "submitted",
    firstDirection: "desc",
    cell: (r) => <span className="whitespace-nowrap text-muted">{formatDateTime(r.submittedAt)}</span>,
  },
];
