import type { Metadata } from "next";
import { Suspense } from "react";
import { PageSkeleton, WebsitePage } from "@/features/admin";

export const metadata: Metadata = { title: "Website content" };

export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <WebsitePage />
    </Suspense>
  );
}
