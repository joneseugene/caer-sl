import type { Metadata } from "next";
import { Suspense } from "react";
import { PageSkeleton, SurveysPage } from "@/features/admin";

export const metadata: Metadata = { title: "Surveys" };

export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <SurveysPage />
    </Suspense>
  );
}
