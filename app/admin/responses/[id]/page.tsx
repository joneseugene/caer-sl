import type { Metadata } from "next";
import { ResponseDetail } from "@/features/admin";

export const metadata: Metadata = { title: "Response" };

export default async function AdminResponsePage({ params }: PageProps<"/admin/responses/[id]">) {
  const { id } = await params;
  return <ResponseDetail id={id} />;
}
