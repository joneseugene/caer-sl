import { getEventImage } from "@/features/events/server/events";

export async function GET(_request: Request, { params }: RouteContext<"/event-images/[id]">) {
  const { id } = await params;
  const file = await getEventImage(id);
  if (!file) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(file.image), {
    headers: {
      "Content-Type": file.type,
      // The link changes with the picture.
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "default-src 'none'; sandbox",
    },
  });
}
