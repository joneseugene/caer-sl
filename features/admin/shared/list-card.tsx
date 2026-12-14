import type { ReactNode } from "react";
import { FilterChips, FilterDrawer, SearchBox, SortSelect, type FilterField } from "@/components/data-table";
import { QueryLink, QueryResults } from "@/components/query";
import { buttonClasses, Card, EmptyState, type SelectOption } from "@/components/ui";

type ListCardProps = {
  searchLabel: string;
  sort: string;
  sortOptions: readonly SelectOption[];
  filterFields: FilterField[];
  children: ReactNode;
};

/** A table with search, sorting and filters above it. Goes inside a QueryProvider. */
export function ListCard({ searchLabel, sort, sortOptions, filterFields, children }: ListCardProps) {
  return (
    <Card padding="none" className="overflow-hidden">
      <div className="flex flex-col gap-3 border-b border-line p-4">
        <div className="flex flex-wrap items-center gap-2">
          <SearchBox label={searchLabel} className="w-full sm:w-auto sm:min-w-64 sm:max-w-md sm:flex-1" />
          <div className="flex flex-1 flex-wrap items-center gap-2 sm:justify-end">
            <SortSelect value={sort} options={sortOptions} />
            <FilterDrawer fields={filterFields} />
          </div>
        </div>
        <FilterChips fields={filterFields} />
      </div>
      <QueryResults>{children}</QueryResults>
    </Card>
  );
}

/** For a search or filter that finds nothing. `filters` are the URL keys to clear. */
export function NothingMatches({ title, filters }: { title: string; filters: readonly string[] }) {
  return (
    <EmptyState
      icon="search"
      title={title}
      action={
        <QueryLink
          patch={Object.fromEntries(["q", ...filters].map((key) => [key, null]))}
          className={buttonClasses({ variant: "outline", size: "sm" })}
        >
          Clear search and filters
        </QueryLink>
      }
    />
  );
}
