import Image from "next/image";
import { Icon } from "@/components/ui";
import { routes } from "@/config/routes";
import { cn } from "@/lib/cn";

type EventImageProps = {
  event: { id: string; hasImage: boolean; imageAlt: string | null; updatedAt: Date };
  className?: string;
  /** Load it first: the picture at the top of a page. */
  priority?: boolean;
};

/** The event's picture, filling the size `className` gives. Without one, a plain tile in the site's colours. */
export function EventImage({ event, className, priority }: EventImageProps) {
  return (
    <span className={cn("relative block overflow-hidden bg-navy", className)}>
      {event.hasImage ? (
        <Image
          src={routes.eventImage(event.id, +event.updatedAt)}
          alt={event.imageAlt ?? ""}
          fill
          unoptimized
          priority={priority}
          // People in event photos are usually in the upper part, so crop more from the bottom.
          className="object-cover object-[50%_35%]"
        />
      ) : (
        <span aria-hidden="true" className="flex size-full items-center justify-center text-yellow">
          <Icon name="calendar" size={40} strokeWidth={1.4} />
        </span>
      )}
    </span>
  );
}
