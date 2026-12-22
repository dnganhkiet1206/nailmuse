import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import {
  buildTrackedLink,
  campaignCode,
  campaignSlug,
  parseAttribution,
  presentCampaignLink,
  summarizeAttribution,
} from "../src/lib/attribution.ts";
import {
  brandCompleteness,
  brandMemoryForPrompt,
  normalizePriceList,
  parsePriceList,
} from "../src/lib/brandMemory.ts";
import { evaluateContent, factsFromProfile } from "../src/lib/contentGuard.ts";
import {
  isAlertConfigured,
  isCaptchaConfigured,
  opsReadiness,
  sendAlert,
  verifyCaptcha,
} from "../src/lib/ops.ts";
import {
  buildWeeklyPlan,
  weeklyPlanNotes,
  weeklySignals,
} from "../src/lib/weeklyPlan.ts";

// ---------- Attribution trung thực ----------

test("attribution: tracked link carries UTM + code, keeps existing params", () => {
  const url = buildTrackedLink("https://book.example.com/luxe?ref=qr#top", {
    source: "instagram",
    campaignName: "Lấp ghế tháng 1!",
    code: "lap-ghe-thang-1-abc234",
  });
  assert.ok(url);
  const parsed = new URL(url);
  assert.equal(parsed.searchParams.get("utm_source"), "instagram");
  assert.equal(parsed.searchParams.get("utm_medium"), "polisha");
  assert.equal(parsed.searchParams.get("utm_campaign"), "lap-ghe-thang-1");
  assert.equal(parsed.searchParams.get("polisha_campaign"), "lap-ghe-thang-1-abc234");
  assert.equal(parsed.searchParams.get("ref"), "qr");
  assert.equal(parsed.hash, "#top");
  assert.deepEqual(parseAttribution(url), {
    source: "instagram",
    medium: "polisha",
    campaign: "lap-ghe-thang-1",
    code: "lap-ghe-thang-1-abc234",
  });
});

test("attribution: dangerous or invalid destinations are refused", () => {
  const input = { source: "sms" as const, campaignName: "x", code: "x-abc234" };
  assert.equal(buildTrackedLink("javascript:alert(1)", input), null);
  assert.equal(buildTrackedLink("data:text/html,hi", input), null);
  assert.equal(buildTrackedLink("https://localhost/book", input), null);
  assert.equal(buildTrackedLink("not a url", input), null);
  assert.equal(buildTrackedLink("", input), null);
  assert.equal(
    buildTrackedLink("https://book.example.com", { ...input, code: "BAD CODE!" }),
    null,
  );
});

test("attribution: summary never merges observed / self-reported / estimate", () => {
  const s = summarizeAttribution({ clicks: 40, selfReportedBookings: 4 }, 4500);
  assert.deepEqual(s.clicks, { value: 40, source: "system_observed" });
  assert.deepEqual(s.bookings, { value: 4, source: "self_reported" });
  assert.deepEqual(s.estimate, { cents: 18000, source: "estimate", basisBookings: 4 });
  assert.equal(s.clickToBookingRate, 0.1);

  // No avg ticket or no self-reported bookings -> no estimate, ever.
  assert.equal(summarizeAttribution({ clicks: 40, selfReportedBookings: 4 }, 0).estimate, null);
  assert.equal(summarizeAttribution({ clicks: 40, selfReportedBookings: 0 }, 4500).estimate, null);
  // Clicks alone never become bookings or money.
  const clicksOnly = summarizeAttribution({ clicks: 100, selfReportedBookings: 0 }, 4500);
  assert.equal(clicksOnly.bookings.value, 0);
  assert.equal(clicksOnly.clickToBookingRate, null);
  // Negative/garbage counts clamp to zero.
  assert.equal(summarizeAttribution({ clicks: -5, selfReportedBookings: Number.NaN }, 4500).clicks.value, 0);
});

