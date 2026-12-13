import type { Metadata } from "next";
import { ResponsesTable } from "@/features/admin";

export const metadata: Metadata = { title: "Responses" };

export default function AdminResponsesPage() {
  return <ResponsesTable />;
}
