import { Alert, Badge, ButtonLink, Card, Icon } from "@/components/ui";
import { routes } from "@/config/routes";
import { legalTitles } from "@/features/legal/documents";
import { formatDate, formatDateTime } from "@/lib/dates";
import { PageHeader } from "../shared/page-header";
import { listLegalSummaries } from "./server/documents";

type Summary = Awaited<ReturnType<typeof listLegalSummaries>>[number];

/** The Terms & Conditions and the Privacy Policy, and whether they are live. */
export async function LegalListPage() {
  const documents = await listLegalSummaries();
  const missing = documents.filter((d) => !d.current).map((d) => legalTitles[d.kind]);
  return (
    <>
      <PageHeader title="Terms & privacy" description="What people must agree to before they begin a survey." />
      {missing.length > 0 && (
        <div className="mb-4">
          <Alert tone="error">
            People aren&apos;t asked to agree to the {missing.join(" or the ")} yet. Check the text, then publish it.
          </Alert>
        </div>
      )}
      <ul className="grid gap-4 xl:grid-cols-2">
        {documents.map((d) => (
          <DocumentCard key={d.kind} document={d} />
        ))}
      </ul>
    </>
  );
}

function DocumentCard({ document: { kind, current, draftSavedAt } }: { document: Summary }) {
  const facts = [
    { label: "Live version", value: current ? `Version ${current.version}` : "None" },
    { label: "Published", value: current ? formatDate(current.publishedAt) : "Not yet" },
    { label: "Agreed to it", value: current ? `${current.agreed.toLocaleString("en-GB")} ${current.agreed === 1 ? "person" : "people"}` : "Nobody yet" },
  ];
  return (
    <li>
      <Card padding="none" className="flex h-full flex-col">
        <div className="flex items-start gap-3.5 p-5">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-yellow-soft">
            <Icon name={kind === "privacy" ? "lock" : "clipboard"} size={22} />
          </span>
          <div className="min-w-0 flex-1">
            <h2 className="text-lg font-semibold leading-snug">{legalTitles[kind]}</h2>
            <p className="mt-0.5 text-sm text-muted">
              {draftSavedAt ? `Unpublished changes, saved ${formatDateTime(draftSavedAt)}` : current ? "No unpublished changes" : "A starting text is ready for you to check"}
            </p>
          </div>
          <Badge tone={current ? "blue" : "yellow"}>{current ? "Live" : "Not published"}</Badge>
        </div>
        <dl className="grid grid-cols-2 gap-x-4 gap-y-3 border-t border-line px-5 py-4 text-sm sm:grid-cols-3">
          {facts.map((f) => (
            <div key={f.label}>
              <dt className="text-muted">{f.label}</dt>
              <dd className="font-medium">{f.value}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-auto flex flex-wrap gap-2 border-t border-line p-3">
          <ButtonLink href={routes.admin.legalDocument(kind)} size="sm">
            <Icon name="edit" size={18} /> {current ? "Edit" : "Check and publish"}
          </ButtonLink>
          {current && (
            <ButtonLink href={routes.legal[kind]} target="_blank" variant="outline" size="sm">
              <Icon name="external" size={17} /> View page
            </ButtonLink>
          )}
        </div>
      </Card>
    </li>
  );
}
