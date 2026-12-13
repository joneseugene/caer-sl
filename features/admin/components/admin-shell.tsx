import type { ReactNode } from "react";
import { Icon } from "@/components/ui";
import { logout } from "@/features/auth";
import type { CurrentAdmin } from "@/features/auth/server";
import { AdminNav } from "./admin-nav";

/** Sidebar + content frame for every admin page. Stacks on small screens. */
export function AdminShell({ admin, children }: { admin: CurrentAdmin; children: ReactNode }) {
  return (
    <div className="flex flex-1 flex-col md:flex-row">
      <aside className="flex shrink-0 flex-col gap-6 bg-navy p-5 text-white md:w-64">
        <div className="flex h-10 items-center self-start rounded-md bg-white/10 px-2.5 font-serif text-[15px] font-semibold tracking-wide">
          CAER<span className="text-yellow">-</span>SL
          <span className="ml-2 text-xs font-sans font-medium text-white/70">Admin</span>
        </div>
        <AdminNav />
        <div className="mt-auto flex flex-col gap-2 border-t border-white/15 pt-4 text-sm">
          <span className="text-white/70">
            Signed in as <strong className="block text-white">{admin.name}</strong>
          </span>
          <form action={logout}>
            <button type="submit" className="flex items-center gap-2 py-1.5 text-white/80 hover:text-white">
              <Icon name="logout" size={18} /> Sign out
            </button>
          </form>
        </div>
      </aside>
      <main className="min-w-0 flex-1 bg-surface p-6 md:p-10">{children}</main>
    </div>
  );
}

export function AdminShellSkeleton() {
  return (
    <div className="flex flex-1 flex-col md:flex-row">
      <aside className="bg-navy md:w-64" />
      <main className="flex-1 bg-surface p-10 text-muted">Loading…</main>
    </div>
  );
}
