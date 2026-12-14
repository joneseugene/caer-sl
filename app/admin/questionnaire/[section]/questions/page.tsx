import type { Metadata } from "next";
import { Suspense } from "react";
import { PageSkeleton, NewQuestionPage } from "@/features/admin";

export const metadata: Metadata = { title: "Add a question" };

export default function Page({ params, searchParams }: PageProps<"/admin/questionnaire/[section]/questions">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <NewQuestionPage params={params} searchParams={searchParams} />
    </Suspense>
  );
}
