import { Card } from "@/components/ui";
import { getRecentResponses } from "../server/queries";
import { AdminPageHeader } from "./page-header";

const dateFormat = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short" });

export async function ResponsesTable() {
  const rows = await getRecentResponses();
  return (
    <>
      <AdminPageHeader title="Responses" description="Newest first. Respondents' emails are never stored." />
      <Card className="overflow-x-auto p-0">
        {rows.length === 0 ? (
          <p className="p-6 text-muted">No responses yet. They appear here as people submit the survey.</p>
        ) : (
          <table className="w-full min-w-[560px] text-left text-[15px]">
            <thead className="border-b border-line text-sm text-muted">
              <tr>
                <th className="px-5 py-3 font-semibold">Reference</th>
                <th className="px-5 py-3 font-semibold">Section</th>
                <th className="px-5 py-3 font-semibold">Submitted</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className="border-b border-line last:border-0">
                  <td className="px-5 py-3 font-mono text-sm">{r.id.slice(0, 8)}</td>
                  <td className="px-5 py-3">{r.section ? `${r.section.letter}. ${r.section.title}` : "Unknown"}</td>
                  <td className="px-5 py-3 text-muted">{dateFormat.format(r.submittedAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>
    </>
  );
}
