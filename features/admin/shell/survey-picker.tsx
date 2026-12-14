"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useTransition } from "react";
import { Dropdown, Icon } from "@/components/ui";
import { routes } from "@/config/routes";
import { cn } from "@/lib/cn";
import { pickSurveyAction } from "../surveys/pick-survey";
import { statusInfo } from "../surveys/status";
import type { ShellSurvey } from "./shell-frame";
import { useActiveNavItem } from "./use-active-nav-item";

type SurveyPickerProps = { surveys: readonly ShellSurvey[]; current: ShellSurvey; collapsed: boolean; canManage: boolean };

/** Switches every admin page to another survey. */
export function SurveyPicker({ surveys, current, collapsed, canManage }: SurveyPickerProps) {
  const router = useRouter();
  const pathname = usePathname();
  const page = useActiveNavItem()?.item.href ?? pathname;
  const [pending, startTransition] = useTransition();

  function pick(id: string) {
    startTransition(async () => {
      await pickSurveyAction(id);
      // Filters, sections and responses belong to the old survey, so go to the top of the page's area.
      router.push(page);
    });
  }

  return (
    <Dropdown
      label={`Survey: ${current.title}. Switch survey`}
      triggerClassName={cn(
        "flex w-full items-center gap-2.5 rounded-lg border border-white/15 bg-white/5 text-left text-white hover:bg-white/10",
        collapsed ? "h-11 justify-center" : "px-3 py-2",
        pending && "opacity-60",
      )}
      panelClassName="left-0 w-72"
      trigger={
        collapsed ? (
          <Icon name="clipboard" size={18} />
        ) : (
          <>
            <span className="min-w-0 flex-1 text-sm font-semibold leading-snug">{current.title}</span>
            <Icon name="chevronDown" size={16} className="shrink-0 text-white/65" />
          </>
        )
      }
    >
      <ul aria-label="Surveys" className="max-h-80 overflow-y-auto p-1.5">
        {surveys.map((s) => (
          <li key={s.id}>
            <button
              type="button"
              disabled={pending}
              aria-current={s.id === current.id ? "true" : undefined}
              onClick={() => pick(s.id)}
              className="flex w-full cursor-pointer items-start gap-2.5 rounded-md px-2.5 py-2 text-left hover:bg-surface focus-visible:outline-2 focus-visible:outline-blue"
            >
              <span aria-hidden="true" className={cn("mt-1.5 size-2 shrink-0 rounded-full", statusInfo[s.status].dot)} />
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold">{s.title}</span>
                <span className="block text-[13px] text-muted">
                  {statusInfo[s.status].name} · {s.schedule}
                </span>
              </span>
              {s.id === current.id && <Icon name="check" size={17} className="mt-0.5 shrink-0 text-blue" />}
            </button>
          </li>
        ))}
      </ul>
      {canManage && (
        <div className="border-t border-line p-1.5">
          <Link
            href={routes.admin.surveys}
            className="flex h-10 items-center gap-2.5 rounded-md px-2.5 text-sm font-semibold text-blue hover:bg-surface"
          >
            Manage surveys
          </Link>
        </div>
      )}
    </Dropdown>
  );
}
