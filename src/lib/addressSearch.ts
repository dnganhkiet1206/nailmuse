/**
 * Server-side address search proxy logic (Photon/OpenStreetMap).
 *
 * The browser never talks to Photon directly: this keeps the upstream host
 * fixed by operator env (anti-SSRF), lets us rate-limit per user + globally
 * (the public Photon instance is fair-use, throttled, no SLA), cache repeat
 * queries, and attach ODbL attribution. Dependencies are injectable so the
 * pentest/unit suite can mock the upstream without network.
 */
import { createHash } from "node:crypto";
import {
  addressesEqual,
  buildPhotonUrl,
  finalizeSuggestions,
  normalizeAddressQuery,
  validatePhotonBaseUrl,
  type AddressSuggestion,
  type SalonAddress,
} from "./address.ts";
import { checkRateLimit } from "./ratelimit.ts";

export const ADDRESS_CACHE_TTL_MS = 10 * 60 * 1000;
export const ADDRESS_CACHE_MAX = 500;
export const ADDRESS_USER_LIMIT = 20; // per minute, search-as-you-type (debounced)
export const ADDRESS_GLOBAL_LIMIT = 240; // per minute, protects fair-use upstream
export const ADDRESS_RATE_WINDOW_MS = 60 * 1000;
export const ADDRESS_UPSTREAM_TIMEOUT_MS = 3500;
export const ADDRESS_UPSTREAM_MAX_BYTES = 512 * 1024;
export const ADDRESS_ATTRIBUTION = "Address data © OpenStreetMap contributors (ODbL), via Photon";

export interface IssuedSuggestion extends AddressSuggestion {
  /** Opaque id the profile API uses to prove this exact suggestion was issued. */
  suggestionId: string;
}

interface CacheEntry {
  expiresAt: number;
  results: IssuedSuggestion[];
}

interface IssuedEntry {
  expiresAt: number;
  address: SalonAddress;
}

const globalStore = globalThis as unknown as {
  __polishaAddressCache?: Map<string, CacheEntry>;
  __polishaIssuedSuggestions?: Map<string, IssuedEntry>;
};

function cache(): Map<string, CacheEntry> {
  if (!globalStore.__polishaAddressCache) globalStore.__polishaAddressCache = new Map();
  return globalStore.__polishaAddressCache;
}

function issued(): Map<string, IssuedEntry> {
  if (!globalStore.__polishaIssuedSuggestions) globalStore.__polishaIssuedSuggestions = new Map();
  return globalStore.__polishaIssuedSuggestions;
}

export function suggestionIdFor(address: SalonAddress): string {
  const canonical = [
    address.addressLine, address.cityName, address.stateCode,
    address.postalCode, address.countryCode,
    address.latitude ?? "", address.longitude ?? "",
  ].join("|");
  return createHash("sha256").update(`polisha-address:${canonical}`).digest("hex").slice(0, 32);
}

function rememberIssued(results: IssuedSuggestion[], now: number): void {
  const store = issued();
  for (const result of results) {
    store.set(result.suggestionId, {
      expiresAt: now + ADDRESS_CACHE_TTL_MS * 6,
      address: {
        addressLine: result.addressLine,
        cityName: result.cityName,
        stateCode: result.stateCode,
        postalCode: result.postalCode,
        countryCode: result.countryCode,
        latitude: result.latitude,
        longitude: result.longitude,
        addressSource: "osm",
      },
    });
  }
  // Bound memory: drop oldest insertions first (Map preserves order).
  while (store.size > ADDRESS_CACHE_MAX * 4) {
    const oldest = store.keys().next().value;
    if (oldest === undefined) break;
    store.delete(oldest);
  }
}

/**
 * True only when this server recently issued that exact suggestion and the
 * submitted fields still match it byte-for-byte. Anything else (manual
 * edit, forged id, restart, other instance) is honestly "manual".
 */
export function verifyIssuedSuggestion(
  suggestionId: string,
  address: SalonAddress,
  now = Date.now(),
): boolean {
  if (!suggestionId) return false;
  const entry = issued().get(suggestionId);
  if (!entry || entry.expiresAt <= now) return false;
  return addressesEqual(entry.address, address);
}

/** Test hook: clear cache + issued store. */
export function resetAddressSearchState(): void {
  cache().clear();
  issued().clear();
}

