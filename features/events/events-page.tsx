import { Suspense } from "react";
import { Container, EmptyState, Skeleton } from "@/components/ui";
import { getSiteContent } from "@/features/site-content/server/site-content";
import { EventCard } from "./event-card";
import { listShownEvents } from "./server/events";

/** Every event shown on the website, newest first. */
export function EventsPage() {
  return (
    <Container className="flex flex-col gap-10 pb-18 pt-14">
      <Suspense fallback={<EventsSkeleton />}>
        <EventList />
      </Suspense>
    </Container>
  );
}

async function EventList() {
  const [events, { heading, intro }] = await Promise.all([listShownEvents(), getSiteContent("events")]);
  return (
    <>
      <header className="flex max-w-[720px] flex-col gap-3">
        <h1 className="text-balance font-serif text-[clamp(34px,4.4vw,48px)] font-semibold leading-[1.12]">{heading}</h1>
        {intro && <p className="text-lg text-muted">{intro}</p>}
      </header>
      {events.length ? (
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {events.map((event) => (
            <li key={event.id}>
              <EventCard event={event} />
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState icon="calendar" title="No events yet">
          Check back soon.
        </EmptyState>
      )}
    </>
  );
}

function EventsSkeleton() {
  return (
    <div role="status" className="flex flex-col gap-10">
      <span className="sr-only">Loading…</span>
      <Skeleton className="h-14 max-w-[420px]" />
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 3 }, (_, i) => (
          <Skeleton key={i} className="h-96" />
        ))}
      </div>
    </div>
  );
}
