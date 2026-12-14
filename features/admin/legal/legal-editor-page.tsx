import Link from "next/link";
import { notFound } from "next/navigation";
import { ButtonLink, Card, Icon } from "@/components/ui";
import { routes } from "@/config/routes";
import { isLegalKind, legalTitles, type LegalKind } from "@/features/legal/documents";
import { formatDateTime } from "@/lib/dates";
import { PageHeader } from "../shared/page-header";
import { LegalEditor } from "./legal-editor";
import { getLegalDocument, type VersionSummary } from "./server/documents";

/** Writes and publishes one document. */
export async function LegalEditorPage({ params }: { params: Promise<{ kind: string }> }) {
  const { kind } = await params;
  if (!isLegalKind(kind)) notFound();
  const { versions, working } = await getLegalDocument(kind);
  const current = versions[0];
  return (
    <>
      <Link href={routes.admin.legal} className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-muted hover:text-navy">
        <Icon name="arrowLeft" size={17} /> Terms &amp; privacy
      </Link>
      <PageHeader
        title={legalTitles[kind]}
        description={current ? `Version ${current.version} is live.` : "Not published yet, so people aren't asked to agree to it."}
        actions={
          current && (
            <ButtonLink href={routes.legal[kind]} target="_blank" variant="outline" size="sm">
              <Icon name="external" size={17} /> View page
            </ButtonLink>
          )
        }
      />
      <LegalEditor key={kind} kind={kind} working={working} liveVersion={current?.version ?? 0} />
      {versions.length > 0 && <Versions kind={kind} versions={versions} />}
    </>
  );
}

function Versions({ kind, versions }: { kind: LegalKind; versions: VersionSummary[] }) {
  return (
    <Card padding="none" className="mt-6">
      <div className="border-b border-line px-5 py-4">
        <h2 className="text-base font-semibold">Published versions</h2>
        <p className="mt-0.5 text-sm text-muted">These never change, so you can always show what someone agreed to.</p>
      </div>
      <ul className="divide-y divide-line">
        {versions.map((v, i) => (
          <li key={v.version} className="flex flex-wrap items-center gap-x-6 gap-y-1 px-5 py-3.5 text-[15px]">
            <span className="min-w-0 flex-1 basis-60">
              <span className="font-semibold">
                Version {v.version}
                {i === 0 && " (live)"}
              </span>
              <span className="block text-sm text-muted">
                {formatDateTime(v.publishedAt)}
                {v.publishedBy && ` by ${v.publishedBy}`}
              </span>
            </span>
            <span className="text-sm text-muted">
              {v.agreed.toLocaleString("en-GB")} {v.agreed === 1 ? "person" : "people"} agreed
            </span>
            <Link href={routes.admin.legalVersion(kind, v.version)} className="text-sm font-semibold text-blue hover:underline">
              Read<span className="sr-only"> version {v.version}</span>
            </Link>
          </li>
        ))}
      </ul>
    </Card>
  );
}
