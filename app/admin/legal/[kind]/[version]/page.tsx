import type { Metadata } from "next";
import { Suspense } from "react";
import { LegalVersionPage, PageSkeleton } from "@/features/admin";

export const metadata: Metadata = { title: "Published version" };

export default function Page({ params }: PageProps<"/admin/legal/[kind]/[version]">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <LegalVersionPage params={params} />
    </Suspense>
  );
}
