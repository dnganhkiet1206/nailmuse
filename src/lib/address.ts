/**
 * Structured US salon address: pure parsing/validation/ranking, no I/O.
 *
 * Honesty rules:
 * - A suggestion only ever carries fields the upstream (Photon/OpenStreetMap)
 *   actually returned; missing city/state/ZIP stay empty, never guessed.
 * - `addressSource: "osm"` means the owner picked a suggestion and did not
 *   edit it afterwards. Any manual edit downgrades to "manual" — the UI and
 *   API never call a hand-typed address "verified".
 * - The legacy `city` column stays derived as "City, ST" so AI prompts,
 *   templates, the join page and the loyalty card keep working unchanged.
 */

export const US_STATES: ReadonlyArray<readonly [string, string]> = [
  ["AL", "Alabama"], ["AK", "Alaska"], ["AZ", "Arizona"], ["AR", "Arkansas"],
  ["CA", "California"], ["CO", "Colorado"], ["CT", "Connecticut"],
  ["DE", "Delaware"], ["DC", "District of Columbia"], ["FL", "Florida"],
  ["GA", "Georgia"], ["HI", "Hawaii"], ["ID", "Idaho"], ["IL", "Illinois"],
  ["IN", "Indiana"], ["IA", "Iowa"], ["KS", "Kansas"], ["KY", "Kentucky"],
  ["LA", "Louisiana"], ["ME", "Maine"], ["MD", "Maryland"],
  ["MA", "Massachusetts"], ["MI", "Michigan"], ["MN", "Minnesota"],
  ["MS", "Mississippi"], ["MO", "Missouri"], ["MT", "Montana"],
  ["NE", "Nebraska"], ["NV", "Nevada"], ["NH", "New Hampshire"],
  ["NJ", "New Jersey"], ["NM", "New Mexico"], ["NY", "New York"],
  ["NC", "North Carolina"], ["ND", "North Dakota"], ["OH", "Ohio"],
  ["OK", "Oklahoma"], ["OR", "Oregon"], ["PA", "Pennsylvania"],
  ["RI", "Rhode Island"], ["SC", "South Carolina"], ["SD", "South Dakota"],
  ["TN", "Tennessee"], ["TX", "Texas"], ["UT", "Utah"], ["VT", "Vermont"],
  ["VA", "Virginia"], ["WA", "Washington"], ["WV", "West Virginia"],
  ["WI", "Wisconsin"], ["WY", "Wyoming"],
  // Territories with USPS state codes; manual entry always works for them.
  ["PR", "Puerto Rico"], ["VI", "U.S. Virgin Islands"], ["GU", "Guam"],
  ["AS", "American Samoa"], ["MP", "Northern Mariana Islands"],
];

const STATE_CODES = new Set(US_STATES.map(([code]) => code));
const STATE_BY_NAME = new Map(
  US_STATES.map(([code, name]) => [name.toLowerCase(), code]),
);

export type AddressSource = "" | "osm" | "manual";

export interface SalonAddress {
  addressLine: string;
  cityName: string;
  stateCode: string;
  postalCode: string;
  countryCode: string;
  latitude: number | null;
  longitude: number | null;
  addressSource: AddressSource;
}

export const EMPTY_ADDRESS: SalonAddress = {
  addressLine: "",
  cityName: "",
  stateCode: "",
  postalCode: "",
  countryCode: "",
  latitude: null,
  longitude: null,
  addressSource: "",
};

export function isStateCode(value: string): boolean {
  return STATE_CODES.has(value.trim().toUpperCase());
}

/** "Texas" / "tx" / " TX " -> "TX"; unknown -> "". */
export function normalizeStateCode(value: string): string {
  const raw = value.trim();
  if (!raw) return "";
  const upper = raw.toUpperCase();
  if (STATE_CODES.has(upper)) return upper;
  return STATE_BY_NAME.get(raw.toLowerCase()) ?? "";
}

function cleanField(value: unknown, max: number): string {
  if (typeof value !== "string") return "";
  // Strip control chars (incl. newlines) — an address field is one line.
  return value.replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim().slice(0, max);
}

function cleanCoord(value: unknown): number | null {
  const n = typeof value === "number" ? value : typeof value === "string" && value.trim() ? Number(value) : NaN;
  return Number.isFinite(n) ? n : null;
}