export interface AddressSearchDeps {
  fetchImpl?: typeof fetch;
  now?: () => number;
  photonBaseUrl?: string | undefined;
  rateLimit?: (key: string, limit: number, windowMs: number) => { ok: boolean; retryAfterSec: number };
}

export interface AddressSearchOutcome {
  status: number;
  body: Record<string, unknown>;
  retryAfterSec?: number;
}

async function readCappedJson(res: Response): Promise<unknown | null> {
  const declared = Number(res.headers.get("content-length") || 0);
  if (declared > ADDRESS_UPSTREAM_MAX_BYTES) return null;
  if (!res.body) return null;
  const reader = res.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > ADDRESS_UPSTREAM_MAX_BYTES) {
      await reader.cancel().catch(() => undefined);
      return null;
    }
    chunks.push(value);
  }
  try {
    return JSON.parse(Buffer.concat(chunks).toString("utf8")) as unknown;
  } catch {
    return null;
  }
}

/**
 * Handle one address-search request. `userId` null = unauthenticated.
 * Never reflects upstream errors/hosts to the client.
 */
export async function handleAddressSearch(
  userId: number | null,
  rawQuery: string | null,
  deps: AddressSearchDeps = {},
): Promise<AddressSearchOutcome> {
  if (userId === null) {
    return { status: 401, body: { error: "unauthorized", message: "Please log in." } };
  }
  const query = normalizeAddressQuery(rawQuery);
  if (!query) {
    return {
      status: 400,
      body: { error: "invalid_query", message: "Type at least 3 characters to search." },
    };
  }
  const rateLimit = deps.rateLimit ?? checkRateLimit;
  const userLimited = rateLimit(`address-search:${userId}`, ADDRESS_USER_LIMIT, ADDRESS_RATE_WINDOW_MS);
  if (!userLimited.ok) {
    return {
      status: 429,
      body: { error: "rate_limited", message: "Too many searches. Wait a moment and try again." },
      retryAfterSec: userLimited.retryAfterSec,
    };
  }

  const now = (deps.now ?? Date.now)();
  const cacheKey = query.toLowerCase();
  const hit = cache().get(cacheKey);
  if (hit && hit.expiresAt > now) {
    rememberIssued(hit.results, now);
    return {
      status: 200,
      body: { results: hit.results, attribution: ADDRESS_ATTRIBUTION, cached: true },
    };
  }

  // Global cap only counts real upstream calls; cache hits stay free.
  const globalLimited = rateLimit("address-search:global", ADDRESS_GLOBAL_LIMIT, ADDRESS_RATE_WINDOW_MS);
  if (!globalLimited.ok) {
    return {
      status: 429,
      body: { error: "rate_limited", message: "Address search is busy. Wait a moment or type the address manually." },
      retryAfterSec: globalLimited.retryAfterSec,
    };
  }

  const base = validatePhotonBaseUrl(
    deps.photonBaseUrl !== undefined ? deps.photonBaseUrl : process.env.PHOTON_BASE_URL,
  );
  if (!base) {
    return {
      status: 502,
      body: { error: "source_unavailable", message: "Address search is unavailable. Type the address manually." },
    };
  }

  const fetchImpl = deps.fetchImpl ?? fetch;
  let payload: unknown;
  try {
    const res = await fetchImpl(buildPhotonUrl(base, query), {
      headers: {
        Accept: "application/json",
        "User-Agent": "PolishaAI/1.0 (nail salon marketing; address search proxy)",
      },
      redirect: "error",
      signal: AbortSignal.timeout(ADDRESS_UPSTREAM_TIMEOUT_MS),
    });
    if (!res.ok) throw new Error(`upstream ${res.status}`);
    payload = await readCappedJson(res);
    if (payload === null) throw new Error("upstream payload");
  } catch {
    return {
      status: 502,
      body: { error: "source_unavailable", message: "Address search is unavailable right now. Type the address manually." },
    };
  }

  const results: IssuedSuggestion[] = finalizeSuggestions(payload, query).map((s) => ({
    ...s,
    suggestionId: suggestionIdFor(s),
  }));
  const store = cache();
  store.set(cacheKey, { expiresAt: now + ADDRESS_CACHE_TTL_MS, results });
  while (store.size > ADDRESS_CACHE_MAX) {
    const oldest = store.keys().next().value;
    if (oldest === undefined) break;
    store.delete(oldest);
  }
  rememberIssued(results, now);
  return {
    status: 200,
    body: { results, attribution: ADDRESS_ATTRIBUTION, cached: false },
  };
}
