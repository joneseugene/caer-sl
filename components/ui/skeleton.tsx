import { cn } from "@/lib/cn";

/** A grey block that holds the place of content while it loads. */
export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden="true" className={cn("rounded-lg bg-line motion-safe:animate-pulse", className)} />;
}
