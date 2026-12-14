import type { Metadata } from "next";
import { Suspense } from "react";
import { LegalListPage, PageSkeleton } from "@/features/admin";

export const metadata: Metadata = { title: "Terms & privacy" };

export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <LegalListPage />
    </Suspense>
  );
}
