import Link from "next/link";
import { Badge, ButtonLink, Card, Icon } from "@/components/ui";
import { routes } from "@/config/routes";
import { requireAdmin } from "@/features/auth/server";
import { sectionDefs, sectionKeys } from "@/features/site-content/sections";
import { formatDateTime } from "@/lib/dates";
import { PageHeader } from "../shared/page-header";
import { listSavedSections } from "./server/site-content";

/** Every part of the public website whose wording admins can change. */
export async function WebsitePage() {
  await requireAdmin();
  const saved = await listSavedSections();
  return (
    <>
      <PageHeader
        title="Website content"
        description="The words on the public website, part by part, from the top of the home page down."
        actions={
          <ButtonLink href={routes.home} target="_blank" variant="outline" size="sm">
            <Icon name="external" size={17} /> View website
          </ButtonLink>
        }
      />
      <Card padding="none">
        <ul className="divide-y divide-line">
          {sectionKeys.map((key) => {
            const def = sectionDefs[key];
            const info = saved[key];
            return (
              <li key={key} className="flex flex-wrap items-center gap-x-6 gap-y-2 px-5 py-4">
                <div className="min-w-0 flex-1 basis-72">
                  <h2 className="font-semibold">
                    <Link href={routes.admin.websiteSection(key)} className="hover:underline">
                      {def.title}
                    </Link>
                  </h2>
                  <p className="text-sm text-muted">{def.description}</p>
                </div>
                <div className="flex flex-col items-start gap-0.5 text-sm sm:w-56">
                  <Badge tone={info ? "blue" : "neutral"}>{info ? "Edited" : "Starting text"}</Badge>
                  {info && (
                    <span className="text-muted">
                      {formatDateTime(info.updatedAt)}
                      {info.updatedBy && ` by ${info.updatedBy}`}
                    </span>
                  )}
                </div>
                <ButtonLink href={routes.admin.websiteSection(key)} variant="outline" size="sm">
                  <Icon name="edit" size={18} /> Edit<span className="sr-only"> {def.title}</span>
                </ButtonLink>
              </li>
            );
          })}
        </ul>
      </Card>
      <p className="mt-4 text-sm text-muted">
        Past events, partners, and terms &amp; privacy have their own pages in the menu. Survey wording is in Surveys and Questionnaire.
      </p>
    </>
  );
}
