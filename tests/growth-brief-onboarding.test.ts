import test from "node:test";
import assert from "node:assert/strict";
import {
  buildGrowthBrief,
  daysUntilDue,
  isContactable,
  type GrowthBriefInput,
} from "../src/lib/growthBrief.ts";
import {
  DEFAULT_SERVICES,
  FIRST_ACTION_HREF,
  buildMinimalProfile,
  firstWeekRequest,
  needsOnboarding,
} from "../src/lib/onboarding.ts";
import { getGrowthDictionary } from "../src/lib/messages/growth.ts";
import type { Profile } from "../src/lib/types.ts";

const TODAY = "2026-12-22";
const client = (
  lastVisit: string,
  cycleDays = 21,
  consentSms = "confirmed",
  consentEmail = "unknown",
) => ({ lastVisit, cycleDays, consentSms, consentEmail });

const base: GrowthBriefInput = {
  todayIso: TODAY,
  clients: [],
  readyPosts: 0,
  totalContent: 0,
  hasReviewLink: false,
  confirmedConsentClients: 0,
  season: null,
  avgTicketCents: 0,
};

test("brief: due-soon clients win, estimate is a labelled scenario from avg ticket", () => {
  const brief = buildGrowthBrief({
    ...base,
    clients: [
      client("2026-12-03"), // due 2026-12-24
      client("2026-12-01"), // due today
      client("2026-11-30", 21, "unknown"), // due yesterday, no consent
      client("2026-12-20"), // not due
    ],
    readyPosts: 5,
    totalContent: 5,
    avgTicketCents: 4500,
  });
  assert.equal(brief.kind, "due_soon");
  assert.equal(brief.href, "/app/rebook");
  assert.equal(brief.campaignType, "rebook");
  assert.equal(brief.segmentCount, 3);
  assert.equal(brief.contactableCount, 2);
  assert.deepEqual(brief.estimate, {
    bookingsLow: 1,
    bookingsHigh: 2,
    lowCents: 4500,
    highCents: 9000,
    avgTicketCents: 4500,
  });
  const en = getGrowthDictionary("en").brief;
  assert.match(en.estimateScenario(brief), /If 1–2 of them book: about \$45–\$90/);
  assert.match(en.estimateNote, /Estimate only, not a promise/);
  assert.match(en.estimateNote, /Nothing is sent or posted automatically/);
});

test("brief: no avg ticket => no invented dollar figure", () => {
  const brief = buildGrowthBrief({
    ...base,
    clients: [client("2026-12-01")],
    totalContent: 1,
  });
  assert.equal(brief.kind, "due_soon");
  assert.equal(brief.estimate, null);
  assert.equal(brief.estimateMissing, "no_avg_ticket");
});

test("brief: due clients without confirmed consent are not messageable or estimated", () => {
  const brief = buildGrowthBrief({
    ...base,
    clients: [client("2026-12-01", 21, "unknown", "pending")],
    totalContent: 1,
    avgTicketCents: 6000,
  });
  assert.equal(brief.contactableCount, 0);
  assert.equal(brief.estimate, null);
  assert.equal(brief.estimateMissing, "no_consent");
  assert.equal(isContactable(client("2026-12-01", 21, "opted_out", "confirmed")), true);
  assert.equal(isContactable(client("2026-12-01", 21, "opted_out", "opted_out")), false);
});

test("brief: lapsed clients get win-back; a larger lapsed group beats one due client", () => {
  const brief = buildGrowthBrief({
    ...base,
    clients: [
      client("2026-12-01"), // due today
      client("2026-10-01"),
      client("2026-10-05"),
      client("2026-10-10"),
    ],
    totalContent: 3,
    avgTicketCents: 5000,
  });
  assert.equal(brief.kind, "lapsed");
  assert.equal(brief.href, "/app/campaigns?type=win_back");
  assert.equal(brief.segmentCount, 3);
  assert.equal(brief.estimate?.highCents, 15000);
  assert.equal(daysUntilDue(client("2026-10-01"), TODAY), -61);
});

