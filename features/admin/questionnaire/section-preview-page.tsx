import { notFound } from "next/navigation";
import { Card, EmptyState } from "@/components/ui";
import { routes } from "@/config/routes";
import { SectionForm } from "@/features/survey";
import { openSurvey } from "@/features/survey/questionnaire";
import { PageHeader } from "../shared/page-header";
import { BackLink } from "./section-builder-page";
import { getSectionForEditing } from "./server/queries";

/** The section's form as respondents see it, even before it is active. Nothing is saved. */
export async function SectionPreviewPage({ params }: { params: Promise<{ section: string }> }) {
  const found = await getSectionForEditing((await params).section);
  if (!found) notFound();
  const [section] = openSurvey([{ ...found.section, active: true }]);
  return (
    <>
      <BackLink href={routes.admin.section(section.slug)}>{section.title}</BackLink>
      <PageHeader title="Preview" description="Try the form as a respondent. Nothing is saved or sent." />
      <div className="max-w-[880px]">
        {section.parts.length ? (
          <SectionForm section={section} preview email="name@example.com" />
        ) : (
          <Card padding="none">
            <EmptyState icon="list" title="No active questions yet">
              Add a question first.
            </EmptyState>
          </Card>
        )}
      </div>
    </>
  );
}
