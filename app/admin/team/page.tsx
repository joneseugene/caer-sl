import type { Metadata } from "next";
import { Suspense } from "react";
import { PageSkeleton, TeamAdminPage } from "@/features/admin";

export const metadata: Metadata = { title: "Team" };

export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <TeamAdminPage />
    </Suspense>
  );
}
