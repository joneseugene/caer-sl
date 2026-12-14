import { siteConfig } from "@/config/site";
import { logout } from "@/features/auth";
import { cn } from "@/lib/cn";
import type { ShellData } from "./shell-frame";
import { SidebarNav, SidebarSubmit } from "./sidebar-nav";
import { SurveyPicker } from "./survey-picker";
import { SurveyStatus } from "./survey-status";

type SidebarProps = ShellData & { collapsed: boolean; onNavigate?: () => void };

export function Sidebar({ user, surveys, current, sections, collapsed, onNavigate }: SidebarProps) {
  return (
    <div className="flex h-full flex-col bg-navy text-white">
      <div className="flex h-16 shrink-0 items-center gap-3 border-b border-white/10 px-4">
        <span
          aria-hidden="true"
          className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-yellow font-serif text-sm font-bold text-navy shadow-md shadow-black/25"
        >
          C<span className="opacity-60">-</span>SL
        </span>
        <span className={cn("leading-tight", collapsed && "sr-only")}>
          <span className="block font-semibold">{siteConfig.name}</span>
          <span className="block text-[13px] text-white/65">Survey admin</span>
        </span>
      </div>
      {current && (
        <div className="shrink-0 px-3 pt-4">
          <SurveyPicker key={current.id} surveys={surveys} current={current} collapsed={collapsed} canManage={user.role === "admin"} />
        </div>
      )}
      <SidebarNav role={user.role} sections={sections} collapsed={collapsed} onNavigate={onNavigate} />
      <div className="flex shrink-0 flex-col gap-2 border-t border-white/10 p-3">
        {!collapsed && current && <SurveyStatus survey={current} sections={sections} />}
        <form action={logout}>
          <SidebarSubmit icon="logout" collapsed={collapsed}>
            Sign out
          </SidebarSubmit>
        </form>
      </div>
    </div>
  );
}
