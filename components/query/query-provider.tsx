"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { createContext, use, useEffect, useRef, useTransition, type ReactNode } from "react";

/** New values for URL parameters. null or "" removes one. */
export type QueryPatch = Record<string, string | null>;

type UpdateOptions = {
  /** Stay on the current page. By default any change goes back to page 1. */
  keepPage?: boolean;
  /** Don't add a step to the browser's history (e.g. while typing). */
  replace?: boolean;
};

type Query = {
  params: URLSearchParams;
  pending: boolean;
  update: (patch: QueryPatch, options?: UpdateOptions) => void;
  hrefFor: (patch: QueryPatch, options?: UpdateOptions) => string;
};

const QueryContext = createContext<Query | null>(null);

export function useQuery(): Query {
  const query = use(QueryContext);
  if (!query) throw new Error("useQuery must be used inside <QueryProvider>.");
  return query;
}

function applyPatch(current: URLSearchParams, patch: QueryPatch, { keepPage }: UpdateOptions = {}) {
  const next = new URLSearchParams(current);
  if (!keepPage) next.delete("page");
  for (const [key, value] of Object.entries(patch)) {
    if (value) next.set(key, value);
    else next.delete(key);
  }
  return next.toString();
}

/**
 * Shares a page's URL state (search, sort, filters, page) with the controls
 * inside it. Changing it asks the server for new data; the old data stays on
 * screen, dimmed by <QueryResults>, until the new data arrives.
 */
export function QueryProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [pending, startTransition] = useTransition();
  // The latest requested state, so two quick changes don't undo each other.
  const requested = useRef<string | null>(null);

  useEffect(() => {
    requested.current = null;
  }, [params]);

  const toHref = (query: string) => (query ? `${pathname}?${query}` : pathname);

  function update(patch: QueryPatch, options: UpdateOptions = {}) {
    const current = requested.current === null ? params : new URLSearchParams(requested.current);
    const next = applyPatch(current, patch, options);
    if (next === current.toString()) return;
    requested.current = next;
    startTransition(() => {
      router[options.replace ? "replace" : "push"](toHref(next), { scroll: false });
    });
  }

  return (
    <QueryContext
      value={{ params, pending, update, hrefFor: (patch, options) => toHref(applyPatch(params, patch, options)) }}
    >
      {children}
    </QueryContext>
  );
}