test("attribution: code is slug + unguessable suffix; slug strips Vietnamese marks", () => {
  assert.equal(campaignSlug("Đặt lịch Tết 2027"), "dat-lich-tet-2027");
  const code = campaignCode("Valentine fill", new Uint8Array([0, 1, 2, 3, 4, 5]));
  assert.match(code, /^valentine-fill-[a-z2-9]{6}$/);
  const presented = presentCampaignLink(
    {
      code, name: "Valentine fill", source: "instagram",
      destinationUrl: "https://book.example.com/luxe", createdAt: "2026-12-22",
      clicks: 3, selfReportedBookings: 1,
    },
    "https://polisha.example.com/",
    4500,
  );
  assert.equal(presented.trackingUrl, `https://polisha.example.com/r/${code}`);
  assert.ok(presented.trackedDestination.includes("utm_campaign=valentine-fill"));
});

// ---------- Brand memory ----------

const brandProfile = {
  salonName: "Luxe Nails", city: "Austin, TX",
  services: "Gel manicure, Gel-X", specialties: "chrome",
  tone: "friendly", bookingLink: "https://book.example.com/luxe",
  reviewLink: "", audience: "regulars", offer: "",
  priceList: "Gel Manicure $45\nGel-X Extensions $65\nAsk us about art\n- Classic Pedicure: $40",
  hours: "Mon–Sat 9am–7pm, Sun closed",
};

test("brand memory: price list parses only lines with a real price", () => {
  assert.deepEqual(parsePriceList(brandProfile.priceList), [
    { service: "Gel Manicure", priceText: "$45", amount: 45 },
    { service: "Gel-X Extensions", priceText: "$65", amount: 65 },
    { service: "Classic Pedicure", priceText: "$40", amount: 40 },
  ]);
  assert.deepEqual(parsePriceList(""), []);
  assert.equal(normalizePriceList("  Gel $45  \n\n\nPedi $40"), "Gel $45\nPedi $40");
});

test("brand memory: prompt block marks missing fields as never-invent", () => {
  const full = brandMemoryForPrompt(brandProfile);
  assert.ok(full.price_list_exact.includes("Gel Manicure: $45"));
  assert.equal(full.opening_hours, "Mon–Sat 9am–7pm, Sun closed");
  assert.match(full.current_offer, /never invent/);
  const empty = brandMemoryForPrompt({ ...brandProfile, priceList: "", hours: "" });
  assert.match(empty.price_list_exact, /never state any price/);
  assert.match(empty.opening_hours, /never state hours/);
});

test("brand memory: completeness scores entered facts only", () => {
  const full = brandCompleteness({ ...brandProfile, offer: "20% off first visit" });
  assert.equal(full.score, 100);
  assert.deepEqual(full.missing, []);
  const bare = brandCompleteness({
    ...brandProfile, priceList: "", hours: "", offer: "", bookingLink: "",
  });
  assert.ok(bare.missing.includes("priceList"));
  assert.ok(bare.missing.includes("hours"));
  assert.ok(bare.score < 70);
});

test("brand memory: guard allows saved price/hours, blocks invented ones", () => {
  const facts = factsFromProfile(brandProfile);
  const ok = evaluateContent(
    "Gel manicure is $45 at Luxe Nails. We are open Mon–Sat 9am–7pm — book your set!",
    { facts, kind: "post" },
  );
  assert.equal(ok.hardFail, false, JSON.stringify(ok.violations));
  const invented = evaluateContent(
    "Gel manicure is only $25 today at Luxe Nails, open until 10pm!",
    { facts, kind: "post" },
  );
  assert.equal(invented.hardFail, true);
  assert.ok(invented.violations.some((v) => v.kind === "invented-price"));
});

// ---------- Smart weekly plan ----------

const planBase = {
  startDateKey: "2026-12-22", // Tuesday
  dueContactable: 0,
  lapsedContactable: 0,
  hasReviewLink: true,
  hasOffer: false,
  hasBookingLink: true,
};

