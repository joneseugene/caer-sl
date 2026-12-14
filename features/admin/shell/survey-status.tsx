import { cn } from "@/lib/cn";
import type { ShellSection } from "./shell-frame";

/** Whether people can take the survey right now, and how much of it is open. */
export function SurveyStatus({ sections }: { sections: readonly ShellSection[] }) {
  const open = sections.filter((s) => s.active).length;
  return (
    <div className="rounded-xl border border-white/10 bg-white/5 p-3.5 [@media(max-height:820px)]:hidden">
      <p className="flex items-center gap-2 text-sm font-semibold">
        <span aria-hidden="true" className={cn("size-2 rounded-full ring-4", open ? "bg-emerald-400 ring-emerald-400/20" : "bg-yellow ring-yellow/20")} />
        {open ? "Survey is open" : "Survey is closed"}
      </p>
      <p className="mt-1 text-[13px] text-white/65">
        {open} of {sections.length} sections active
      </p>
      <span aria-hidden="true" className="mt-2.5 flex gap-1">
        {sections.map((s) => (
          <span key={s.slug} className={cn("h-1 flex-1 rounded-full", s.active ? "bg-yellow" : "bg-white/15")} />
        ))}
      </span>
    </div>
  );
}
