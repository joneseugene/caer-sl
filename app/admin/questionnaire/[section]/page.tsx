import type { Metadata } from "next";
import { Suspense } from "react";
import { PageSkeleton, SectionBuilderPage } from "@/features/admin";

export const metadata: Metadata = { title: "Section" };

export default function Page({ params }: PageProps<"/admin/questionnaire/[section]">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <SectionBuilderPage params={params} />
    </Suspense>
  );
}
