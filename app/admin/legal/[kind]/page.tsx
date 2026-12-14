import type { Metadata } from "next";
import { Suspense } from "react";
import { LegalEditorPage, PageSkeleton } from "@/features/admin";

export const metadata: Metadata = { title: "Edit terms & privacy" };

export default function Page({ params }: PageProps<"/admin/legal/[kind]">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <LegalEditorPage params={params} />
    </Suspense>
  );
}
