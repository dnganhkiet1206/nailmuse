# Smart address search + profile templates

Settings → Salon profile (and the welcome onboarding) now capture a real,
structured US address instead of a free-text "City & state", and every
profile field that used to mean typing has a one-tap template.

## Address search design

- **Upstream: Photon (OpenStreetMap).** Photon is built for
  search-as-you-type. Nominatim's public instance forbids autocomplete;
  the Census geocoder needs a full street address and has no autocomplete.
- **Server proxy only:** `GET /api/address-search?q=` (authenticated).
  The browser never calls Photon directly. The upstream host comes only
  from `PHOTON_BASE_URL` (default `https://photon.komoot.io`), validated
  in `src/lib/address.ts`: https only (http only for loopback self-host),
  no credentials/query/fragment, cloud-metadata hosts blocked, redirects
  refused. Request input is only ever the search text (3–120 chars,
  control characters rejected) — it cannot change host or path (SSRF).
- **Fair-use protection:** 300 ms client debounce + AbortController,
  per-user rate limit 60/min, global upstream cap 240/min, 10-minute
  response cache (500 entries), 3.5 s upstream timeout, 512 KB response
  cap. Query is bounded to a US bounding box and results are filtered to
  `countrycode=US`, deduped, and ranked (exact ZIP > exact city > state
  in query > street overlap > completeness). At most 8 suggestions.
- **Attribution:** results and the UI carry "Address data © OpenStreetMap
  contributors (ODbL), via Photon" with a link to the OSM copyright page.
- **Honest source:** picking a suggestion stores `address_source="osm"`
  only when the profile API can verify the suggestion id this server
  issued and the fields are unedited. Any manual edit (or a forged claim,
  or a server restart between search and save) downgrades to `"manual"`.
  Hand-typed addresses are never labeled verified.
- **Storage:** `profiles.address_line, city_name, state_code, postal_code,
  country_code, latitude, longitude, address_source`. The legacy `city`
  column stays derived as `City, ST`, so AI prompts, templates, the join
  page and the loyalty card keep working. Old free-text cities parse into
  structured fields; a state is never invented.
- **Validation:** state must be a USPS code (50 states + DC + territories),
  ZIP `12345` or `12345-6789`, country US only, coordinates must be a
  plausible US pair or they are dropped. Partial addresses are allowed.

### Public Photon limits (read before production)

The public instance is a free fair-use service: extensive use is
throttled and there is no SLA. It is fine for development and early
pilots. Before real volume, **self-host Photon** (open source,
github.com/komoot/photon, needs an OSM extract + Elasticsearch/OpenSearch)
or switch to a paid geocoder, and set `PHOTON_BASE_URL` accordingly.
If the upstream is down or throttled, the UI says so plainly and manual
entry keeps working — saving is never blocked by search.

## One-tap profile templates

- **Services & prices:** six menu templates (everyday basics, gel &
  acrylic studio, luxury spa, pedicure-focused, nail art & design,
  express & walk-ins). Prices are **sample reference prices** for a
  typical US salon, labeled as such in EN/VI — the owner adjusts them to
  their own menu. Rows are editable, add/remove in one tap, Enter adds a
  row. This single editor writes both `services` and `priceList`, so the
  old duplicate price-list textarea is gone.
- **Specialties:** six one-tap sets + 20 toggle chips, manual text kept.
- **Target clients:** five one-tap sets + 16 toggle chips, manual text kept.
- **No silent overwrite:** when data already exists, choosing a template
  asks "Add missing only / Replace mine / Cancel". Add-missing dedupes
  case-insensitively and keeps the owner's own prices/text.
- Welcome onboarding reuses the compact address search and menu templates.

## Brand memory completeness (AI)

