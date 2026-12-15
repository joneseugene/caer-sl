import Link from "next/link";
import { notFound } from "next/navigation";
import { ButtonLink, Icon } from "@/components/ui";
import { routes } from "@/config/routes";
import { requireAdmin } from "@/features/auth/server";
import { isUuid } from "@/lib/validation";
import { PageHeader } from "../shared/page-header";
import { EventForm } from "./event-form";
import { getEvent } from "./server/events";

function BackLink() {
  return (
    <Link href={routes.admin.events} className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-muted hover:text-navy">
      <Icon name="arrowLeft" size={17} /> Past events
    </Link>
  );
}

export async function NewEventPage() {
  await requireAdmin();
  return (
    <>
      <BackLink />
      <PageHeader title="Add an event" description="It shows on the website as soon as you save it, unless you switch that off." />
      <EventForm />
    </>
  );
}

export async function EditEventPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const event = isUuid(id) ? await getEvent(id) : null;
  if (!event) notFound();
  return (
    <>
      <BackLink />
      <PageHeader
        title={event.title}
        description={event.active ? "Shown on the website." : "Hidden from the website."}
        actions={
          event.active && (
            <ButtonLink href={routes.event(event.slug)} target="_blank" variant="outline" size="sm">
              <Icon name="external" size={17} /> View on website
            </ButtonLink>
          )
        }
      />
      {/* A new save starts the form again from what was stored. */}
      <EventForm key={+event.updatedAt} event={event} />
    </>
  );
}
