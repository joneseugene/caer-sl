import type { Metadata } from "next";
import { Suspense } from "react";
import { PageSkeleton, SectionEditorPage } from "@/features/admin";

export const metadata: Metadata = { title: "Edit website content" };

export default function Page({ params }: PageProps<"/admin/website/[section]">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <SectionEditorPage params={params} />
    </Suspense>
  );
}
