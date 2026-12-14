import type { Metadata } from "next";
import { Suspense } from "react";
import { PageSkeleton, EditQuestionPage } from "@/features/admin";

export const metadata: Metadata = { title: "Edit question" };

export default function Page({ params }: PageProps<"/admin/questionnaire/[section]/questions/[key]">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <EditQuestionPage params={params} />
    </Suspense>
  );
}
