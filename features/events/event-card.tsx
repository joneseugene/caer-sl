import Link from "next/link";
import { Icon } from "@/components/ui";
import { routes } from "@/config/routes";
import { formatPeriod } from "@/lib/dates";
import { EventImage } from "./event-image";
import type { PublicEvent } from "./server/events";

/** An event in a list. The whole card opens the event. */
export function EventCard({ event }: { event: PublicEvent }) {
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-xl border border-line bg-white transition-colors hover:border-line-input">
      <EventImage event={event} className="aspect-[16/10] w-full" />
      {/* Three sizes: 14px for the details and the action, 16px for the summary, 20px for the title. */}
      <div className="flex flex-1 flex-col gap-3 p-6">
        <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm font-medium leading-snug">
          <span className="inline-flex items-center gap-1.5 text-blue">
            <Icon name="calendar" size={16} className="shrink-0" />
            {formatPeriod(event.startsOn, event.endsOn)}
          </span>
          {event.location && (
            <span className="inline-flex min-w-0 items-center gap-1.5 text-muted">
              <Icon name="pin" size={16} className="shrink-0" />
              <span className="truncate">{event.location}</span>
            </span>
          )}
        </p>
        <h3 className="line-clamp-2 text-xl font-bold leading-snug tracking-tight">
          {/* The link covers the card. */}
          <Link
            href={routes.event(event.slug)}
            className="after:absolute after:inset-0 group-hover:underline focus-visible:outline-none after:focus-visible:rounded-xl after:focus-visible:outline-3 after:focus-visible:outline-blue"
          >
            {event.title}
          </Link>
        </h3>
        <p className="line-clamp-3 text-base leading-relaxed text-muted">{event.summary}</p>
        {/* The card is already the link; this only says so. A footer row like the team cards', at the same place on every card. */}
        <span
          aria-hidden="true"
          className="mt-auto flex items-center gap-1.5 border-t border-line pt-4 text-sm font-semibold text-blue"
        >
          Read more <Icon name="arrowRight" size={16} className="transition-transform group-hover:translate-x-0.5" />
        </span>
      </div>
    </article>
  );
}