test("weekly plan: 7 coordinated days keyed to weekday, not 7 loose captions", () => {
  const plan = buildWeeklyPlan(planBase);
  assert.equal(plan.days.length, 7);
  const byWeekday = new Map(plan.days.map((d) => [d.weekday, d.intent]));
  assert.equal(byWeekday.get(1), "showcase"); // Mon
  assert.equal(byWeekday.get(2), "fill_chairs"); // Tue quiet
  assert.equal(byWeekday.get(3), "fill_chairs"); // Wed quiet (no real offer)
  assert.equal(byWeekday.get(5), "weekend_booking"); // Fri
  assert.equal(byWeekday.get(0), "review"); // Sun after busy weekend
  assert.equal(plan.theme, "showcase_and_reviews");
  // No intent repeats more than twice; week has a real arc.
  const counts = new Map<string, number>();
  for (const d of plan.days) counts.set(d.intent, (counts.get(d.intent) ?? 0) + 1);
  assert.ok(Math.max(...counts.values()) <= 2);
  assert.ok(counts.size >= 5);
});

test("weekly plan: real signals reshape the week; missing facts never invented", () => {
  const busy = buildWeeklyPlan({
    ...planBase, dueContactable: 6, lapsedContactable: 9, hasOffer: true,
  });
  const byWeekday = new Map(busy.days.map((d) => [d.weekday, d]));
  assert.equal(byWeekday.get(2)?.intent, "winback");
  assert.equal(byWeekday.get(2)?.reasonCount, 9);
  assert.equal(byWeekday.get(3)?.intent, "offer"); // only because offer is real
  assert.equal(byWeekday.get(4)?.intent, "rebook");
  assert.equal(byWeekday.get(4)?.reasonCount, 6);
  assert.equal(busy.theme, "fill_and_return");

  const bare = buildWeeklyPlan({
    ...planBase, hasReviewLink: false, hasBookingLink: false,
  });
  assert.ok(!bare.days.some((d) => d.intent === "review"));
  assert.ok(!bare.days.some((d) => d.intent === "offer"));
  assert.ok(bare.days.every((d) => d.cta !== "book" && d.cta !== "review"));
  assert.equal(bare.theme, "steady_growth");

  const seasonal = buildWeeklyPlan({ ...planBase, seasonName: "Valentine's Day" });
  assert.equal(seasonal.theme, "seasonal");
  const notes = weeklyPlanNotes(seasonal, "Valentine's Day");
  assert.match(notes, /COORDINATED WEEKLY PLAN/);
  assert.match(notes, /Day 1 \(2026-12-22\)/);
  assert.match(notes, /Never invent prices/);
});

test("weekly plan: signals count only consented clients", () => {
  const today = "2026-12-22";
  const signals = weeklySignals(
    [
      { lastVisit: "2026-12-01", cycleDays: 21, consentSms: "confirmed", consentEmail: "unknown" }, // due today
      { lastVisit: "2026-12-01", cycleDays: 21, consentSms: "unknown", consentEmail: "unknown" }, // no consent
      { lastVisit: "2026-10-01", cycleDays: 21, consentSms: "unknown", consentEmail: "confirmed" }, // lapsed
      { lastVisit: "2026-12-20", cycleDays: 21, consentSms: "confirmed", consentEmail: "unknown" }, // not due
    ],
    today,
  );
  assert.deepEqual(signals, { dueContactable: 1, lapsedContactable: 1 });
});

// ---------- Ops: alert + CAPTCHA readiness (env-gated) ----------

test("ops: alert is a no-op without env, sends once with cooldown when configured", async () => {
  assert.equal(isAlertConfigured({} as NodeJS.ProcessEnv), false);
  assert.deepEqual(await sendAlert("x", "y", { env: {} as NodeJS.ProcessEnv }), {
    sent: false, reason: "not_configured",
  });
  const calls: string[] = [];
  const fetchFn = (async (url: string, init: { body: string }) => {
    calls.push(`${url} ${init.body}`);
    return { ok: true };
  }) as unknown as typeof fetch;
  const env = { ALERT_WEBHOOK_URL: "https://hooks.example.com/alert" } as unknown as NodeJS.ProcessEnv;
  const first = await sendAlert("test_event", "boom", { env, fetchFn, now: 1_000_000 });
  assert.deepEqual(first, { sent: true, reason: "sent" });
  const second = await sendAlert("test_event", "boom again", { env, fetchFn, now: 1_060_000 });
  assert.deepEqual(second, { sent: false, reason: "cooldown" });
  assert.equal(calls.length, 1);
  assert.ok(!calls[0].includes("hooks.example.com/alert\","));
});

