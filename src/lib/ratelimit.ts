interface Bucket {
  count: number;
  resetAt: number;
}

const globalForLimit = globalThis as unknown as {
  __nmRateBuckets?: Map<string, Bucket>;
};

function buckets(): Map<string, Bucket> {
  if (!globalForLimit.__nmRateBuckets) {
    globalForLimit.__nmRateBuckets = new Map();
  }
  return globalForLimit.__nmRateBuckets;
}

export interface RateLimitResult {
  ok: boolean;
  retryAfterSec: number;
}

/**
 * Small in-memory fixed-window rate limiter. Good enough for a single-process
 * prototype; use a shared store (Redis/Upstash) when running multiple instances.
 */
export function checkRateLimit(
  key: string,
  limit: number,
  windowMs: number,
): RateLimitResult {
  const store = buckets();
  const now = Date.now();

  // Opportunistically drop expired buckets so the map cannot grow forever.
  if (store.size > 5000) {
    for (const [k, b] of store) {
      if (b.resetAt <= now) store.delete(k);
    }
  }

  const existing = store.get(key);
  if (!existing || existing.resetAt <= now) {
    store.set(key, { count: 1, resetAt: now + windowMs });
    return { ok: true, retryAfterSec: 0 };
  }

  existing.count += 1;
  if (existing.count > limit) {
    return {
      ok: false,
      retryAfterSec: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
    };
  }
  return { ok: true, retryAfterSec: 0 };
}

/**
 * Only trust forwarding headers when something reliable in front of the app
 * sets them. Vercel overwrites X-Forwarded-For; behind a self-hosted reverse
 * proxy set TRUST_PROXY=1. Without that, a client could spoof the header and
 * dodge per-IP limits, so every request shares the "local" bucket instead.
 */
function trustProxyHeaders(): boolean {
  return process.env.VERCEL === "1" || process.env.TRUST_PROXY === "1";
}

export function clientIp(req: Request): string {
  if (!trustProxyHeaders()) return "local";
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return req.headers.get("x-real-ip")?.trim() || "local";
}

export function rateLimitResponse(retryAfterSec: number): Response {
  return Response.json(
    {
      error: "rate_limited",
      message: "Too many attempts. Please wait a few minutes and try again.",
    },
    {
      status: 429,
      headers: { "Retry-After": String(retryAfterSec) },
    },
  );
}
