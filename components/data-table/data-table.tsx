import type { ReactNode } from "react";
import { QueryLink } from "@/components/query";
import { Icon } from "@/components/ui";
import { cn } from "@/lib/cn";
import type { SortDirection } from "@/lib/list-params";

type CardPlace = "title" | "aside" | "field";

export type DataTableColumn<T> = {
  id: string;
  header: string;
  cell: (row: T) => ReactNode;
  /** Makes the header sort by this backend key. */
  sortKey?: string;
  /** Which way the first click sorts. */
  firstDirection?: SortDirection;
  align?: "left" | "right";
  /** Place on the card layout: its heading, beside the heading, or a labelled line (the default). */
  card?: CardPlace;
  className?: string;
};

export type DataView = "table" | "cards";

type Sort = { key: string; direction: SortDirection };

/** Put on a row's main link to make the whole row or card clickable. */
export const rowLinkClass =
  "font-semibold text-navy after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:rounded-lg focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-blue";

type DataTableProps<T> = {
  /** Describes the table to screen readers. */
  caption: string;
  columns: readonly DataTableColumn<T>[];
  rows: readonly T[];
  getRowKey: (row: T) => string;
  sort?: Sort;
  view?: DataView;
  empty?: ReactNode;
};

/**
 * Rows as a table, or as cards when the space is narrow or `view` is "cards".
 * It follows the width of its container, not the screen, so it also works in
 * half a page. It only displays: the server has already sorted and paged.
 */
export function DataTable<T>({ caption, columns, rows, getRowKey, sort, view = "table", empty }: DataTableProps<T>) {
  if (rows.length === 0) return empty;
  const inCard = (place: CardPlace) => columns.filter((c) => (c.card ?? "field") === place);

  return (
    <div className="@container">
      {view === "table" && (
        <div className="hidden overflow-x-auto @2xl:block">
          <table className="w-full text-left text-sm">
            <caption className="sr-only">{caption}</caption>
            <thead className="border-b border-line bg-surface/70 text-[13px] text-muted">
              <tr>
                {columns.map((c) => (
                  <HeaderCell key={c.id} column={c} sort={sort} />
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {rows.map((row) => (
                <tr key={getRowKey(row)} className="relative hover:bg-surface/70">
                  {columns.map((c) => (
                    <td
                      key={c.id}
                      className={cn("px-5 py-3.5 align-middle", c.align === "right" && "text-right tabular-nums", c.className)}
                    >
                      {c.cell(row)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ul
        aria-label={caption}
        className={cn("grid gap-3 p-3 @lg:grid-cols-2 @5xl:grid-cols-3", view === "table" && "@2xl:hidden")}
      >
        {rows.map((row) => (
          <li
            key={getRowKey(row)}
            className="relative flex flex-col gap-3 rounded-lg border border-line bg-white p-4 hover:border-line-input"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                {inCard("title").map((c) => (
                  <div key={c.id}>{c.cell(row)}</div>
                ))}
              </div>
              {inCard("aside").map((c) => (
                <div key={c.id} className="shrink-0">{c.cell(row)}</div>
              ))}
            </div>
            <dl className="flex flex-col gap-2 text-sm">
              {inCard("field").map((c) => (
                <div key={c.id} className="flex items-center justify-between gap-4">
                  <dt className="shrink-0 text-muted">{c.header}</dt>
                  <dd className="min-w-0 text-right">{c.cell(row)}</dd>
                </div>
              ))}
            </dl>
          </li>
        ))}
      </ul>
    </div>
  );
}

function HeaderCell<T>({ column, sort }: { column: DataTableColumn<T>; sort?: Sort }) {
  const { header, sortKey, align, firstDirection = "asc" } = column;
  const active = sortKey !== undefined && sort?.key === sortKey ? sort.direction : undefined;
  const next = active ? (active === "asc" ? "desc" : "asc") : firstDirection;
  return (
    <th
      scope="col"
      aria-sort={active && (active === "asc" ? "ascending" : "descending")}
      className={cn("whitespace-nowrap px-5 py-3 font-semibold", align === "right" && "text-right")}
    >
      {sortKey && sort ? (
        <QueryLink
          patch={{ sort: sortKey, dir: next }}
          className={cn("inline-flex items-center gap-1 hover:text-navy", active && "text-navy")}
        >
          {header}
          <Icon name={active ? (active === "asc" ? "chevronUp" : "chevronDown") : "sort"} size={15} />
        </QueryLink>
      ) : (
        header
      )}
    </th>
  );
}
