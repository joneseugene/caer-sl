import Link from "next/link";
import { notFound } from "next/navigation";
import { ButtonLink, Icon } from "@/components/ui";
import { routes } from "@/config/routes";
import { isSectionKey, sectionDefs } from "@/features/site-content/sections";
import { formatDateTime } from "@/lib/dates";
import { PageHeader } from "../shared/page-header";
import { SectionForm } from "./section-form";
import { getSectionForEditing } from "./server/site-content";

/** The form for one part of the website. */
export async function SectionEditorPage({ params }: { params: Promise<{ section: string }> }) {
  const { section: key } = await params;
  if (!isSectionKey(key)) notFound();
  const def = sectionDefs[key];
  const { content, saved } = await getSectionForEditing(key);
  return (
    <>
      <Link href={routes.admin.website} className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-muted hover:text-navy">
        <Icon name="arrowLeft" size={17} /> Website content
      </Link>
      <PageHeader
        title={def.title}
        description={
          <>
            {def.description}{" "}
            {saved
              ? `Last saved ${formatDateTime(saved.updatedAt)}${saved.updatedBy ? ` by ${saved.updatedBy}` : ""}.`
              : "Showing the starting text."}
          </>
        }
        actions={
          <ButtonLink href={def.href} target="_blank" variant="outline" size="sm">
            <Icon name="external" size={17} /> View on website
          </ButtonLink>
        }
      />
      {/* A new save starts the form again from what was stored. */}
      <SectionForm key={saved ? +saved.updatedAt : "start"} sectionKey={key} initial={content} edited={saved !== null} />
    </>
  );
}
