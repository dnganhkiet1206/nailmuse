import { getLoyaltyCardByToken } from "@/lib/db";

/**
 * Per-card web app manifest so "Add to Home Screen" saves THIS client's
 * points card (start_url carries her token), not the owner app. The
 * token is unguessable and only its hash is stored server-side.
 */
export async function GET(
  _req: Request,
  { params }: { params: Promise<{ token: string }> },
) {
  const { token } = await params;
  const card = getLoyaltyCardByToken(token);
  if (!card) return new Response("Not found", { status: 404 });
  const salon = card.salonName || "Salon";
  return Response.json(
    {
      name: `${salon} — Points Card`,
      short_name: "Points Card",
      description: `Your loyalty points at ${salon}.`,
      start_url: `/card/${token}`,
      scope: "/card/",
      display: "standalone",
      background_color: "#160d12",
      theme_color: "#171310",
      icons: [
        { src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
        { src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "maskable" },
      ],
    },
    {
      headers: {
        "Content-Type": "application/manifest+json",
        "Cache-Control": "private, no-store",
        "Referrer-Policy": "no-referrer",
      },
    },
  );
}
