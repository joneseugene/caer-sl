import type { Metadata } from "next";
import { Suspense } from "react";
import { AnalyticsPage, PageSkeleton } from "@/features/admin";

export const metadata: Metadata = { title: "Analytics" };

export default function Page({ searchParams }: PageProps<"/admin/analytics">) {
  return (
    <Suspense fallback={<PageSkeleton tiles={4} />}>
      <AnalyticsPage searchParams={searchParams} />
    </Suspense>
  );
}
