import type { Metadata } from "next";
import { Suspense } from "react";
import { PageSkeleton, ResponseDetail } from "@/features/admin";

export const metadata: Metadata = { title: "Response" };

export default function Page({ params }: PageProps<"/admin/responses/[id]">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <ResponseDetail params={params} />
    </Suspense>
  );
}
