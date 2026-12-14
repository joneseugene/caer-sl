import type { Metadata } from "next";
import { Suspense } from "react";
import { PageSkeleton, QuestionnairePage } from "@/features/admin";

export const metadata: Metadata = { title: "Questionnaire" };

export default function Page({ searchParams }: PageProps<"/admin/questionnaire">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <QuestionnairePage searchParams={searchParams} />
    </Suspense>
  );
}
