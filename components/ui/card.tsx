import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

/** Flat bordered panel. The design uses no shadows. */
export function Card({ className, ...props }: ComponentProps<"div">) {
  return (
    <div className={cn("rounded-xl border border-line bg-white p-6", className)} {...props} />
  );
}
