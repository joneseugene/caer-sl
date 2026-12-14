import type { Metadata } from "next";
import { Suspense } from "react";
import { PageSkeleton, UsersPage } from "@/features/admin";

export const metadata: Metadata = { title: "Users" };

export default function Page({ searchParams }: PageProps<"/admin/users">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <UsersPage searchParams={searchParams} />
    </Suspense>
  );
}
