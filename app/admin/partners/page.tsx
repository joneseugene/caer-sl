import type { Metadata } from "next";
import { Suspense } from "react";
import { PageSkeleton, PartnersPage } from "@/features/admin";

export const metadata: Metadata = { title: "Partners" };

export default function Page({ searchParams }: PageProps<"/admin/partners">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <PartnersPage searchParams={searchParams} />
    </Suspense>
  );
}
