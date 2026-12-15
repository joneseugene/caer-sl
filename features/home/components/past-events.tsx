import { ButtonLink, Container, EmptyState, Icon, SectionHeading } from "@/components/ui";
import { routes } from "@/config/routes";
import { EventCard } from "@/features/events/event-card";
import { listShownEvents } from "@/features/events/server/events";
import { getSiteContent } from "@/features/site-content/server/site-content";

const SHOWN = 3;

/** The latest events. The header links here, so it stays with a note while there are none. */
export async function PastEvents() {
  const [events, { heading, intro }] = await Promise.all([listShownEvents(), getSiteContent("events")]);
  return (
    <section id="events" className="border-t border-line">
      <Container className="flex flex-col gap-8 py-14 md:py-18">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex max-w-[640px] flex-col gap-2">
            <SectionHeading>{heading}</SectionHeading>
            {intro && <p className="text-muted">{intro}</p>}
          </div>
          {events.length > SHOWN && (
            <ButtonLink href={routes.events} variant="outline" size="sm">
              See all {events.length} events <Icon name="arrowRight" size={18} />
            </ButtonLink>
          )}
        </div>
        {events.length ? (
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {events.slice(0, SHOWN).map((event) => (
              <li key={event.id}>
                <EventCard event={event} />
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState icon="calendar" title="Our events will be here soon" />
        )}
      </Container>
    </section>
  );
}
