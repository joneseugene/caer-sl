import Link from "next/link";
import { routes } from "@/config/routes";
import { Card, buttonClasses } from "@/components/ui";
import { getSection, surveySections } from "@/features/survey";
import { cn } from "@/lib/cn";
import { getRecentResponses } from "../server/queries";
import { AdminPageHeader } from "./page-header";

const dateFormat = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short" });

export async function ResponsesTable({ section }: { section?: string }) {
  const active = section ? getSection(section) : undefined;
  const rows = await getRecentResponses({ section: active?.slug });

  return (
    <>
      <AdminPageHeader
        title="Responses"
        description="Newest first. Respondents' emails are never stored."
        actions={
          active && (
            <a href={routes.admin.exportCsv(active.slug)} className={buttonClasses({ variant: "outline" })}>
              Download Section {active.letter} as CSV
            </a>
          )
        }
      />
      <nav aria-label="Filter by section" className="mb-5 flex flex-wrap gap-2">
        <FilterLink href={routes.admin.responsesFor()} active={!active}>All</FilterLink>
        {surveySections.map((s) => (
          <FilterLink key={s.slug} href={routes.admin.responsesFor(s.slug)} active={active?.slug === s.slug}>
            {s.letter}. {s.title.split(" ")[0]}
          </FilterLink>
        ))}
      </nav>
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
                <tr key={r.id} className="border-b border-line last:border-0 hover:bg-surface">
                  <td className="px-5 py-3">
                    <Link href={routes.admin.response(r.id)} className="font-mono text-sm font-semibold text-brand-green hover:underline">
                      {r.id.slice(0, 8)}
                    </Link>
                  </td>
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

function FilterLink({ href, active, children }: { href: string; active: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "rounded-full border px-3.5 py-1.5 text-sm font-medium",
        active ? "border-navy bg-navy text-white" : "border-line-strong bg-white hover:border-navy",
      )}
    >
      {children}
    </Link>
  );
}
