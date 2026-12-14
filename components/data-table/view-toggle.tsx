import { QueryLink } from "@/components/query";
import { Icon } from "@/components/ui";
import { cn } from "@/lib/cn";
import type { DataView } from "./data-table";

const views = [
  { view: "table", label: "Table view", icon: "table" },
  { view: "cards", label: "Card view", icon: "grid" },
] as const;

export function ViewToggle({ view }: { view: DataView }) {
  return (
    <div role="group" aria-label="Layout" className="flex h-10 shrink-0 rounded-md border border-line-strong bg-white p-0.5">
      {views.map((v) => (
        <QueryLink
          key={v.view}
          keepPage
          patch={{ view: v.view === "table" ? null : v.view }}
          aria-label={v.label}
          title={v.label}
          aria-current={v.view === view ? "true" : undefined}
          className={cn("flex w-9 items-center justify-center rounded", v.view === view ? "bg-navy text-white" : "text-muted hover:text-navy")}
        >
          <Icon name={v.icon} size={18} />
        </QueryLink>
      ))}
    </div>
  );
}
