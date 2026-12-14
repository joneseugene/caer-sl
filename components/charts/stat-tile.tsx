import type { ReactNode } from "react";
import { Card, Icon, type IconName } from "@/components/ui";
import { cn } from "@/lib/cn";

type StatTileProps = { label: string; value: ReactNode; icon: IconName; /** The page's main number, on navy. */ featured?: boolean; children?: ReactNode };

/** One headline number, with an optional change or note under it. */
export function StatTile({ label, value, icon, featured, children }: StatTileProps) {
  return (
    <Card
      padding="none"
      className={cn("flex flex-col gap-1 p-5", featured && "border-navy! bg-navy! text-white")}
    >
      <div className={cn("flex items-center justify-between gap-3 text-sm font-medium", featured ? "text-white/80" : "text-muted")}>
        {label}
        <span className={cn("flex size-10 shrink-0 items-center justify-center rounded-xl", featured ? "bg-yellow text-navy" : "bg-blue-soft text-blue")}>
          <Icon name={icon} size={19} />
        </span>
      </div>
      <p className="text-3xl font-semibold tracking-tight">{value}</p>
      {children && <div className={cn("text-[13px]", featured ? "text-white/75" : "text-muted")}>{children}</div>}
    </Card>
  );
}

/** "+12 vs the 7 days before". More responses is good, so a rise is green. */
export function Change({ current, previous, versus }: { current: number; previous: number; versus: string }) {
  const diff = current - previous;
  return (
    <span className="inline-flex flex-wrap items-center gap-1">
      <span className={cn("inline-flex items-center gap-1 font-semibold", diff > 0 && "text-success", diff < 0 && "text-danger")}>
        {diff !== 0 && <Icon name={diff > 0 ? "trendUp" : "trendDown"} size={15} />}
        {diff === 0 ? "No change" : `${diff > 0 ? "+" : "−"}${Math.abs(diff).toLocaleString("en-GB")}`}
      </span>
      {versus}
    </span>
  );
}
