import type { Metadata } from "next";
import { Suspense } from "react";
import { MessagesPage, PageSkeleton } from "@/features/admin";

export const metadata: Metadata = { title: "Messages" };

export default function Page({ searchParams }: PageProps<"/admin/messages">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <MessagesPage searchParams={searchParams} />
    </Suspense>
  );
}
