import type { Metadata } from "next";
import { Suspense } from "react";
import { EventsAdminPage, PageSkeleton } from "@/features/admin";

export const metadata: Metadata = { title: "Past events" };

export default function Page({ searchParams }: PageProps<"/admin/events">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <EventsAdminPage searchParams={searchParams} />
    </Suspense>
  );
}
