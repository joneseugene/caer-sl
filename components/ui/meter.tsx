import { cn } from "@/lib/cn";

/** A thin bar showing value out of max. Always print the numbers beside it. */
export function Meter({ value, max, className }: { value: number; max: number; className?: string }) {
  const percent = max > 0 ? Math.min(100, (value / max) * 100) : 0;
  return (
    <span aria-hidden="true" className={cn("block h-1.5 overflow-hidden rounded-full bg-blue/15", className)}>
      <span className="block h-full rounded-full bg-blue" style={{ width: `${percent}%` }} />
    </span>
  );
}
