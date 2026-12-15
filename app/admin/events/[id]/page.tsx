import type { Metadata } from "next";
import { Suspense } from "react";
import { EditEventPage, PageSkeleton } from "@/features/admin";

export const metadata: Metadata = { title: "Edit event" };

export default function Page({ params }: PageProps<"/admin/events/[id]">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <EditEventPage params={params} />
    </Suspense>
  );
}
