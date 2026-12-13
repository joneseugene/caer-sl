import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";
import { AdminShell, AdminShellSkeleton } from "@/features/admin";
import { requireAdmin } from "@/features/auth/server";

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s | CAER-SL Admin" },
  robots: { index: false, follow: false },
};

/** Admin pages. Only a signed-in admin gets past the gate. */
export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <Suspense fallback={<AdminShellSkeleton />}>
      <AdminGate>{children}</AdminGate>
    </Suspense>
  );
}

async function AdminGate({ children }: { children: ReactNode }) {
  const admin = await requireAdmin();
  return <AdminShell admin={admin}>{children}</AdminShell>;
}
