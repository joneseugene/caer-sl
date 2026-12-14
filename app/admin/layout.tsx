import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";
import { AdminShell, AdminShellSkeleton } from "@/features/admin";
import { requireUser } from "@/features/auth/server";

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s | CAER-SL Admin" },
  robots: { index: false, follow: false },
};

/** Admin pages. Anyone signed in gets past the gate; each page's queries decide what they may see. */
export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <Suspense fallback={<AdminShellSkeleton />}>
      <AdminGate>{children}</AdminGate>
    </Suspense>
  );
}

async function AdminGate({ children }: { children: ReactNode }) {
  const user = await requireUser();
  return <AdminShell user={user}>{children}</AdminShell>;
}
