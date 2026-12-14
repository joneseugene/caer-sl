"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { Icon, type IconName } from "@/components/ui";
import { adminNav } from "@/config/navigation";
import { routes } from "@/config/routes";
import { cn } from "@/lib/cn";
import type { UserRole } from "@/lib/user-roles";
import type { ShellSection } from "./shell-frame";
import { useActiveNavItem } from "./use-active-nav-item";

const itemClass =
  "group relative flex h-11 w-full items-center gap-3 rounded-lg px-2 text-[15px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-yellow";

/** What a sidebar link or button looks like inside: an icon tile and a name. The name is a tooltip when collapsed. */
function ItemContent({ icon, active, collapsed, children }: { icon: IconName; active?: boolean; collapsed: boolean; children: ReactNode }) {
  return (
    <>
      <span
        className={cn(
          "flex size-8 shrink-0 items-center justify-center rounded-md transition-colors",
          active ? "bg-yellow text-navy" : "bg-white/7 text-white/75 group-hover:bg-white/12 group-hover:text-white",
        )}
      >
        <Icon name={icon} size={18} />
      </span>
      <span
        className={cn(
          "whitespace-nowrap",
          collapsed &&
            "pointer-events-none absolute left-full ml-4 rounded-md bg-navy-deep px-2.5 py-1 text-sm text-white opacity-0 shadow-lg group-hover:opacity-100 group-focus-visible:opacity-100",
        )}
      >
        {children}
      </span>
    </>
  );
}

const idleClass = "text-white/75 hover:bg-white/5 hover:text-white";

/** A sidebar item that submits its form instead of opening a page. */
export function SidebarSubmit({ icon, collapsed, children }: { icon: IconName; collapsed: boolean; children: ReactNode }) {
  return (
    <button type="submit" className={cn(itemClass, idleClass, "cursor-pointer")}>
      <ItemContent icon={icon} collapsed={collapsed}>
        {children}
      </ItemContent>
    </button>
  );
}

type SidebarNavProps = { role: UserRole; sections: readonly ShellSection[]; collapsed: boolean; onNavigate?: () => void };

export function SidebarNav({ role, sections, collapsed, onNavigate }: SidebarNavProps) {
  const pathname = usePathname();
  const active = useActiveNavItem()?.item;
  return (
    // Collapsed, the tooltips must be able to leave the sidebar, so it can't scroll.
    <nav aria-label="Admin" className={cn("flex min-h-0 flex-1 flex-col gap-5 px-3 py-4", !collapsed && "sidebar-scroll overflow-y-auto")}>
      {adminNav.filter((group) => role === "admin" || !group.adminOnly).map((group, i) => (
        <div key={group.label}>
          {collapsed ? (
            i > 0 && <div aria-hidden="true" className="mx-2 mb-5 border-t border-white/10" />
          ) : (
            <p className="mb-2 px-2 text-xs font-semibold text-white/55">{group.label}</p>
          )}
          <ul className="flex flex-col gap-1">
            {group.items.map((item) => {
              const isActive = item === active;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={onNavigate}
                    aria-current={pathname === item.href ? "page" : isActive ? "true" : undefined}
                    className={cn(itemClass, isActive ? "bg-white/10 text-white ring-1 ring-inset ring-white/10" : idleClass)}
                  >
                    <ItemContent icon={item.icon} active={isActive} collapsed={collapsed}>
                      {item.label}
                    </ItemContent>
                  </Link>
                  {isActive && !collapsed && item.href === routes.admin.questionnaire && (
                    <SectionLinks sections={sections} pathname={pathname} onNavigate={onNavigate} />
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

/** Shortcuts to each survey section, under Questionnaire while it is open. */
function SectionLinks({ sections, pathname, onNavigate }: { sections: readonly ShellSection[]; pathname: string; onNavigate?: () => void }) {
  if (sections.length === 0) return null;
  return (
    <ul aria-label="Survey sections" className="mb-1 ml-6 mt-1.5 flex flex-col gap-0.5 border-l border-white/12 pl-3">
      {sections.map((s) => {
        const href = routes.admin.section(s.slug);
        const isActive = pathname === href || pathname.startsWith(`${href}/`);
        return (
          <li key={s.slug}>
            <Link
              href={href}
              onClick={onNavigate}
              aria-current={pathname === href ? "page" : isActive ? "true" : undefined}
              className={cn(
                "flex gap-2 rounded-md px-2 py-2 text-[13px] leading-snug transition-colors focus-visible:outline-2 focus-visible:outline-yellow",
                isActive ? "bg-white/10 font-semibold text-white" : "text-white/70 hover:bg-white/5 hover:text-white",
              )}
            >
              <span className={cn("w-3 shrink-0 font-semibold", isActive ? "text-yellow" : "text-white/55")}>{s.letter}</span>
              <span className="min-w-0">
                {s.title}
                {!s.active && <span className="block text-xs font-normal text-yellow">Inactive</span>}
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
