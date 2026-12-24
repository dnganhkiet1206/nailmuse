import assert from "node:assert/strict";
import test from "node:test";
import {
  buildPhotonUrl,
  deriveCity,
  finalizeSuggestions,
  normalizeAddressQuery,
  parseLegacyCity,
  validatePhotonBaseUrl,
  validateSalonAddress,
} from "../src/lib/address.ts";
import {
  handleAddressSearch,
  resetAddressSearchState,
  verifyIssuedSuggestion,
} from "../src/lib/addressSearch.ts";

const photonPayload = {
  features: [
    {
      geometry: { coordinates: [-97.7431, 30.2672] },
      properties: {
        name: "Austin", city: "Austin", state: "Texas", countrycode: "US",
        type: "city",
      },
    },
    {
      geometry: { coordinates: [-97.742, 30.268] },
      properties: {
        housenumber: "1200", street: "Congress Avenue", city: "Austin",
        state: "Texas", postcode: "78701", countrycode: "US", type: "house",
      },
    },
    {
      geometry: { coordinates: [-97.742, 30.268] },
      properties: {
        housenumber: "1200", street: "Congress Avenue", city: "Austin",
        state: "Texas", postcode: "78701", countrycode: "US", type: "house",
      },
    },
    {
      geometry: { coordinates: [-79.3832, 43.6532] },
      properties: {
        name: "Toronto", city: "Toronto", state: "Ontario",
        countrycode: "CA", type: "city",
      },
    },
    {
      geometry: { coordinates: [2.3522, 48.8566] },
      properties: { name: "Paris", type: "city" },
    },
  ],
};

test("legacy city parses to structured fields without inventing a state", () => {
  assert.deepEqual(parseLegacyCity("Austin, TX"), { cityName: "Austin", stateCode: "TX" });
  assert.deepEqual(parseLegacyCity("Austin, Texas"), { cityName: "Austin", stateCode: "TX" });
  assert.deepEqual(parseLegacyCity("Austin TX"), { cityName: "Austin", stateCode: "TX" });
  assert.deepEqual(parseLegacyCity("Austin"), { cityName: "Austin", stateCode: "" });
  assert.equal(deriveCity("Austin", "TX"), "Austin, TX");
  assert.equal(deriveCity("", ""), "");
});

test("address validation: state/ZIP/country/coords, partial allowed", () => {
  const ok = validateSalonAddress({
    addressLine: "1200 Congress Ave", cityName: "Austin", stateCode: "texas",
    postalCode: "78701-1234", latitude: 30.26721, longitude: -97.74311,
    addressSource: "osm",
  });
  assert.equal(ok.ok, true);
  assert.equal(ok.address.stateCode, "TX");
  assert.equal(ok.city, "Austin, TX");
  assert.equal(ok.address.countryCode, "US");

  assert.equal(validateSalonAddress({ stateCode: "XX" }).error, "invalid_state");
  assert.equal(validateSalonAddress({ postalCode: "7870" }).error, "invalid_postal_code");
  assert.equal(validateSalonAddress({ postalCode: "ABCDE" }).error, "invalid_postal_code");
  assert.equal(validateSalonAddress({ countryCode: "CA" }).error, "invalid_country");

  // Lone / out-of-US coordinates are dropped, never stored half-way.
  const lone = validateSalonAddress({ cityName: "Austin", latitude: 30.26 });
  assert.equal(lone.address.latitude, null);
  assert.equal(lone.address.longitude, null);
  const paris = validateSalonAddress({ cityName: "Paris", latitude: 48.85, longitude: 2.35 });
  assert.equal(paris.address.latitude, null);

  // Empty address stays empty with no source claim.
  const empty = validateSalonAddress({});
  assert.equal(empty.ok, true);
  assert.equal(empty.address.addressSource, "");
  assert.equal(empty.city, "");
});

test("query normalization bounds length and control characters", () => {
  assert.equal(normalizeAddressQuery("  Austin   TX "), "Austin TX");
  assert.equal(normalizeAddressQuery("ab"), null);
  assert.equal(normalizeAddressQuery("x".repeat(121)), null);
  assert.equal(normalizeAddressQuery("Austin\nTX"), null);
  assert.equal(normalizeAddressQuery(null), null);
});

test("photon parsing: US only, dedupe, exact street/ZIP ranks first, nothing invented", () => {
  const results = finalizeSuggestions(photonPayload, "1200 Congress Ave Austin TX 78701");
  assert.equal(results.length, 2); // duplicate house deduped, CA/FR dropped
  assert.equal(results[0].addressLine, "1200 Congress Avenue");
  assert.equal(results[0].postalCode, "78701");
  assert.equal(results[0].stateCode, "TX");
  assert.equal(results[0].addressSource, "osm");
  // City result has no street/ZIP — stays empty instead of guessed.
  assert.equal(results[1].addressLine, "");
  assert.equal(results[1].postalCode, "");
});

