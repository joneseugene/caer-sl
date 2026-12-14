import { Suspense } from "react";
import { DashboardPage, PageSkeleton } from "@/features/admin";

export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton tiles={4} />}>
      <DashboardPage />
    </Suspense>
  );
}
