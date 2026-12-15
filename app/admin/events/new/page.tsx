import type { Metadata } from "next";
import { Suspense } from "react";
import { NewEventPage, PageSkeleton } from "@/features/admin";

export const metadata: Metadata = { title: "Add an event" };

export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <NewEventPage />
    </Suspense>
  );
}
