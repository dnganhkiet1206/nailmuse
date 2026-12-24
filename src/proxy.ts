import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * Edge guard for API routes:
 * - CSRF: mutations must be same-origin (Origin/Sec-Fetch-Site) and JSON.
 *   SameSite=Lax alone leaves login CSRF and same-site subdomain attacks.
 * - Application-layer flood control: coarse per-IP ceilings so a single
 *   source cannot hammer the app; finer per-account limits live in routes.
 * The Stripe webhook is exempt from CSRF checks (it is signature-verified
 * and Stripe sends no Origin) but still gets the flood ceiling.
 */

const buckets = new Map<string, { count: number; resetAt: number }>();

const BUCKET_MAX = 20000;
const JSON_BODY_MAX = 1_000_000;
const MULTIPART_BODY_MAX = 9_000_000; // 8MB photo + multipart overhead

function limited(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  const b = buckets.get(key);
  if (!b || b.resetAt <= now) {
    // Hard cap even when every bucket is still live: many source IPs in one
    // minute must not grow this map without bound. Evict oldest-inserted.
    if (!b && buckets.size >= BUCKET_MAX) {
      for (const [k, v] of buckets) {
        if (v.resetAt <= now) buckets.delete(k);
        if (buckets.size < BUCKET_MAX) break;
      }
      // Fail closed for brand-new keys: minting attacker keys must never
      // evict a live bucket and reset a victim's limit.
      if (buckets.size >= BUCKET_MAX) return true;
    }
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return false;
  }
  b.count += 1;
  return b.count > limit;
}

function clientKey(req: NextRequest): string {
  // Must match trustProxyHeaders() in src/lib/ratelimit.ts exactly:
  // TRUST_PROXY=0/false must NOT enable header trust (any non-empty string
  // is truthy), and Vercel (which overwrites X-Forwarded-For) counts as a
  // trusted proxy — otherwise every visitor shares the "local" flood
  // bucket and the whole site rate-limits itself at 600 req/min.
  if (process.env.VERCEL === "1" || process.env.TRUST_PROXY === "1") {
    const hops = Math.max(1, Number(process.env.TRUST_PROXY_HOPS || 1) || 1);
    const xff = (req.headers.get("x-forwarded-for") || "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    if (xff.length) return xff[Math.max(0, xff.length - hops)];
    const realIp = req.headers.get("x-real-ip")?.trim();
    if (realIp) return realIp;
  }
  return "local";
}

export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const method = req.method.toUpperCase();
  const ip = clientKey(req);

  if (!pathname.startsWith("/api/")) {
    // Public tracking/card/join pages: coarse per-IP flood ceiling.
    if (limited(`pub:${ip}`, 300, 60_000)) {
      return NextResponse.json(
        { error: "rate_limited", message: "Too many requests. Slow down." },
        { status: 429, headers: { "Retry-After": "60" } },
      );
    }
    return NextResponse.next();
  }
  if (limited(`api:${ip}`, 600, 60_000)) {
    return NextResponse.json(
      { error: "rate_limited", message: "Too many requests. Slow down." },
      { status: 429, headers: { "Retry-After": "60" } },
    );
  }

  const isMutation = ["POST", "PUT", "PATCH", "DELETE"].includes(method);
  if (!isMutation) return NextResponse.next();

  if (limited(`mut:${ip}`, 180, 60_000)) {
    return NextResponse.json(
      { error: "rate_limited", message: "Too many requests. Slow down." },
      { status: 429, headers: { "Retry-After": "60" } },
    );
  }

  const declaredLength = Number(req.headers.get("content-length") || 0);
  const multipartPath =
    pathname === "/api/publish/media" ||
    pathname === "/api/generate/photo/convert";
  if (
    Number.isFinite(declaredLength) &&
    declaredLength > (multipartPath ? MULTIPART_BODY_MAX : JSON_BODY_MAX)
  ) {
    return NextResponse.json(
      { error: "payload_too_large", message: "Request body is too large." },
      { status: 413 },
    );
  }

  if (pathname === "/api/billing/webhook") return NextResponse.next();
  // Cron runner: secret-header verified in the route, no browser Origin.
  if (pathname === "/api/internal/publish-cron") return NextResponse.next();

  const fetchSite = req.headers.get("sec-fetch-site");
  if (fetchSite && fetchSite !== "same-origin" && fetchSite !== "none") {
    return NextResponse.json(
      { error: "forbidden", message: "Cross-site request blocked." },
      { status: 403 },
    );
  }
  const origin = req.headers.get("origin");
  if (origin) {
    let originHost = "";
    try {
      originHost = new URL(origin).host;
    } catch {
      originHost = "";
    }
    if (!originHost || originHost !== req.headers.get("host")) {
      return NextResponse.json(
        { error: "forbidden", message: "Cross-site request blocked." },
        { status: 403 },
      );
    }
  }

  const contentLength = Number(req.headers.get("content-length") || 0);
  if (contentLength > 0 && method !== "DELETE") {
    const type = (req.headers.get("content-type") || "").toLowerCase();
    const multipartOk =
      pathname === "/api/publish/media" || pathname === "/api/generate/photo/convert";
    if (!type.includes("application/json") && !(multipartOk && type.includes("multipart/form-data"))) {
      return NextResponse.json(
        { error: "unsupported_media_type", message: "Expected JSON." },
        { status: 415 },
      );
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/api/:path*", "/r/:path*", "/card/:path*", "/join/:path*"],
};
