"use client";

import Link from "next/link";
import type { ComponentProps } from "react";
import { useQuery, type QueryPatch } from "./query-provider";

type QueryLinkProps = Omit<ComponentProps<typeof Link>, "href"> & { patch: QueryPatch; keepPage?: boolean };

/** A link that changes URL state, keeping everything it doesn't mention. */
export function QueryLink({ patch, keepPage, ...props }: QueryLinkProps) {
  const { hrefFor, update } = useQuery();
  return (
    <Link
      href={hrefFor(patch, { keepPage })}
      prefetch={false}
      scroll={false}
      onNavigate={(event) => {
        event.preventDefault();
        update(patch, { keepPage });
      }}
      {...props}
    />
  );
}