test("brief: ready post, then season, then review — each one tap, no availability claim", () => {
  const ready = buildGrowthBrief({ ...base, readyPosts: 4, totalContent: 4, avgTicketCents: 4500 });
  assert.equal(ready.kind, "ready_post");
  assert.equal(ready.href, "#ready-to-post");
  assert.equal(ready.estimate?.lowCents, 4500);

  const season = buildGrowthBrief({
    ...base,
    totalContent: 4,
    hasReviewLink: true,
    season: { name: "Valentine's Day", daysAway: 10 },
  });
  assert.equal(season.kind, "season");
  assert.equal(season.href, "/app/create?mode=seasonal");

  const review = buildGrowthBrief({
    ...base,
    totalContent: 4,
    hasReviewLink: true,
    season: { name: "Summer", daysAway: 90 },
  });
  assert.equal(review.kind, "review_request");
  assert.equal(review.href, "/app/reviews?mode=kit");
});

test("brief: quiet day asks owner to confirm chairs instead of inventing empty slots", () => {
  const brief = buildGrowthBrief({
    ...base,
    totalContent: 4,
    confirmedConsentClients: 12,
    avgTicketCents: 4500,
  });
  assert.equal(brief.kind, "fill_chair_check");
  assert.equal(brief.segmentCount, 12);
  const en = getGrowthDictionary("en").brief.kinds.fill_chair_check;
  const body = typeof en.body === "function" ? en.body(brief) : en.body;
  assert.match(body, /cannot see your booking calendar/);
  assert.match(body, /will not pretend chairs are empty/);
  const vi = getGrowthDictionary("vi").brief.kinds.fill_chair_check;
  const viBody = typeof vi.body === "function" ? vi.body(brief) : vi.body;
  assert.match(viBody, /không xem được lịch đặt chỗ/);
});

test("brief: brand-new salon starts with first week; EN/VI dictionaries cover every kind", () => {
  const brief = buildGrowthBrief(base);
  assert.equal(brief.kind, "first_week");
  // Even in a seasonal window, a salon with no content starts with week one.
  const seasonalNew = buildGrowthBrief({
    ...base,
    season: { name: "Christmas & New Year", daysAway: 3 },
  });
  assert.equal(seasonalNew.kind, "first_week");
  assert.equal(brief.href, "/app/welcome");
  for (const locale of ["en", "vi"] as const) {
    const dict = getGrowthDictionary(locale);
    assert.equal(Object.keys(dict.brief.kinds).length, 7);
    assert.ok(dict.brief.label.length > 0);
    assert.ok(dict.welcome.cta.length > 0);
    assert.equal(dict.welcome.steps.length, 3);
  }
});

const profile: Profile = {
  userId: 1,
  salonName: "Smoke Nails",
  city: "",
  services: "",
  specialties: "Gel-X",
  tone: "",
  bookingLink: "",
  reviewLink: "https://example.com/review",
  audience: "Regulars",
  offer: "",
  updatedAt: "",
};

test("onboarding: minimal profile keeps untouched fields and smart defaults", () => {
  const merged = buildMinimalProfile(profile, {
    salonName: "  Smoke Nails  ",
    city: "Austin, TX",
    services: [...DEFAULT_SERVICES],
    bookingLink: "",
  });
  assert.equal(merged.salonName, "Smoke Nails");
  assert.equal(merged.services, "Gel manicure, Pedicure");
  assert.equal(merged.tone, "friendly");
  assert.equal(merged.specialties, "Gel-X");
  assert.equal(merged.reviewLink, "https://example.com/review");
  assert.equal(merged.bookingLink, "");
});

test("onboarding: needed until profile core and first content exist", () => {
  const empty = { posts: 0, campaigns: 0, replies: 0 };
  assert.equal(needsOnboarding(profile, empty), true);
  const core = { ...profile, services: "Gel manicure", bookingLink: "https://example.com/book" };
  assert.equal(needsOnboarding(core, empty), true);
  assert.equal(needsOnboarding(core, { posts: 7, campaigns: 0, replies: 0 }), false);
});

test("onboarding: first week is one preset request landing on ready posts", () => {
  assert.deepEqual(firstWeekRequest(TODAY), {
    goal: "more_bookings",
    platforms: ["Instagram", "Facebook", "Google Business Profile"],
    days: 7,
    notes: "",
    tone: "friendly",
    startDate: TODAY,
  });
  assert.equal(FIRST_ACTION_HREF, "/app#ready-to-post");
});
