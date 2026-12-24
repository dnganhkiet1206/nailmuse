import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { handleAddressSearch } from "@/lib/addressSearch";

// Authenticated server proxy to Photon/OpenStreetMap. The upstream host is
// fixed by PHOTON_BASE_URL (validated in lib/address.ts); request input can
// only ever be the search text, never a URL/host (anti-SSRF).
export async function GET(req: Request) {
  const user = await getCurrentUser();
  const q = new URL(req.url).searchParams.get("q");
  const outcome = await handleAddressSearch(user?.id ?? null, q);
  return NextResponse.json(outcome.body, {
    status: outcome.status,
    headers: {
      "Cache-Control": "private, no-store",
      ...(outcome.retryAfterSec
        ? { "Retry-After": String(outcome.retryAfterSec) }
        : {}),
    },
  });
}