test("SSRF: photon base URL validation rejects metadata, credentials, cleartext", () => {
  assert.ok(validatePhotonBaseUrl(undefined));
  assert.ok(validatePhotonBaseUrl("https://photon.example.com"));
  assert.ok(validatePhotonBaseUrl("https://photon.example.com/photon"));
  assert.ok(validatePhotonBaseUrl("http://localhost:2322")); // local self-host
  assert.equal(validatePhotonBaseUrl("http://photon.example.com"), null);
  assert.equal(validatePhotonBaseUrl("https://169.254.169.254"), null);
  assert.equal(validatePhotonBaseUrl("https://metadata.google.internal"), null);
  assert.equal(validatePhotonBaseUrl("https://user:pass@photon.example.com"), null);
  assert.equal(validatePhotonBaseUrl("https://photon.example.com/?x=1"), null);
  assert.equal(validatePhotonBaseUrl("file:///etc/passwd"), null);
  assert.equal(validatePhotonBaseUrl("not a url"), null);
});

test("SSRF: query text can never change upstream host or path", () => {
  const base = validatePhotonBaseUrl("https://photon.komoot.io")!;
  const url = buildPhotonUrl(base, "https://169.254.169.254/latest/meta-data");
  assert.equal(url.hostname, "photon.komoot.io");
  assert.equal(url.pathname, "/api/");
  assert.equal(url.searchParams.get("bbox"), "-180,17,-64,72.5");
  assert.equal(url.searchParams.get("limit"), "15");
});

function mockFetch(payload: unknown, capture: { url?: string } = {}) {
  return (async (input: string | URL | Request) => {
    capture.url = String(input);
    return new Response(JSON.stringify(payload), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  }) as typeof fetch;
}

const allowAll = () => ({ ok: true, retryAfterSec: 0 });

test("proxy: auth required, query bounds, attribution, issued suggestion verifies", async () => {
  resetAddressSearchState();
  const unauth = await handleAddressSearch(null, "Austin TX", {
    fetchImpl: mockFetch(photonPayload), rateLimit: allowAll,
  });
  assert.equal(unauth.status, 401);

  const short = await handleAddressSearch(7, "ab", {
    fetchImpl: mockFetch(photonPayload), rateLimit: allowAll,
  });
  assert.equal(short.status, 400);

  const capture: { url?: string } = {};
  const ok = await handleAddressSearch(7, "1200 Congress Ave Austin", {
    fetchImpl: mockFetch(photonPayload, capture), rateLimit: allowAll,
  });
  assert.equal(ok.status, 200);
  assert.match(String(ok.body.attribution), /OpenStreetMap contributors/);
  const results = ok.body.results as Array<Record<string, unknown>>;
  assert.ok(results.length >= 1);
  assert.match(capture.url ?? "", /^https:\/\/photon\.komoot\.io\/api\/\?/);

  // The exact issued suggestion verifies; an edited copy does not.
  const first = results[0] as never as Parameters<typeof verifyIssuedSuggestion>[1] & { suggestionId: string };
  assert.equal(verifyIssuedSuggestion(first.suggestionId, first), true);
  assert.equal(
    verifyIssuedSuggestion(first.suggestionId, { ...first, addressLine: "999 Fake St" }),
    false,
  );
  assert.equal(verifyIssuedSuggestion("forged-id", first), false);
});

test("proxy: cache serves repeats without upstream, TTL expiry refetches", async () => {
  resetAddressSearchState();
  let calls = 0;
  const counting = (async () => {
    calls += 1;
    return new Response(JSON.stringify(photonPayload), { status: 200 });
  }) as typeof fetch;
  let now = 1_000_000;
  const deps = { fetchImpl: counting, rateLimit: allowAll, now: () => now };
  await handleAddressSearch(7, "Austin Texas", deps);
  const cached = await handleAddressSearch(7, "austin texas", deps);
  assert.equal(calls, 1);
  assert.equal(cached.body.cached, true);
  now += 11 * 60 * 1000;
  await handleAddressSearch(7, "Austin Texas", deps);
  assert.equal(calls, 2);
});

test("proxy pentest: user + global rate limits, upstream failure is honest 502", async () => {
  resetAddressSearchState();
  const userBlocked = await handleAddressSearch(7, "Austin Texas", {
    fetchImpl: mockFetch(photonPayload),
    rateLimit: (key) => ({ ok: !key.includes(":7"), retryAfterSec: 30 }),
  });
  assert.equal(userBlocked.status, 429);
  assert.equal(userBlocked.retryAfterSec, 30);

  const globalBlocked = await handleAddressSearch(7, "Houston Texas", {
    fetchImpl: mockFetch(photonPayload),
    rateLimit: (key) => ({ ok: key !== "address-search:global", retryAfterSec: 12 }),
  });
  assert.equal(globalBlocked.status, 429);

  const upstreamDown = await handleAddressSearch(7, "Dallas Texas", {
    fetchImpl: (async () => new Response("nope", { status: 503 })) as typeof fetch,
    rateLimit: allowAll,
  });
  assert.equal(upstreamDown.status, 502);
  assert.equal(upstreamDown.body.error, "source_unavailable");
  assert.doesNotMatch(JSON.stringify(upstreamDown.body), /photon|komoot/i);

  const badEnv = await handleAddressSearch(7, "El Paso Texas", {
    fetchImpl: mockFetch(photonPayload),
    rateLimit: allowAll,
    photonBaseUrl: "https://169.254.169.254",
  });
  assert.equal(badEnv.status, 502);
});
