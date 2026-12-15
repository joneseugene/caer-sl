import { getTeamPhoto } from "@/features/team/server/team";
import { getTestimonialPhoto } from "@/features/testimonials/server/testimonials";

const readers = { team: getTeamPhoto, testimonials: getTestimonialPhoto };

export async function GET(_request: Request, { params }: RouteContext<"/photos/[kind]/[id]">) {
  const { kind, id } = await params;
  const read = Object.hasOwn(readers, kind) ? readers[kind as keyof typeof readers] : null;
  const file = read && (await read(id));
  if (!file) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(file.photo), {
    headers: {
      "Content-Type": file.type,
      // The link changes with the photo.
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "default-src 'none'; sandbox",
    },
  });
}