/** Plausible US coordinates (50 states + DC + PR/VI; Guam/AS/MP east longitudes). */
export function coordsLookUs(lat: number, lon: number): boolean {
  if (lat < -15 || lat > 72.5) return false;
  if (lon >= -180 && lon <= -64) return lat >= 17;
  // Guam / Northern Mariana Islands / American Samoa.
  if (lon >= 144 && lon <= 146) return lat >= 13 && lat <= 21;
  if (lon >= -172 && lon <= -168) return lat >= -15 && lat <= -13;
  return false;
}

export interface AddressValidation {
  ok: boolean;
  error?: string;
  address: SalonAddress;
  /** Derived legacy "City, ST" ("" when neither city nor state is known). */
  city: string;
}

/** Derived legacy city string used by AI/templates/join/card. */
export function deriveCity(cityName: string, stateCode: string): string {
  const city = cityName.trim();
  const state = normalizeStateCode(stateCode);
  if (city && state) return `${city}, ${state}`;
  return city || state;
}

/**
 * Parse the old free-text city ("Austin, TX", "Austin, Texas", "Austin")
 * into structured fields. Anything unrecognized stays a manual city name —
 * we never invent a state the owner did not write.
 */
export function parseLegacyCity(city: string): Pick<SalonAddress, "cityName" | "stateCode"> {
  const raw = cleanField(city, 120);
  if (!raw) return { cityName: "", stateCode: "" };
  const comma = raw.lastIndexOf(",");
  if (comma > 0) {
    const state = normalizeStateCode(raw.slice(comma + 1));
    if (state) return { cityName: raw.slice(0, comma).trim(), stateCode: state };
  }
  const words = raw.split(/\s+/);
  const last = words[words.length - 1];
  if (words.length > 1 && last.length === 2 && isStateCode(last)) {
    return { cityName: words.slice(0, -1).join(" "), stateCode: last.toUpperCase() };
  }
  return { cityName: raw, stateCode: "" };
}

/**
 * Validate + normalize an address payload. Partial addresses are allowed
 * (city only, ZIP only…) — the owner may not want the street stored — but
 * whatever IS present must be well-formed. Coordinates must come as a pair
 * inside plausible US bounds; a lone/invalid coordinate is dropped, not
 * stored half-way. Returns ok:false only for malformed state/ZIP/country.
 */
export function validateSalonAddress(input: Partial<Record<keyof SalonAddress, unknown>>): AddressValidation {
  const addressLine = cleanField(input.addressLine, 160);
  const cityName = cleanField(input.cityName, 80);
  const stateRaw = cleanField(input.stateCode, 40);
  const stateCode = stateRaw ? normalizeStateCode(stateRaw) : "";
  const postalCode = cleanField(input.postalCode, 10);
  const countryRaw = cleanField(input.countryCode, 2).toUpperCase();
  let latitude = cleanCoord(input.latitude);
  let longitude = cleanCoord(input.longitude);
  const sourceRaw = cleanField(input.addressSource, 10);
  const addressSource: AddressSource = sourceRaw === "osm" || sourceRaw === "manual" ? sourceRaw : "";

  const fail = (error: string): AddressValidation => ({
    ok: false,
    error,
    address: { ...EMPTY_ADDRESS },
    city: "",
  });

  if (stateRaw && !stateCode) return fail("invalid_state");
  if (postalCode && !/^\d{5}(-\d{4})?$/.test(postalCode)) return fail("invalid_postal_code");
  if (countryRaw && countryRaw !== "US") return fail("invalid_country");
  if (latitude === null || longitude === null || !coordsLookUs(latitude, longitude)) {
    latitude = null;
    longitude = null;
  } else {
    // ~11 m precision is plenty for a salon pin; rounding also keeps the
    // stored value from pretending to be survey-grade.
    latitude = Math.round(latitude * 100000) / 100000;
    longitude = Math.round(longitude * 100000) / 100000;
  }

  const hasAny = Boolean(addressLine || cityName || stateCode || postalCode);
  const address: SalonAddress = {
    addressLine,
    cityName,
    stateCode,
    postalCode,
    countryCode: hasAny ? "US" : "",
    latitude: hasAny ? latitude : null,
    longitude: hasAny ? longitude : null,
    addressSource: hasAny ? addressSource || "manual" : "",
  };
  return { ok: true, address, city: deriveCity(cityName, stateCode) };
}

export function addressesEqual(a: SalonAddress, b: SalonAddress): boolean {
  return (
    a.addressLine === b.addressLine &&
    a.cityName === b.cityName &&
    a.stateCode === b.stateCode &&
    a.postalCode === b.postalCode &&
    a.countryCode === b.countryCode &&
    a.latitude === b.latitude &&
    a.longitude === b.longitude
  );
}

