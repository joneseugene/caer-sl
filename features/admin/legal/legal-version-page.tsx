import Link from "next/link";
import { notFound } from "next/navigation";
import { RichText } from "@/components/rich-text/rich-text";
import { Card, Icon } from "@/components/ui";
import { routes } from "@/config/routes";
import { isLegalKind, legalTitles } from "@/features/legal/documents";
import { formatDateTime } from "@/lib/dates";
import { PageHeader } from "../shared/page-header";
import { getLegalVersion } from "./server/documents";

/** A published version, word for word. */
export async function LegalVersionPage({ params }: { params: Promise<{ kind: string; version: string }> }) {
  const { kind, version } = await params;
  const published = isLegalKind(kind) && (await getLegalVersion(kind, Number(version)));
  if (!published) notFound();
  return (
    <>
      <Link
        href={routes.admin.legalDocument(kind)}
        className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-muted hover:text-navy"
      >
        <Icon name="arrowLeft" size={17} /> {legalTitles[kind]}
      </Link>
      <PageHeader title={`${legalTitles[kind]}, version ${version}`} description={`Published ${formatDateTime(published.publishedAt)}`} />
      <Card padding="none" className="px-5 py-7 sm:px-8">
        <RichText doc={published.content} className="mx-auto max-w-[756px]" />
      </Card>
    </>
  );
}
