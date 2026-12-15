import type { Metadata } from "next";
import { Suspense } from "react";
import { PageSkeleton, TestimonialsAdminPage } from "@/features/admin";

export const metadata: Metadata = { title: "Testimonials" };

export default function Page({ searchParams }: PageProps<"/admin/testimonials">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <TestimonialsAdminPage searchParams={searchParams} />
    </Suspense>
  );
}