// ---------- Address search query ----------

export const ADDRESS_QUERY_MIN = 3;
export const ADDRESS_QUERY_MAX = 120;

/** Normalize a search query; null when it must not reach the upstream. */
export function normalizeAddressQuery(raw: string | null): string | null {
  if (raw === null) return null;
  if (/[\u0000-\u001f\u007f]/.test(raw)) return null;
  const query = raw.replace(/\s+/g, " ").trim();
  if (query.length < ADDRESS_QUERY_MIN || query.length > ADDRESS_QUERY_MAX) return null;
  return query;
}

// ---------- Photon upstream (fixed host, anti-SSRF) ----------

export const DEFAULT_PHOTON_BASE_URL = "https://photon.komoot.io";
/** Continental US + AK + HI + PR/VI bounding box for Photon. */
export const US_BBOX = "-180,17,-64,72.5";
export const PHOTON_FETCH_LIMIT = 15;
export const ADDRESS_RESULT_LIMIT = 8;

const BLOCKED_HOSTS = new Set([
  "169.254.169.254",
  "metadata.google.internal",
  "metadata",
]);

/**
 * Validate the operator-configured Photon base URL. The host can ONLY come
 * from the environment (never from a request), and even then it must be a
 * plain http(s) origin+optional path with no credentials/query/fragment and
 * no cloud-metadata host. Plain http is allowed only for loopback (local
 * self-hosted Photon); anything else must be https.
 */
export function validatePhotonBaseUrl(raw: string | undefined): URL | null {
  const value = (raw ?? "").trim() || DEFAULT_PHOTON_BASE_URL;
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return null;
  }
  if (url.username || url.password || url.search || url.hash) return null;
  const host = url.hostname.toLowerCase();
  if (!host || BLOCKED_HOSTS.has(host) || host.endsWith(".internal")) return null;
  const loopback = host === "localhost" || host === "127.0.0.1" || host === "::1" || host === "[::1]";
  if (url.protocol === "http:") {
    if (!loopback) return null;
  } else if (url.protocol !== "https:") {
    return null;
  }
  return url;
}

/** Build the upstream URL. Query text is data, never part of the host/path. */
export function buildPhotonUrl(base: URL, query: string): URL {
  const url = new URL(base.toString());
  url.pathname = `${url.pathname.replace(/\/+$/, "")}/api/`;
  url.searchParams.set("q", query);
  url.searchParams.set("limit", String(PHOTON_FETCH_LIMIT));
  url.searchParams.set("bbox", US_BBOX);
  url.searchParams.set("lang", "en");
  return url;
}

// ---------- Photon response parsing / ranking ----------

export interface AddressSuggestion extends SalonAddress {
  /** One-line label shown in the listbox, built only from returned fields. */
  label: string;
  /** Secondary line (county/state/ZIP context), may be "". */
  detail: string;
  /** Photon place type (house, street, city…), for ranking/debug only. */
  kind: string;
}

interface PhotonFeature {
  geometry?: { coordinates?: unknown };
  properties?: Record<string, unknown>;
}

function prop(props: Record<string, unknown>, key: string, max = 120): string {
  return cleanField(props[key], max);
}

function suggestionLabel(a: SalonAddress, name: string): { label: string; detail: string } {
  const cityState = deriveCity(a.cityName, a.stateCode);
  const main = a.addressLine || name || cityState || a.postalCode;
  const rest = [a.addressLine || name ? cityState : "", a.postalCode]
    .filter(Boolean)
    .join(" ");
  return { label: main, detail: rest };
}

/**
 * Parse a Photon GeoJSON payload into US-only suggestions. Non-US results,
 * results without any usable city/state/ZIP/street, and out-of-bounds
 * coordinates are dropped. Nothing is fabricated: a city result has no
 * street line, a street result may have no ZIP, and so on.
 */
