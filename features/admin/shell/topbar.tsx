"use client";

import { Button, ButtonLink, Icon } from "@/components/ui";
import { routes } from "@/config/routes";
import { cn } from "@/lib/cn";
import { shellWidth } from "../constants";
import type { ShellAdmin } from "./shell-frame";
import { useActiveNavItem } from "./use-active-nav-item";
import { UserMenu } from "./user-menu";

type TopbarProps = { admin: ShellAdmin; collapsed: boolean; onToggleSidebar: () => void; onOpenMenu: () => void };

export function Topbar({ admin, collapsed, onToggleSidebar, onOpenMenu }: TopbarProps) {
  const active = useActiveNavItem();
  return (
    <header className="sticky top-0 z-10 shrink-0 border-b border-line bg-white/90 backdrop-blur-md">
      {/* Same width and padding as the page content below, so their edges line up. */}
      <div className={cn(shellWidth, "flex h-16 items-center gap-3")}>
        <Button variant="ghost" size="icon" aria-label="Open menu" onClick={onOpenMenu} className="-ml-2.5 lg:hidden">
          <Icon name="menu" size={22} />
        </Button>
        <span className="-ml-2.5 hidden lg:block">
          <Button
            variant="ghost"
            size="icon"
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            aria-expanded={!collapsed}
            onClick={onToggleSidebar}
          >
            <Icon name="sidebar" size={21} />
          </Button>
        </span>
        {active && (
          <p className="flex min-w-0 items-center gap-2 text-[15px]">
            <span className="hidden items-center gap-2 text-muted sm:flex">
              {active.group.label}
              <Icon name="chevronRight" size={15} />
            </span>
            <span className="truncate font-semibold">{active.item.label}</span>
          </p>
        )}
        <div className="ml-auto flex items-center gap-3">
          <ButtonLink href={routes.survey} target="_blank" variant="outline" size="sm">
            <Icon name="external" size={17} />
            <span className="sr-only sm:not-sr-only">Public survey</span>
          </ButtonLink>
          <UserMenu admin={admin} />
        </div>
      </div>
    </header>
  );
}
