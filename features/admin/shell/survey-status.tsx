import { cn } from "@/lib/cn";
import { statusInfo } from "../surveys/status";
import type { ShellSection, ShellSurvey } from "./shell-frame";

/** Whether people can answer the current survey right now, until when, and how much of it is active. */
export function SurveyStatus({ survey, sections }: { survey: ShellSurvey; sections: readonly ShellSection[] }) {
  const active = sections.filter((s) => s.active).length;
  const { name, dot } = statusInfo[survey.status];
  return (
    <div className="rounded-xl border border-white/10 bg-white/5 p-3.5 [@media(max-height:820px)]:hidden">
      <p className="flex items-center gap-2 text-sm font-semibold">
        <span aria-hidden="true" className={cn("size-2 rounded-full", dot)} />
        {name}
      </p>
      <p className="mt-1 text-[13px] text-white/65">{survey.schedule}</p>
      <p className="text-[13px] text-white/65">
        {active} of {sections.length} sections active
      </p>
    </div>
  );
}
