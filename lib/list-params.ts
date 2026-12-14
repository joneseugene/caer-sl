/**
 * List state (search, sort, page, filters) lives in the URL, so it survives a
 * refresh, works with the back button and can be shared. Pages parse it here
 * and pass it to the backend, which does the searching, sorting and paging.
 */
export type RawParams = Record<string, string | string[] | undefined>;

export type SortDirection = "asc" | "desc";

export type ListParams<S extends string = string> = {
  search: string;
  sort: S;
  direction: SortDirection;
  page: number;
  pageSize: number;
};

export type Page<T> = { rows: T[]; total: number; page: number; pageSize: number };

export const pageSizes = [10, 25, 50, 100] as const;
export const MAX_SEARCH = 100;

export function readParam(raw: RawParams, key: string): string {
  const value = raw[key];
  return (Array.isArray(value) ? value[0] : value) ?? "";
}

/** A comma-separated filter such as ?section=a,b. Values not in `allowed` are dropped. */
export function readOptions<T extends string>(raw: RawParams, key: string, allowed: readonly T[]): T[] {
  const picked = readParam(raw, key).split(",");
  return allowed.filter((option) => picked.includes(option));
}

export function parseListParams<S extends string>(
  raw: RawParams,
  options: { sorts: readonly S[]; defaultSort: S; defaultDirection?: SortDirection },
): ListParams<S> {
  const sort = options.sorts.find((s) => s === readParam(raw, "sort"));
  const direction = readParam(raw, "dir");
  const page = Number(readParam(raw, "page"));
  return {
    search: readParam(raw, "q").trim().slice(0, MAX_SEARCH),
    sort: sort ?? options.defaultSort,
    direction: direction === "asc" || direction === "desc" ? direction : (options.defaultDirection ?? "asc"),
    page: Number.isInteger(page) && page > 0 ? Math.min(page, 1_000_000) : 1,
    pageSize: pageSizes.find((n) => String(n) === readParam(raw, "size")) ?? pageSizes[0],
  };
}

/** Keeps an out-of-range page (e.g. after filtering) on the last real one. */
export function clampPage(page: number, total: number, pageSize: number) {
  return Math.min(page, Math.max(1, Math.ceil(total / pageSize)));
}
