import { notFound } from "next/navigation";
import { Suspense } from "react";
import { RichText } from "@/components/rich-text/rich-text";
import { Container, Skeleton } from "@/components/ui";
import { formatDate } from "@/lib/dates";
import { legalTitles, type LegalKind } from "./documents";
import { getCurrentDocument } from "./server/legal";

/** The public page of one document, in its published version. */
export function LegalPage({ kind }: { kind: LegalKind }) {
  return (
    <Container className="flex max-w-[820px] flex-col gap-8 pb-18 pt-14">
      <Suspense
        fallback={
          <div role="status" className="flex flex-col gap-8">
            <span className="sr-only">Loading…</span>
            <Skeleton className="h-20 max-w-[480px]" />
            <Skeleton className="h-96" />
          </div>
        }
      >
        <Document kind={kind} />
      </Suspense>
    </Container>
  );
}

async function Document({ kind }: { kind: LegalKind }) {
  const document = await getCurrentDocument(kind);
  if (!document) notFound();
  return (
    <>
      <header className="flex flex-col gap-3 border-b border-line pb-6">
        <h1 className="text-balance font-serif text-[clamp(34px,4.4vw,48px)] font-semibold leading-[1.12]">{legalTitles[kind]}</h1>
        <p className="text-[15px] text-muted">
          Version {document.version}, published {formatDate(document.publishedAt)}
        </p>
      </header>
      <RichText doc={document.content} />
    </>
  );
}
