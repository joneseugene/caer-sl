import type { Metadata } from "next";
import { Suspense } from "react";
import { PageSkeleton, SectionPreviewPage } from "@/features/admin";

export const metadata: Metadata = { title: "Preview section" };

export default function Page({ params }: PageProps<"/admin/questionnaire/[section]/preview">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <SectionPreviewPage params={params} />
    </Suspense>
  );
}
