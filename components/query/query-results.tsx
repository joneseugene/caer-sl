"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { useQuery } from "./query-provider";

/** Dims its content while newer data is on the way. */
export function QueryResults({ className, children }: { className?: string; children: ReactNode }) {
  const { pending } = useQuery();
  return (
    <div aria-busy={pending} className={cn("transition-opacity", pending && "opacity-55", className)}>
      {children}
    </div>
  );
}
