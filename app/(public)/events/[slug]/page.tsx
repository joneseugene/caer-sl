import type { Metadata } from "next";
import { EventPage } from "@/features/events/event-page";
import { getShownEvent } from "@/features/events/server/events";

type Props = PageProps<"/events/[slug]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const event = await getShownEvent((await params).slug);
  return event ? { title: event.title, description: event.summary } : { title: "Event" };
}

export default function Page({ params }: Props) {
  return <EventPage params={params} />;
}