test("ops: captcha off by default; fail-closed once secret is configured", async () => {
  assert.equal(isCaptchaConfigured({} as NodeJS.ProcessEnv), false);
  assert.deepEqual(await verifyCaptcha("", { env: {} as NodeJS.ProcessEnv }), {
    ok: true, required: false, reason: "not_configured",
  });
  const env = { TURNSTILE_SECRET_KEY: "test-secret" } as unknown as NodeJS.ProcessEnv;
  assert.equal((await verifyCaptcha("", { env })).reason, "missing_token");

  const okFetch = (async () => ({
    ok: true, json: async () => ({ success: true }),
  })) as unknown as typeof fetch;
  assert.deepEqual(await verifyCaptcha("tok", { env, fetchFn: okFetch }), {
    ok: true, required: true, reason: "verified",
  });
  const badFetch = (async () => ({
    ok: true, json: async () => ({ success: false }),
  })) as unknown as typeof fetch;
  assert.equal((await verifyCaptcha("tok", { env, fetchFn: badFetch })).ok, false);
  const downFetch = (async () => { throw new Error("down"); }) as unknown as typeof fetch;
  const down = await verifyCaptcha("tok", { env, fetchFn: downFetch });
  assert.equal(down.ok, false); // never fail-open once enabled
  assert.equal(down.reason, "verify_failed");

  assert.deepEqual(opsReadiness({} as NodeJS.ProcessEnv), {
    alerts: "not-configured", captcha: "not-configured",
  });
  assert.deepEqual(opsReadiness(env), {
    alerts: "not-configured", captcha: "configured",
  });
});

// ---------- Backup + restore drill (real scripts, tmp DB) ----------

test("ops: backup writes checksum, restore drill passes, live path refused", () => {
  const tmp = mkdtempSync(path.join(tmpdir(), "polisha-ops-test-"));
  try {
    const liveDb = path.join(tmp, "live.db");
    const db = new DatabaseSync(liveDb);
    db.exec(`
      CREATE TABLE users (id INTEGER PRIMARY KEY, email TEXT);
      CREATE TABLE profiles (user_id INTEGER);
      CREATE TABLE clients (id INTEGER PRIMARY KEY);
      CREATE TABLE content_items (id INTEGER PRIMARY KEY);
      CREATE TABLE publish_jobs (id INTEGER PRIMARY KEY);
      INSERT INTO users (email) VALUES ('owner@example.com');
    `);
    db.close();
    const outDir = path.join(tmp, "backups");
    const env = { ...process.env, NM_DB_PATH: liveDb, BACKUP_KEEP: "2" };
    execFileSync("node", ["scripts/backup.mjs", outDir], { env, encoding: "utf8" });
    const files = readdirSync(outDir);
    const backup = files.find((f) => f.endsWith(".db"));
    assert.ok(backup, files.join(","));
    assert.ok(files.includes(`${backup}.sha256`));

    const drill = execFileSync(
      "node",
      ["scripts/restore-drill.mjs", path.join(outDir, backup)],
      { env, encoding: "utf8" },
    );
    assert.match(drill, /restore drill: PASS/);
    assert.match(drill, /table users: 1 row/);

    // Tampered backup fails the checksum.
    writeFileSync(path.join(outDir, backup), "not a database");
    assert.throws(() =>
      execFileSync("node", ["scripts/restore-drill.mjs", path.join(outDir, backup)], {
        env, encoding: "utf8", stdio: "pipe",
      }),
    );
    // Drilling the live DB path is refused outright.
    assert.throws(() =>
      execFileSync("node", ["scripts/restore-drill.mjs", liveDb], {
        env, encoding: "utf8", stdio: "pipe",
      }),
    );
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
});
