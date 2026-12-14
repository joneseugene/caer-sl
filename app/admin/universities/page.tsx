import type { Metadata } from "next";
import { Suspense } from "react";
import { PageSkeleton, UniversitiesPage } from "@/features/admin";

export const metadata: Metadata = { title: "Universities" };

export default function Page({ searchParams }: PageProps<"/admin/universities">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <UniversitiesPage searchParams={searchParams} />
    </Suspense>
  );
}
