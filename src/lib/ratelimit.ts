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
  // Probabilistic: a full scan on every request would let an attacker turn
  // the limiter itself into a CPU amplifier by minting many buckets.
  if (store.size > 5000 && Math.random() < 0.01) {
    for (const [k, b] of store) {
      if (b.resetAt <= now) store.delete(k);
    }
  }

  const existing = store.get(key);
  if ((!existing || existing.resetAt <= now) && store.size >= 20000) {
    // Never evict a live bucket: minting attacker keys must not reset
    // login/signup limits. Sweep expired once; if still full, fail
    // closed for brand-new keys while existing buckets keep working.
    for (const [k, b] of store) {
      if (b.resetAt <= now) store.delete(k);
    }
    if (store.size >= 20000 && !store.has(key)) {
      return { ok: false, retryAfterSec: 60 };
    }
  }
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
    // Take the address added by our own proxy (counting from the right),
    // not the leftmost value a client can spoof. TRUST_PROXY_HOPS = number
    // of trusted proxies in front of the app (default 1).
    const hops = Math.max(1, Number(process.env.TRUST_PROXY_HOPS || 1) || 1);
    const parts = forwarded.split(",").map((part) => part.trim()).filter(Boolean);
    const ip = parts[parts.length - hops];
    if (ip) return ip;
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

const globalForGenLock = globalThis as unknown as {
  __nmGenerationLocks?: Set<number>;
};

/**
 * One in-flight generation per user. Without this, parallel requests all
 * pass the usage check before any of them is charged, multiplying AI cost.
 * Returns a release function, or null if a generation is already running.
 */
export function acquireGenerationLock(userId: number): (() => void) | null {
  if (!globalForGenLock.__nmGenerationLocks) {
    globalForGenLock.__nmGenerationLocks = new Set();
  }
  const locks = globalForGenLock.__nmGenerationLocks;
  if (locks.has(userId)) return null;
  locks.add(userId);
  return () => locks.delete(userId);
}
