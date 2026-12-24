#!/usr/bin/env node
/**
 * End-to-end smoke test: boots the production build on a scratch port with a
 * throwaway SQLite DB and exercises the core API flows.
 * Prerequisite: `npm run build`. Usage: `npm run smoke`.
 */
import { spawn } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

const PORT = 3210;
const BASE = `http://127.0.0.1:${PORT}`;
const tmp = mkdtempSync(path.join(tmpdir(), "polisha-smoke-"));

let passed = 0;
let failed = 0;
function check(name, ok, extra = "") {
  if (ok) {
    passed += 1;
    console.log(`  ok   ${name}`);
  } else {
    failed += 1;
    console.log(`  FAIL ${name} ${extra}`);
  }
}

const server = spawn(
  process.platform === "win32" ? "npx.cmd" : "npx",
  ["next", "start", "-p", String(PORT)],
  {
    env: {
      ...process.env,
      NM_DB_PATH: path.join(tmp, "smoke.db"),
      NEXT_PUBLIC_APP_URL: BASE,
      AI_API_KEY: "",
      AI_BASE_URL: "",
      RESEND_API_KEY: "",
      EMAIL_FROM: "",
      STRIPE_SECRET_KEY: "",
      // Loopback discard port: address search must fail honestly (502)
      // in smoke, never call the real public Photon.
      PHOTON_BASE_URL: "http://127.0.0.1:9",
    },
    stdio: ["ignore", "pipe", "pipe"],
    detached: true,
  },
);
let serverLog = "";
server.stdout.on("data", (d) => (serverLog += d));
server.stderr.on("data", (d) => (serverLog += d));

