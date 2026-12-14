import { cookies } from "next/headers";
import type { ReactNode } from "react";
import { Skeleton } from "@/components/ui";
import type { CurrentUser } from "@/features/auth/server";
import { describeSchedule, surveyStatus, surveyTitle, type SurveyInfo } from "@/features/survey/questionnaire/schedule";
import { SIDEBAR_COOKIE } from "../constants";
import { getCurrentSurvey, listMySurveys } from "../server/survey-access";
import { ShellFrame, type ShellSurvey } from "./shell-frame";

function toShellSurvey(survey: SurveyInfo): ShellSurvey {
  const status = surveyStatus(survey, new Date());
  return { id: survey.id, slug: survey.slug, title: surveyTitle(survey), status, schedule: describeSchedule(survey, status) };
}

/** Sidebar, top bar and content area for every admin page. */
export async function AdminShell({ user, children }: { user: CurrentUser; children: ReactNode }) {
  const [jar, surveys, current] = await Promise.all([cookies(), listMySurveys(), getCurrentSurvey()]);
  const collapsed = jar.get(SIDEBAR_COOKIE)?.value === "collapsed";
  const sections = (current?.survey ?? []).map(({ slug, letter, title, active }) => ({ slug, letter, title, active }));
  return (
    <ShellFrame
      user={{ name: user.name, email: user.email, role: user.role }}
      surveys={surveys.map(toShellSurvey)}
      current={current ? toShellSurvey(current.info) : undefined}
      sections={sections}
      initiallyCollapsed={collapsed}
    >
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
