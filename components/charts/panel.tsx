import type { ReactNode } from "react";
import { Card } from "@/components/ui";
import { cn } from "@/lib/cn";

type PanelProps = {
  title: string;
  description?: ReactNode;
  action?: ReactNode;
  /** Lets a table reach the edges. */
  flush?: boolean;
  className?: string;
  children: ReactNode;
};

/** A titled card for a chart or a list. */
export function Panel({ title, description, action, flush, className, children }: PanelProps) {
  return (
    <Card padding="none" className={cn("min-w-0 overflow-hidden", className)}>
      <div className="flex flex-wrap items-start justify-between gap-3 px-5 pt-4">
        <div>
          <h2 className="text-base font-semibold">{title}</h2>
          {description && <p className="text-[13px] text-muted">{description}</p>}
        </div>
        {action}
      </div>
      <div className={flush ? "pt-4" : "p-5"}>{children}</div>
    </Card>
  );
}