async function waitForHealth() {
  for (let i = 0; i < 60; i += 1) {
    try {
      const res = await fetch(`${BASE}/api/health`);
      if (res.ok) return res.json();
    } catch {
      // not up yet
    }
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error(`server did not start\n${serverLog}`);
}

function cookieFrom(res) {
  const raw = res.headers.get("set-cookie") || "";
  return raw.split(";")[0];
}

async function call(method, url, { cookie, body } = {}) {
  const res = await fetch(`${BASE}${url}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(cookie ? { Cookie: cookie } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => null);
  return { res, data };
}

try {
  const health = await waitForHealth();
  check("health ok", health.ok === true);
  check(
    "health does not leak integration config",
    health.ai === undefined && health.billing === undefined,
  );

  const adminStats = await fetch(`${BASE}/api/admin/stats`);
  check("admin stats hidden without token", adminStats.status === 404);

  const landing = await fetch(`${BASE}/`);
  check("landing renders", landing.status === 200);
  check(
    "security headers present",
    landing.headers.get("x-content-type-options") === "nosniff" &&
      landing.headers.get("x-frame-options") === "DENY" &&
      (landing.headers.get("content-security-policy") || "").includes(
        "frame-ancestors 'none'",
      ),
  );

  for (const [path, needle] of [
    ["/polisha-vs-benadep", "$39/month or $390/year"],
    ["/polisha-vs-gostartop", "Unlimited $10/month"],
  ]) {
    const page = await fetch(`${BASE}${path}`);
    const html = await page.text();
    check(
      `comparison page ${path} renders checked pricing`,
      page.status === 200 && html.includes(needle) && html.includes("December 22, 2026"),
      `status ${page.status}`,
    );
  }

  const email = `smoke-${Date.now()}@example.com`;
  const signup = await call("POST", "/api/auth/signup", {
    body: { email, password: "smoke-password-123", salonName: "Smoke Nails" },
  });
  check("signup", signup.res.status === 200, JSON.stringify(signup.data));
  const cookie = cookieFrom(signup.res);
  check("session cookie set", cookie.startsWith("nm_session="));

  const welcome = await fetch(`${BASE}/app/welcome`, { headers: { Cookie: cookie } });
  const welcomeHtml = await welcome.text();
  check(
    "onboarding welcome renders for new salon",
    welcome.status === 200 && welcomeHtml.includes("Your first week, in one tap"),
    `status ${welcome.status}`,
  );
  const dashboard = await fetch(`${BASE}/app`, { headers: { Cookie: cookie } });
  const dashboardHtml = await dashboard.text();
  check(
    "daily growth brief renders on dashboard",
    dashboard.status === 200 && dashboardHtml.includes("Daily Growth Brief"),
    `status ${dashboard.status}`,
  );

  // January Rescue activation: free tool CTA carries context into signup,
  // signup prefills the salon, rescue panel renders, service sets cycle.
  const janTool = await fetch(`${BASE}/free-january-rebooking-text-generator`);
  const janToolHtml = await janTool.text();
  check(
    "free january tool CTA carries activation source",
    janTool.status === 200 && janToolHtml.includes("/signup?from=january"),
    `status ${janTool.status}`,
  );
  const signupPage = await fetch(`${BASE}/signup?from=january&salon=Smoke+Nails`);
  const signupHtml = await signupPage.text();
  check(
    "signup from free tool prefills salon + activation banner",
    signupPage.status === 200 &&
      signupHtml.includes("Smoke Nails") &&
      signupHtml.includes("Bringing your free-tool plan"),
    `status ${signupPage.status}`,
  );
  const rescuePage = await fetch(`${BASE}/app/rebook?rescue=due`, { headers: { Cookie: cookie } });
  const rescueHtml = await rescuePage.text();
  check(
    "january rescue panel renders with buckets",
    rescuePage.status === 200 &&
      (rescueHtml.includes("January Rescue") || rescueHtml.includes("Fill chairs this week")) &&
      rescueHtml.includes("Gone 60"),
    `status ${rescuePage.status}`,
  );
  const dipClient = await call("POST", "/api/clients", {
    cookie,
    body: { name: "Dip Dana", service: "Dip powder", lastVisit: new Date().toISOString().slice(0, 10) },
  });
  check(
    "client cycle inferred from service (dip = 25d)",
    dipClient.res.status === 201 && dipClient.data?.client?.cycleDays === 25,
    JSON.stringify(dipClient.data).slice(0, 200),
  );

  // Lead Rescue: price/DM lead pipeline — add fast, dedupe, sent
  // cadence, booked into money report once, opt-out, export, delete.
  const anonLead = await call("POST", "/api/leads", {
    body: { name: "Anon", channel: "instagram" },
  });
  check("lead create requires login", anonLead.res.status === 401);
  const lead = await call("POST", "/api/leads", {
    cookie,
    body: {
      name: "Mai Lead", channel: "instagram", contact: "@mai.lead",
      service: "gel-X set", priceText: "$55", openTimes: "Thu 2pm",
    },
  });
  check(
    "lead created due today",
    lead.res.status === 201 && lead.data?.lead?.status === "open" && !!lead.data?.lead?.nextDueDate,
    JSON.stringify(lead.data).slice(0, 200),
  );
  const leadId = lead.data.lead.id;
  const leadDup = await call("POST", "/api/leads", {
    cookie,
    body: { name: "MAI LEAD", channel: "instagram", contact: "@MAI.LEAD" },
  });
  check(
    "duplicate lead returns existing, no second row",
    leadDup.res.status === 200 && leadDup.data?.duplicate === true && leadDup.data?.lead?.id === leadId,
    JSON.stringify(leadDup.data).slice(0, 200),
  );
  const leadPage = await fetch(`${BASE}/app/rebook`, { headers: { Cookie: cookie } });
  const leadHtml = await leadPage.text();
  check(
    "lead rescue queue renders on rebook",
    leadPage.status === 200 && leadHtml.includes("Lead Rescue") && leadHtml.includes("Mai Lead"),
    `status ${leadPage.status}`,
  );
  const leadSent = await call("PATCH", `/api/leads/${leadId}`, {
    cookie, body: { action: "sent" },
  });
  check(
    "lead sent starts cadence",
    leadSent.res.status === 200 && leadSent.data?.recorded === true && leadSent.data?.lead?.touches === 1,
    JSON.stringify(leadSent.data).slice(0, 200),
  );
  const leadBooked = await call("PATCH", `/api/leads/${leadId}`, {
    cookie, body: { action: "booked" },
  });
  const leadBookedAgain = await call("PATCH", `/api/leads/${leadId}`, {
    cookie, body: { action: "booked" },
  });
  check(
    "lead booked records once",
    leadBooked.data?.recorded === true && leadBookedAgain.data?.recorded === false,
    JSON.stringify([leadBooked.data, leadBookedAgain.data]).slice(0, 200),
  );
  const leadCsv = await fetch(`${BASE}/api/leads/export`, { headers: { Cookie: cookie } });
  const leadCsvText = await leadCsv.text();
  check(
    "leads CSV export carries the lead",
    leadCsv.status === 200 && leadCsvText.includes("Mai Lead") && leadCsvText.includes("booked"),
    `status ${leadCsv.status}`,
  );
  const stopLead = await call("POST", "/api/leads", {
    cookie, body: { name: "Stop Sue", channel: "sms", contact: "(312) 555-0142" },
  });
  const stopId = stopLead.data.lead.id;
  await call("PATCH", `/api/leads/${stopId}`, { cookie, body: { action: "opted-out" } });
  const stopReAdd = await call("POST", "/api/leads", {
    cookie, body: { name: "Stop Sue", channel: "sms", contact: "(312) 555-0142" },
  });
  const stopSent = await call("PATCH", `/api/leads/${stopId}`, {
    cookie, body: { action: "sent" },
  });
  check(
    "opted-out lead cannot be re-added or reminded",
    stopReAdd.res.status === 409 && stopSent.res.status === 409,
    JSON.stringify([stopReAdd.res.status, stopSent.res.status]),
  );
  const leadDelete = await call("DELETE", `/api/leads/${stopId}`, { cookie });
  check("lead delete works", leadDelete.res.status === 200);

  // Loyalty points card: owner setup, margin guard, one-tap earn/redeem,
  // idempotency, card page + manifest, honest push opt-in, join card.
  const loyaltyOn = await call("PUT", "/api/profile/loyalty", {
    cookie, body: { enabled: true, pointsPerVisit: 1, rewardThreshold: 2 },
  });
  check(
    "loyalty turns on with low-cost perk + honest push state",
    loyaltyOn.res.status === 200 &&
      loyaltyOn.data?.settings?.enabled === true &&
      /accent nail/i.test(loyaltyOn.data?.settings?.rewardPerk || "") &&
      loyaltyOn.data?.pushConfigured === false &&
      loyaltyOn.data?.locationCollected === false,
    JSON.stringify(loyaltyOn.data).slice(0, 200),
  );
  const marginBlocked = await call("PUT", "/api/profile/loyalty", {
    cookie, body: { rewardPerk: "20% off your next set" },
  });
  check(
    "loyalty %-perk blocked without margin confirmation",
    marginBlocked.res.status === 400 &&
      marginBlocked.data?.error === "margin_confirmation_required",
    JSON.stringify(marginBlocked.data).slice(0, 200),
  );
  const dipId = dipClient.data?.client?.id;
  const today = new Date().toISOString().slice(0, 10);
  const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
  // Afternoon earns are single points on any weekday: two visits = 2.
  await call("POST", `/api/clients/${dipId}/loyalty`, {
    cookie, body: { action: "earn", eventKey: "smoke-earn-0", localDate: yesterday, localHour: 15 },
  });
  const earn = await call("POST", `/api/clients/${dipId}/loyalty`, {
    cookie, body: { action: "earn", eventKey: "smoke-earn-1", localDate: today, localHour: 15 },
  });
  const earnRetry = await call("POST", `/api/clients/${dipId}/loyalty`, {
    cookie, body: { action: "earn", eventKey: "smoke-earn-1", localDate: today, localHour: 15 },
  });
  check(
    "loyalty earn is idempotent per tap",
    earn.res.status === 200 && earn.data?.balance === 2 &&
      earnRetry.data?.already === true && earnRetry.data?.balance === earn.data?.balance,
    JSON.stringify({ earn: earn.data, retry: earnRetry.data }).slice(0, 240),
  );
  const selfAward = await call("POST", `/api/clients/${dipId}/loyalty`, {
    body: { action: "earn", eventKey: "smoke-self", localDate: today, localHour: 15 },
  });
  check("clients cannot award themselves points", selfAward.res.status === 401);
  const redeem = await call("POST", `/api/clients/${dipId}/loyalty`, {
    cookie, body: { action: "redeem", eventKey: "smoke-redeem-1", localDate: today },
  });
  const redeemAgain = await call("POST", `/api/clients/${dipId}/loyalty`, {
    cookie, body: { action: "redeem", eventKey: "smoke-redeem-2", localDate: today },
  });
  check(
    "loyalty redeem deducts once, never negative",
    redeem.res.status === 200 && redeem.data?.balance === earn.data.balance - 2 &&
      redeemAgain.res.status === 409,
    JSON.stringify({ redeem: redeem.data, again: redeemAgain.data }).slice(0, 240),
  );
  const cardLink = await call("POST", `/api/clients/${dipId}/loyalty`, {
    cookie, body: { action: "card-link" },
  });
  const cardPath = cardLink.data?.cardPath || "";
  const cardPage = await fetch(`${BASE}${cardPath}`);
  const cardHtml = await cardPage.text();
  check(
    "points card page renders balance + add-to-home + honest push copy",
    cardPage.status === 200 && cardHtml.includes("points card") &&
      cardHtml.includes("Add to Home Screen") &&
      cardHtml.includes("not turned on yet") &&
      cardHtml.includes("not collected or tracked"),
    `status ${cardPage.status}`,
  );
  const cardManifest = await fetch(`${BASE}${cardPath}/manifest.webmanifest`);
  const manifestJson = await cardManifest.json().catch(() => null);
  check(
    "per-card manifest starts on the card",
    cardManifest.status === 200 && manifestJson?.start_url === cardPath,
  );
  const optIn = await call("POST", `/api${cardPath}/opt-in`, { body: { push: true } });
  check(
    "card push opt-in records consent, push still honestly off",
    optIn.res.status === 200 && optIn.data?.pushOptIn === true &&
      optIn.data?.pushConfigured === false && optIn.data?.locationCollected === false,
    JSON.stringify(optIn.data).slice(0, 200),
  );
  const joinOffer = await call("PUT", "/api/profile/join", {
    cookie, body: { enabled: true, discountPercent: 10 },
  });
  const joinSignup = await call("POST", `/api/join/${joinOffer.data?.slug}`, {
    body: { name: "Join June", phone: "(555) 777-0100", smsConsent: true, source: "qr" },
  });
  check(
    "join signup receives a points card link",
    joinSignup.res.status === 200 &&
      typeof joinSignup.data?.cardPath === "string" &&
      joinSignup.data.cardPath.startsWith("/card/"),
    JSON.stringify(joinSignup.data).slice(0, 200),
  );

  const profile = await call("PUT", "/api/profile", {
    cookie,
    body: {
      salonName: "Smoke Nails",
      city: "Austin, TX",
      services: "Gel Manicure $45",
      specialties: "Gel-X",
      tone: "friendly",
      bookingLink: "https://example.com/book",
      audience: "Regulars",
      offer: "20% off first visit",
    },
  });
  check("profile update", profile.res.status === 200);

  // Brand memory: price list + hours saved once, shown in Settings.
  const brand = await call("PUT", "/api/profile", {
    cookie,
    body: {
      salonName: "Smoke Nails", city: "Austin, TX", services: "Gel Manicure",
      specialties: "Gel-X", tone: "friendly",
      bookingLink: "https://example.com/book", audience: "Regulars",
      offer: "20% off first visit",
      priceList: "Gel Manicure $45\nClassic Pedicure $40",
      hours: "Mon-Sat 9am-7pm, Sun closed",
    },
  });
  const settingsPage = await fetch(`${BASE}/app/settings`, { headers: { Cookie: cookie } });
  const settingsHtml = await settingsPage.text();
  check(
    "brand memory saved and rendered in settings",
    brand.res.status === 200 &&
      settingsHtml.includes("Brand memory (enter once)") &&
      settingsHtml.includes("Gel Manicure") &&
      settingsHtml.includes("$45") &&
      settingsHtml.includes("Find your salon address") &&
      settingsHtml.includes("Start from a menu template"),
    `status ${settingsPage.status}`,
  );
  // Onboarding-style minimal profile save must not wipe brand memory.
  await call("PUT", "/api/profile", {
    cookie,
    body: {
      salonName: "Smoke Nails", city: "Austin, TX", services: "Gel Manicure",
      specialties: "Gel-X", tone: "friendly",
      bookingLink: "https://example.com/book", audience: "Regulars",
      offer: "20% off first visit",
    },
  });
  const settingsAfter = await (await fetch(`${BASE}/app/settings`, { headers: { Cookie: cookie } })).text();
  check("minimal profile save preserves brand memory", settingsAfter.includes("Gel Manicure") && settingsAfter.includes("$45"));

  // Smart address search proxy: auth, query bounds, honest upstream failure.
  const addrUnauth = await fetch(`${BASE}/api/address-search?q=Austin%20TX`);
  check("address search requires login", addrUnauth.status === 401);
  const addrShort = await call("GET", "/api/address-search?q=ab", { cookie });
  check("address search rejects short query", addrShort.res.status === 400);
  const addrDown = await call("GET", "/api/address-search?q=Austin%20Texas", { cookie });
  check(
    "address search upstream down is honest 502 (manual entry still works)",
    addrDown.res.status === 502 && addrDown.data?.error === "source_unavailable",
    JSON.stringify(addrDown.data).slice(0, 200),
  );
  // Structured address save: forged OSM claim downgrades to manual,
  // legacy city derives City, ST for AI/join/card.
  const addrSave = await call("PUT", "/api/profile", {
    cookie,
    body: {
      addressLine: "1200 Congress Ave", cityName: "Austin", stateCode: "TX",
      postalCode: "78701", countryCode: "US", latitude: 30.2672,
      longitude: -97.7431, addressSource: "osm", addressSuggestionId: "forged",
    },
  });
  const addrSettings = await (await fetch(`${BASE}/app/settings`, { headers: { Cookie: cookie } })).text();
  check(
    "structured address saves, forged OSM source downgraded to manual",
    addrSave.res.status === 200 &&
      addrSettings.includes("1200 Congress Ave") &&
      addrSettings.includes("Entered by hand"),
  );
  const badZip = await call("PUT", "/api/profile", {
    cookie, body: { cityName: "Austin", stateCode: "TX", postalCode: "7870" },
  });
  check("invalid ZIP rejected", badZip.res.status === 400 && badZip.data?.error === "invalid_postal_code");

  // Smart weekly plan on dashboard.
  const dash2 = await (await fetch(`${BASE}/app`, { headers: { Cookie: cookie } })).text();
  check(
    "smart weekly plan renders on dashboard",
    dash2.includes("plan") && dash2.includes("one connected week"),
  );

  // Entitlements: free plan cannot mint tracking links (Starter feature),
  // with a one-tap upgrade path; core work above already worked on free.
  const gated = await call("POST", "/api/attribution", {
    cookie, body: { name: "January fill", source: "instagram" },
  });
  check(
    "free plan tracking link gated with upgrade path",
    gated.res.status === 403 && gated.data?.error === "plan_required" &&
      gated.data?.requiredPlan === "starter" &&
      gated.data?.upgradeUrl === "/app/settings#plan",
    JSON.stringify(gated.data).slice(0, 200),
  );
  const gatedImport = await call("POST", "/api/clients/import", {
    cookie, body: { mode: "confirm", text: "Jessica, gel fill" },
  });
  check(
    "free plan client import confirm gated",
    gatedImport.res.status === 403 && gatedImport.data?.error === "plan_required",
    JSON.stringify(gatedImport.data).slice(0, 200),
  );
  const gatedAutomation = await call("PUT", "/api/publish/automation", {
    cookie, body: { enabled: true, consent: true },
  });
  check(
    "free plan automation gated",
    gatedAutomation.res.status === 403 && gatedAutomation.data?.error === "plan_required",
    JSON.stringify(gatedAutomation.data).slice(0, 200),
  );
  // Simulate a paid Starter account in the throwaway smoke DB (no Stripe
  // keys in smoke): attribution below then exercises the paid path.
  {
    const { DatabaseSync } = await import("node:sqlite");
    const db = new DatabaseSync(path.join(tmp, "smoke.db"));
    db.prepare("UPDATE users SET plan = 'starter' WHERE email = ?").run(email);
    db.close();
  }

  // Attribution: create tracking link, click counts as observed, booking
  // is self-reported, estimate labelled — never merged.
  const created = await call("POST", "/api/attribution", {
    cookie, body: { name: "January fill", source: "instagram" },
  });
  const link = created.data?.links?.[0];
  check(
    "attribution link created with UTM destination",
    created.res.status === 201 && Boolean(link?.code) &&
      link.trackedDestination.includes("utm_source=instagram") &&
      link.trackedDestination.includes(`polisha_campaign=${link.code}`) &&
      link.summary.clicks.source === "system_observed" &&
      link.summary.bookings.source === "self_reported" &&
      link.summary.estimate === null,
    JSON.stringify(created.data).slice(0, 300),
  );
  const click = await fetch(`${BASE}/r/${link.code}`, { redirect: "manual" });
  check(
    "tracking redirect goes to booking link with UTM",
    click.status === 302 &&
      (click.headers.get("location") || "").includes("example.com/book") &&
      (click.headers.get("location") || "").includes("utm_campaign=january-fill"),
    `status ${click.status} loc ${click.headers.get("location")}`,
  );
  const badCode = await fetch(`${BASE}/r/nope-nope1`, { redirect: "manual" });
  check("unknown tracking code is 404", badCode.status === 404);
  const logged = await call("POST", "/api/attribution", {
    cookie, body: { action: "log_booking", code: link.code },
  });
  const after = logged.data?.links?.[0];
  check(
    "click observed + booking self-reported stay separate",
    after?.summary.clicks.value === 1 && after?.summary.bookings.value === 1,
    JSON.stringify(after?.summary),
  );
  const anonAttr = await call("GET", "/api/attribution");
  check("attribution requires login", anonAttr.res.status === 401);

  const calendar = await call("POST", "/api/generate/calendar", {
    cookie,
    body: { goal: "more_bookings", platforms: ["Instagram"], days: 3, notes: "" },
  });
  check(
    "calendar generation (template)",
    calendar.res.status === 200 && calendar.data?.posts?.length === 3,
    JSON.stringify(calendar.data).slice(0, 200),
  );

  const campaign = await call("POST", "/api/generate/campaign", {
    cookie,
    body: { campaignType: "slow_day", channel: "SMS", offer: "", notes: "" },
  });
  const smsBody = campaign.data?.campaign?.body || "";
  check(
    "SMS campaign includes opt-out",
    campaign.res.status === 200 && smsBody.includes("Reply STOP to opt out."),
    smsBody.slice(0, 160),
  );

  const rebook = await call("POST", "/api/generate/campaign", {
    cookie,
    body: { campaignType: "rebook", channel: "SMS", offer: "", notes: "" },
  });
  check(
    "rebook campaign (template) includes opt-out",
    rebook.res.status === 200 &&
      (rebook.data?.campaign?.body || "").includes("Reply STOP to opt out."),
    JSON.stringify(rebook.data).slice(0, 200),
  );

  const reply = await call("POST", "/api/generate/reply", {
    cookie,
    body: {
      rating: 2,
      reviewerName: "Smoke Client",
      reviewText: "My gel manicure chipped after two days and I am frustrated.",
      notes: "",
    },
  });
  const replyBody = reply.data?.reply?.body || "";
  check(
    "review reply generation (template) is saved and safe",
    reply.res.status === 200 &&
      reply.data?.reply?.kind === "reply" &&
      replyBody.length >= 30 &&
      !/refund|discount|free|gift|remove your review/i.test(replyBody),
    JSON.stringify(reply.data).slice(0, 200),
  );

  const badRating = await call("POST", "/api/generate/reply", {
    cookie,
    body: { rating: 6, reviewerName: "", reviewText: "Great nails!", notes: "" },
  });
  const shortReview = await call("POST", "/api/generate/reply", {
    cookie,
    body: { rating: 5, reviewerName: "", reviewText: "ok", notes: "" },
  });
  check(
    "review reply validates rating and review length",
    badRating.res.status === 400 && shortReview.res.status === 400,
  );

  const postId = calendar.data?.posts?.[0]?.id;
  const feedbackOk = await call("PATCH", `/api/content/${postId}`, {
    cookie,
    body: { feedback: "yes" },
  });
  const feedbackBad = await call("PATCH", `/api/content/${postId}`, {
    cookie,
    body: { feedback: "maybe" },
  });
  const patchEmpty = await call("PATCH", `/api/content/${postId}`, {
    cookie,
    body: {},
  });
  const statusOk = await call("PATCH", `/api/content/${postId}`, {
    cookie,
    body: { status: "used" },
  });
  check(
    "content PATCH accepts feedback and status, rejects bad values",
    feedbackOk.res.status === 200 &&
      feedbackBad.res.status === 400 &&
      patchEmpty.res.status === 400 &&
      statusOk.res.status === 200,
    JSON.stringify([
      feedbackOk.res.status,
      feedbackBad.res.status,
      patchEmpty.res.status,
      statusOk.res.status,
    ]),
  );

  const reviewsPage = await fetch(`${BASE}/app/reviews`, {
    headers: { Cookie: cookie },
  });
  const reviewsHtml = await reviewsPage.text();
  check(
    "reviews page renders for signed-in user",
    reviewsPage.status === 200 &&
      reviewsHtml.includes("Reply to Google reviews"),
    `status ${reviewsPage.status}`,
  );

  const exported = await call("GET", "/api/export", { cookie });
  check(
    "export contains structured address fields",
    exported.data?.profile?.address_line === "1200 Congress Ave" &&
      exported.data?.profile?.city === "Austin, TX" &&
      exported.data?.profile?.address_source === "manual",
    JSON.stringify(exported.data?.profile ?? {}).slice(0, 200),
  );
  check(
    "export contains generated content including reply and feedback",
    exported.res.status === 200 &&
      Array.isArray(exported.data?.content) &&
      exported.data.content.length >= 4 &&
      exported.data.content.some((item) => item.kind === "reply") &&
      exported.data.content.some(
        (item) => item.id === postId && item.feedback === "yes",
      ),
  );

  const other = await call("POST", "/api/auth/signup", {
    body: {
      email: `other-${Date.now()}@example.com`,
      password: "smoke-password-456",
    },
  });
  const otherCookie = cookieFrom(other.res);
  const victimId = exported.data.content[0].id;
  const crossDelete = await call("DELETE", `/api/content/${victimId}`, {
    cookie: otherCookie,
  });
  check("cross-user content access blocked", crossDelete.res.status === 404);

  const forgot = await call("POST", "/api/auth/forgot-password", {
    body: { email },
  });
  check(
    "forgot-password reports unconfigured email honestly",
    forgot.res.status === 503,
  );

  const reset = await call("POST", "/api/auth/reset-password", {
    body: { token: "deadbeef", password: "another-password-123" },
  });
  check("invalid reset token rejected", reset.res.status === 400);

  const checkout = await call("POST", "/api/billing/checkout", {
    cookie,
    body: { plan: "starter" },
  });
  check(
    "billing reports unconfigured honestly",
    checkout.res.status === 503,
  );

  const webhook = await fetch(`${BASE}/api/billing/webhook`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ type: "checkout.session.completed" }),
  });
  check("unsigned webhook rejected", webhook.status === 400);

  const badDelete = await call("DELETE", "/api/account", {
    cookie,
    body: { password: "wrong-password-123" },
  });
  check("account deletion requires correct password", badDelete.res.status === 403);

  const emailChangeAnon = await call("POST", "/api/account/email", {
    body: { newEmail: "new@example.com", currentPassword: "smoke-password-123" },
  });
  check("email change requires login", emailChangeAnon.res.status === 401);

  const emailChange = await call("POST", "/api/account/email", {
    cookie,
    body: { newEmail: "new@example.com", currentPassword: "smoke-password-123" },
  });
  check(
    "email change reports unconfigured email honestly",
    emailChange.res.status === 503 &&
      emailChange.data?.error === "email_not_configured",
    JSON.stringify(emailChange.data),
  );

  const demo = await call("POST", "/api/auth/demo", { body: {} });
  const demoCookie = cookieFrom(demo.res);
  const demoEmailChange = await call("POST", "/api/account/email", {
    cookie: demoCookie,
    body: { newEmail: "new@example.com", currentPassword: "whatever-123" },
  });
  check(
    "demo workspace cannot change email",
    demo.res.status === 200 && demoEmailChange.res.status === 403,
    JSON.stringify([demo.res.status, demoEmailChange.res.status]),
  );

  const badConfirm = await call("POST", "/api/account/email/confirm", {
    body: { token: "v1.forged.signature" },
  });
  check("forged email-change link rejected", badConfirm.res.status === 400);


  // CSV import preview: classifies rows, writes nothing until confirm.
  const importText =
    'Name,Service,Phone,Last visit\n"Nguyen, Lan",Gel,555-123-4567,2026-12-01\nAnna,acrylic,3125550199,2026-12-01\nAnna,acrylic,3125550199,2026-12-01\n12345,gel,2026-12-01';
  const importPreview = await call("POST", "/api/clients/import", {
    cookie,
    body: { text: importText, cycleDays: 21, mode: "preview" },
  });
  check(
    "csv import preview classifies valid/duplicate/error",
    importPreview.res.status === 200 &&
      importPreview.data?.preview?.counts?.valid === 2 &&
      importPreview.data?.preview?.counts?.duplicate === 1 &&
      importPreview.data?.preview?.counts?.error === 1,
    JSON.stringify(importPreview.data),
  );
  const clientsBefore = await call("GET", "/api/clients", { cookie });
  const namesBefore = JSON.stringify(clientsBefore.data);
  check(
    "csv import preview writes nothing",
    !namesBefore.includes("Nguyen, Lan"),
    namesBefore.slice(0, 200),
  );
  const importConfirm = await call("POST", "/api/clients/import", {
    cookie,
    body: { text: importText, cycleDays: 21, mode: "confirm" },
  });
  check(
    "csv import confirm writes valid rows only",
    importConfirm.res.status === 200 && importConfirm.data?.imported === 2,
    JSON.stringify(importConfirm.data).slice(0, 200),
  );

  // HEIC: synthetic 96x64 fixture (pillow-heif) converts on-server.
  const heicBytes = Buffer.from("AAAAHGZ0eXBoZWljAAAAAG1pZjFoZWljbWlhZgAAAVZtZXRhAAAAAAAAACFoZGxyAAAAAAAAAABwaWN0AAAAAAAAAAAAAAAAAAAAACJpbG9jAAAAAERAAAEAAQAAAAABegABAAAAAAAAACAAAAAjaWluZgAAAAAAAQAAABVpbmZlAgAAAAABAABodmMxAAAAAA5waXRtAAAAAAABAAAA1mlwcnAAAAC3aXBjbwAAAHhodmNDAQNwAAAAkAAAAAAAHvAA/P34+AAADwNgAAEAGEABDAH//wNwAAADAJAAAAMAAAMAHroCQGEAAQArQgEBA3AAAAMAkAAAAwAAAwAeoDCBBZbqSSmubgIaDAgAAAMAyAAAAwAIQGIAAQAHRAHBcrAiQAAAABNjb2xybmNseAABAA0ABoAAAAAUaXNwZQAAAAAAAABgAAAAQAAAABBwaXhpAAAAAAMICAgAAAAXaXBtYQAAAAAAAAABAAEEgQIDBAAAAChtZGF0AAAAHCgBrwW4VmY3Cn1ex+v76v6H8mOKXus3sfsT2fg=", "base64");
  const heicForm = new FormData();
  heicForm.set("photo", new File([heicBytes], "IMG_0001.HEIC", { type: "image/heic" }));
  const heicConvert = await fetch(`${BASE}/api/generate/photo/convert`, {
    method: "POST",
    headers: { Cookie: cookie },
    body: heicForm,
  });
  const heicConvertData = await heicConvert.json().catch(() => null);
  check(
    "heic photo converts to jpeg data url",
    heicConvert.status === 200 &&
      String(heicConvertData?.imageDataUrl || "").startsWith("data:image/jpeg;base64,") &&
      heicConvertData?.width === 96,
    JSON.stringify(heicConvertData).slice(0, 200),
  );
  const mediaForm = new FormData();
  mediaForm.set("photo", new File([heicBytes], "IMG_0001.HEIC", { type: "image/heic" }));
  const heicMedia = await fetch(`${BASE}/api/publish/media`, {
    method: "POST",
    headers: { Cookie: cookie },
    body: mediaForm,
  });
  const heicMediaData = await heicMedia.json().catch(() => null);
  check(
    "heic publish media uploads as converted jpeg",
    heicMedia.status === 201 && heicMediaData?.converted === true && !!heicMediaData?.mediaId,
    JSON.stringify(heicMediaData),
  );
  const fakeForm = new FormData();
  fakeForm.set("photo", new File([Buffer.from("not a photo")], "fake.heic", { type: "image/heic" }));
  const fakeMedia = await fetch(`${BASE}/api/publish/media`, {
    method: "POST",
    headers: { Cookie: cookie },
    body: fakeForm,
  });
  check("fake heic rejected by magic bytes", fakeMedia.status === 400);
  const anonConvert = await fetch(`${BASE}/api/generate/photo/convert`, {
    method: "POST",
    body: (() => { const f = new FormData(); f.set("photo", new File([heicBytes], "x.heic")); return f; })(),
  });
  check("heic convert requires login", anonConvert.status === 401);

  const login = await call("POST", "/api/auth/login", {
    body: { email, password: "smoke-password-123" },
  });
  check("login", login.res.status === 200);
} catch (error) {
  failed += 1;
  console.error(error);
} finally {
  try {
    process.kill(-server.pid, "SIGTERM");
  } catch {
    server.kill("SIGTERM");
  }
  rmSync(tmp, { recursive: true, force: true });
}

console.log(`\nsmoke: ${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