export function parsePhotonFeatures(payload: unknown): AddressSuggestion[] {
  const features =
    payload && typeof payload === "object" && Array.isArray((payload as { features?: unknown }).features)
      ? ((payload as { features: unknown[] }).features as PhotonFeature[])
      : [];
  const out: AddressSuggestion[] = [];
  for (const feature of features) {
    if (!feature || typeof feature !== "object") continue;
    const props = (feature.properties ?? {}) as Record<string, unknown>;
    const countryCode = prop(props, "countrycode", 2).toUpperCase();
    if (countryCode && countryCode !== "US") continue;

    const housenumber = prop(props, "housenumber", 20);
    const street = prop(props, "street", 120);
    const name = prop(props, "name", 120);
    const kind = prop(props, "type", 30);
    // For house/street results Photon puts the street in `street` (and the
    // house number separately); for POIs `name` is the place, not a street.
    const addressLine = street
      ? [housenumber, street].filter(Boolean).join(" ")
      : kind === "house" && name
        ? name
        : "";
    const cityName = prop(props, "city", 80) || (kind === "city" || kind === "district" ? name : "");
    const stateCode = normalizeStateCode(prop(props, "state", 40));
    const postalCodeRaw = prop(props, "postcode", 10);
    const postalCode = /^\d{5}(-\d{4})?$/.test(postalCodeRaw) ? postalCodeRaw : "";

    const coords = feature.geometry?.coordinates;
    let latitude: number | null = null;
    let longitude: number | null = null;
    if (Array.isArray(coords) && coords.length >= 2) {
      const lon = cleanCoord(coords[0]);
      const lat = cleanCoord(coords[1]);
      if (lat !== null && lon !== null && coordsLookUs(lat, lon)) {
        latitude = Math.round(lat * 100000) / 100000;
        longitude = Math.round(lon * 100000) / 100000;
      }
    }
    if (!addressLine && !cityName && !postalCode) continue;
    // A result with no countrycode AND no state/ZIP is too ambiguous to
    // offer as a US address.
    if (!countryCode && !stateCode && !postalCode) continue;

    const address: SalonAddress = {
      addressLine,
      cityName,
      stateCode,
      postalCode,
      countryCode: "US",
      latitude,
      longitude,
      addressSource: "osm",
    };
    const { label, detail } = suggestionLabel(address, kind === "city" ? "" : name);
    if (!label) continue;
    out.push({ ...address, label, detail, kind });
  }
  return out;
}

function tokens(text: string): string[] {
  return text.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
}

/**
 * Rank suggestions for the typed query: exact ZIP first, then exact city,
 * state mentioned in the query, street/name token overlap, and more
 * complete addresses (street+ZIP) above bare city centroids. Stable for
 * equal scores so upstream order breaks ties.
 */
export function rankSuggestions(
  suggestions: AddressSuggestion[],
  query: string,
): AddressSuggestion[] {
  const q = query.toLowerCase().replace(/\s+/g, " ").trim();
  const qTokens = new Set(tokens(query));
  const zipInQuery = query.match(/\b\d{5}(?:-\d{4})?\b/)?.[0] ?? "";
  const scored = suggestions.map((s, index) => {
    let score = 0;
    if (zipInQuery && s.postalCode.startsWith(zipInQuery.slice(0, 5))) score += 100;
    const city = s.cityName.toLowerCase();
    if (city && q.includes(city)) score += 60;
    if (s.stateCode && qTokens.has(s.stateCode.toLowerCase())) score += 40;
    const stateName = US_STATES.find(([code]) => code === s.stateCode)?.[1].toLowerCase();
    if (stateName && q.includes(stateName)) score += 40;
    const streetTokens = tokens(`${s.addressLine} ${s.label}`);
    const overlap = streetTokens.filter((t) => qTokens.has(t)).length;
    score += Math.min(overlap, 5) * 8;
    if (s.addressLine) score += 12;
    if (s.postalCode) score += 6;
    if (s.kind === "house") score += 6;
    else if (s.kind === "street") score += 4;
    else if (s.kind === "city") score += 2;
    return { s, score, index };
  });
  scored.sort((a, b) => b.score - a.score || a.index - b.index);
  return scored.map(({ s }) => s);
}

/** Drop near-duplicates (same street/city/state/ZIP, coords rounded). */
export function dedupeSuggestions(suggestions: AddressSuggestion[]): AddressSuggestion[] {
  const seen = new Set<string>();
  const out: AddressSuggestion[] = [];
  for (const s of suggestions) {
    const key = [
      s.addressLine.toLowerCase(),
      s.cityName.toLowerCase(),
      s.stateCode,
      s.postalCode,
      s.addressLine ? "" : `${s.latitude ?? ""},${s.longitude ?? ""}`,
    ].join("|");
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(s);
  }
  return out;
}

export function finalizeSuggestions(
  payload: unknown,
  query: string,
  limit = ADDRESS_RESULT_LIMIT,
): AddressSuggestion[] {
  return dedupeSuggestions(rankSuggestions(parsePhotonFeatures(payload), query)).slice(0, limit);
}
