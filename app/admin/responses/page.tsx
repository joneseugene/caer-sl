import type { Metadata } from "next";
import { ResponsesTable } from "@/features/admin";

export const metadata: Metadata = { title: "Responses" };

export default async function AdminResponsesPage({ searchParams }: PageProps<"/admin/responses">) {
  const { section } = await searchParams;
  return <ResponsesTable section={typeof section === "string" ? section : undefined} />;
}
