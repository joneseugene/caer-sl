import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

const paddings = { none: "", md: "p-5", lg: "p-6" };

type CardProps = ComponentProps<"div"> & { padding?: keyof typeof paddings };

/** Bordered panel. Flat on public pages; the admin area gives it a soft shadow. */
export function Card({ className, padding = "lg", ...props }: CardProps) {
  return <div className={cn("rounded-xl border border-line bg-white shadow-card", paddings[padding], className)} {...props} />;
}
