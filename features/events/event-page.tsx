import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { RichText } from "@/components/rich-text/rich-text";
import { ButtonLink, Container, Icon, Skeleton } from "@/components/ui";
import { routes } from "@/config/routes";
import { formatPeriod } from "@/lib/dates";
import { richTextWords } from "@/lib/rich-text";
import { EventImage } from "./event-image";
import { getShownEvent } from "./server/events";

/** One event's page. */
export function EventPage({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <Container className="flex max-w-[880px] flex-col gap-8 pb-18 pt-10">
      <Link href={routes.events} className="inline-flex items-center gap-2 self-start text-[15px] font-medium text-muted hover:text-navy">
        <Icon name="arrowLeft" size={18} /> All events
      </Link>
      <Suspense fallback={<EventSkeleton />}>
        <EventStory params={params} />
      </Suspense>
    </Container>
  );
}

async function EventStory({ params }: { params: Promise<{ slug: string }> }) {
  const event = await getShownEvent((await params).slug);
  if (!event) notFound();
  const hasDetails = richTextWords(event.details).trim().length > 0;
  return (
    <article className="flex flex-col gap-8">
      <header className="flex flex-col gap-4">
        <p className="flex flex-wrap gap-x-5 gap-y-1 text-[15px] font-semibold text-blue">
          <span className="inline-flex items-center gap-1.5">
            <Icon name="calendar" size={18} />
            {formatPeriod(event.startsOn, event.endsOn)}
          </span>
          {event.location && (
            <span className="inline-flex items-center gap-1.5 font-medium text-muted">
              <Icon name="pin" size={18} />
              {event.location}
            </span>
          )}
        </p>
        <h1 className="text-balance font-serif text-[clamp(32px,4.4vw,46px)] font-semibold leading-[1.12]">{event.title}</h1>
        <p className="text-lg leading-relaxed text-muted">{event.summary}</p>
      </header>
      {event.hasImage && <EventImage event={event} priority className="aspect-[16/9] w-full rounded-xl" />}
      {hasDetails && <RichText doc={event.details} />}
      {event.url && (
        <ButtonLink href={event.url} target="_blank" rel="noopener noreferrer" size="lg" className="self-start">
          {event.urlLabel || "Find out more"} <Icon name="external" size={18} />
        </ButtonLink>
      )}
    </article>
  );
}

function EventSkeleton() {
  return (
    <div role="status" className="flex flex-col gap-6">
      <span className="sr-only">Loading…</span>
      <Skeleton className="h-6 w-48" />
      <Skeleton className="h-14 max-w-[560px]" />
      <Skeleton className="aspect-[16/9] w-full" />
    </div>
  );
}
