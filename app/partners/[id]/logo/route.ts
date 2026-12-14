import { getPartnerLogo } from "@/features/partners/server/partners";

export async function GET(_request: Request, { params }: RouteContext<"/partners/[id]/logo">) {
  const { id } = await params;
  const file = await getPartnerLogo(id);
  if (!file) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(file.logo), {
    headers: {
      "Content-Type": file.type,
      // The link changes with the picture.
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "default-src 'none'; sandbox",
    },
  });
}