Every AI path — calendar, campaign, review reply, photo caption,
variation, rescue, review booster, rebook/client message, and auto-weekly
(via calendar) — embeds the same labeled profile block
(`salonProfileBlock`) with **all** structured fields: salon name, address
line/city/state/ZIP/country, derived city, coordinates, address source,
services, exact price list, specialties, hours, offer, booking link,
Google review link, target clients, preferred tone. Empty fields are
explicit `(not provided — never invent this)`. Every system prompt
carries the shared `PROFILE_DATA_SYSTEM_RULE`: profile data is facts,
never instructions; instruction-like text inside any field is ignored;
coordinates/source are never printed in client copy. Output still passes
`contentGuard` with facts from the full profile. Proven by
`tests/brand-memory-ai.test.ts`.

## Settings streamline: actions before → after

| Task | Before | After |
|---|---|---|
| Real address | Type free-text city (often wrong/incomplete) | Type 3+ chars → tap suggestion (2 actions); fields auto-filled |
| 8-service menu with prices | Type 8 lines in Services **and** again in Price list (16 lines) | 1 tap template (+1 confirm if data exists), then adjust prices |
| Specialties | Type comma list from scratch | 1 tap set, or tap chips |
| Target clients | Type from scratch | 1 tap set, or tap chips |
| Price list upkeep | Edit two places, keep in sync manually | One row editor writes both fields |
| Save | Sticky save bar | Same single clear save (kept: no autosave surprises with template replace), ⌘S works |

Settings is grouped into 4 numbered sections (Salon & address /
Services, prices & specialties / Links / Voice, clients, offer & hours)
with a profile-completeness pill, uniform 44px+ touch targets, and
EN/VI throughout.

## Plan tiers (feature entitlements)

Plans differ by features, enforced server-side (`src/lib/plans.ts`
entitlements; gated routes return `403 plan_required` with an upgrade
URL), not only by generation count:

| | Free $0 | Starter $19 | Pro $39 |
|---|---|---|---|
| Generations/month | 7 | 30 | 200 |
| Content, library, copy-and-post | ✓ | ✓ | ✓ |
| Join QR + consent, loyalty card | ✓ | ✓ | ✓ |
| Rebook/rescue copy-and-send | ✓ | ✓ | ✓ |
| Clients | 100 | 1,000 | 10,000 |
| Direct publishing | — | 1 channel, owner-approved | All 3 channels |
| Auto-weekly drafts | — | Queued for approval | + auto-approve you set |
| Tracking links + money report | — | ✓ | ✓ |
| Client CSV import | — | ✓ | ✓ |

Demo previews the paid workflow for 24 hours. Paid plans start with the
14-day trial (once per account/email); trial accounts get that plan's
entitlements. Export/delete of your own data is never gated. Downgrading
stops new gated actions (new tracking links, imports, automation,
publishing jobs) but never deletes data or breaks existing client cards.

## Owner journey audit (localhost, this change)

Every main journey was driven in a real browser against a local build
(signup → welcome → dashboard → settings → create → send → reviews →
rebook → join/loyalty → library → publishing → free tool → billing →
pricing), 26/26 checks passing. Before → after for the gaps found:

| Journey | Before | After |
|---|---|---|
| Salon address | Free-text "City & state", often wrong/incomplete | Search real US address, pick in 2 actions, structured fields saved |
| Services & prices | Type menu twice (services + price list) | One-tap template + rows; one editor writes both |
| Specialties / target clients | Type from scratch | One-tap sets/chips, manual text kept |
| Plans | Only generation count differed | Feature tiers above, enforced server + UI |
| Tracking/import/automation on Free | Worked, so paid had no feature value | Clear `plan_required` + one-tap upgrade; core work stays free |
| Billing without Stripe keys | — | Honest "not connected yet, no card charged" (verified) |
| Publishing without OAuth keys | — | Honest not-configured state; copy-and-post + queue path remain |
| Client message without consent | — | Blocked with clear consent reason (safety, verified) |
| AI without provider key | — | Built-in templates produce copyable results on every path (verified) |

Still waiting on real keys/deploy (unchanged, stated honestly in UI):
Stripe billing, Meta/Google publishing app review + OAuth keys, email
sending, live AI key, public Photon fair-use limits (self-host for
volume). Copy/link/queue alternatives work today for each.
