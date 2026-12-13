import { exportSectionCsv } from "@/features/admin/server/export";

export async function GET(request: Request) {
  const section = new URL(request.url).searchParams.get("section") ?? "";
  const file = await exportSectionCsv(section);
  if (!file) return new Response("Unknown section", { status: 404 });
  return new Response(file.csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${file.filename}"`,
      "Cache-Control": "no-store",
    },
  });
}
