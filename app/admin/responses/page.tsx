import type { Metadata } from "next";
import { Suspense } from "react";
import { PageSkeleton, ResponsesPage } from "@/features/admin";

export const metadata: Metadata = { title: "Responses" };

export default function Page({ searchParams }: PageProps<"/admin/responses">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <ResponsesPage searchParams={searchParams} />
    </Suspense>
  );
}
