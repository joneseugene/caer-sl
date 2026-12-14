"use client";

import { useState, type ReactNode } from "react";
import { Button, Icon, Modal, ToastProvider } from "@/components/ui";
import { cn } from "@/lib/cn";
import { SIDEBAR_COOKIE, shellWidth } from "../constants";
import { AdminFooter } from "./admin-footer";
import { Sidebar } from "./sidebar";
import { Topbar } from "./topbar";

export type ShellAdmin = { name: string; email: string };

/** What the sidebar needs to know about a survey section. */
export type ShellSection = { slug: string; letter: string; title: string; active: boolean };

type ShellFrameProps = { admin: ShellAdmin; sections: readonly ShellSection[]; initiallyCollapsed: boolean; children: ReactNode };

/** Holds the sidebar's state: collapsed or full on large screens, a drawer on small ones. */
export function ShellFrame({ admin, sections, initiallyCollapsed, children }: ShellFrameProps) {
  const [collapsed, setCollapsed] = useState(initiallyCollapsed);
  const [drawerOpen, setDrawerOpen] = useState(false);

  function toggleCollapsed() {
    const next = !collapsed;
    setCollapsed(next);
    document.cookie = `${SIDEBAR_COOKIE}=${next ? "collapsed" : "open"}; path=/admin; max-age=31536000; samesite=lax`;
  }

  return (
    <div className="admin-shell flex min-h-dvh flex-1">
      <a
        href="#admin-content"
        className="sr-only z-50 rounded-md bg-yellow px-4 py-2 font-semibold focus:not-sr-only focus:fixed focus:left-3 focus:top-3"
      >
        Skip to content
      </a>
      <aside
        className={cn(
          "sticky top-0 z-20 hidden h-dvh shrink-0 motion-safe:transition-[width] lg:block",
          collapsed ? "w-18" : "w-66",
        )}
      >
        <Sidebar sections={sections} collapsed={collapsed} />
      </aside>
      <Modal open={drawerOpen} onClose={() => setDrawerOpen(false)} placement="left" aria-label="Admin menu">
        <div className="relative h-full">
          <Sidebar sections={sections} collapsed={false} onNavigate={() => setDrawerOpen(false)} />
          <Button
            variant="ghost"
            size="icon"
            aria-label="Close menu"
            onClick={() => setDrawerOpen(false)}
            className="absolute right-3 top-3 text-white hover:text-navy"
          >
            <Icon name="close" size={20} />
          </Button>
        </div>
      </Modal>
      <div className="flex min-w-0 flex-1 flex-col bg-surface">
        <Topbar
          admin={admin}
          collapsed={collapsed}
          onToggleSidebar={toggleCollapsed}
          onOpenMenu={() => setDrawerOpen(true)}
        />
        <main id="admin-content" className={cn(shellWidth, "flex-1 py-4 text-base sm:py-6 lg:py-8")}>
          <ToastProvider>{children}</ToastProvider>
        </main>
        <AdminFooter />
      </div>
    </div>
  );
}
