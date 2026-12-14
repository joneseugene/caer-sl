import { cookies } from "next/headers";
import type { ReactNode } from "react";
import { Skeleton } from "@/components/ui";
import type { CurrentAdmin } from "@/features/auth/server";
import { getSurvey } from "@/features/survey/server/survey";
import { SIDEBAR_COOKIE } from "../constants";
import { ShellFrame } from "./shell-frame";

/** Sidebar, top bar and content area for every admin page. */
export async function AdminShell({ admin, children }: { admin: CurrentAdmin; children: ReactNode }) {
  const [jar, survey] = await Promise.all([cookies(), getSurvey()]);
  const collapsed = jar.get(SIDEBAR_COOKIE)?.value === "collapsed";
  const sections = survey.map(({ slug, letter, title, active }) => ({ slug, letter, title, active }));
  return (
    <ShellFrame admin={{ name: admin.name, email: admin.email }} sections={sections} initiallyCollapsed={collapsed}>
      {children}
    </ShellFrame>
  );
}

export function AdminShellSkeleton() {
  return (
    <div className="flex min-h-dvh flex-1">
      <div className="hidden w-66 shrink-0 bg-navy lg:block" />
      <div className="flex-1 bg-surface">
        <div className="h-16 border-b border-line bg-white" />
        <div role="status" className="p-4 sm:p-6 lg:p-8">
          <span className="sr-only">Loading…</span>
          <Skeleton className="h-9 w-52" />
        </div>
      </div>
    </div>
  );
}
