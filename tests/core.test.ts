import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { test } from "node:test";
import { honeypotTripped, isDisposableEmail } from "../src/lib/abuse.ts";
import { passwordPolicyError } from "../src/lib/password.ts";
import { monthlyLimit, monthKey, planName } from "../src/lib/plans.ts";
import { checkRateLimit, clientIp } from "../src/lib/ratelimit.ts";
import { verifyStripeSignature } from "../src/lib/stripe.ts";

test("disposable emails are rejected, salon emails pass", () => {
  assert.equal(isDisposableEmail("a@mailinator.com"), true);
  assert.equal(isDisposableEmail("owner@luxenails.com"), false);
});

test("honeypot trips only when filled", () => {
  assert.equal(honeypotTripped({ companyWebsite: "http://spam" }), true);
  assert.equal(honeypotTripped({ companyWebsite: "" }), false);
  assert.equal(honeypotTripped({}), false);
});

test("password policy enforces length bounds", () => {
  assert.ok(passwordPolicyError("short"));
  assert.equal(passwordPolicyError("a-long-enough-password"), null);
  assert.ok(passwordPolicyError("x".repeat(100)));
});

test("plan limits and names", () => {
  assert.equal(monthlyLimit("free"), 7);
  assert.equal(monthlyLimit("starter"), 30);
  assert.equal(monthlyLimit("pro"), 200);
  assert.equal(planName("starter"), "Starter");
  assert.match(monthKey(new Date(2026, 11, 18)), /^2026-12$/);
});

test("rate limit blocks after the cap and reports retry", () => {
  const key = `test-${Date.now()}`;
  assert.equal(checkRateLimit(key, 2, 60_000).ok, true);
  assert.equal(checkRateLimit(key, 2, 60_000).ok, true);
  const blocked = checkRateLimit(key, 2, 60_000);
  assert.equal(blocked.ok, false);
  assert.ok(blocked.retryAfterSec > 0);
});

test("stripe signature accepts valid, rejects tampered and stale", () => {
  const secret = "whsec_test";
  process.env.STRIPE_WEBHOOK_SECRET = secret;
  const payload = JSON.stringify({ id: "evt_1" });
  const now = Math.floor(Date.now() / 1000);
  const sign = (t: number, body: string) =>
    createHmac("sha256", secret).update(`${t}.${body}`).digest("hex");
  assert.equal(
    verifyStripeSignature(payload, `t=${now},v1=${sign(now, payload)}`),
    true,
  );
  assert.equal(
    verifyStripeSignature(payload + "x", `t=${now},v1=${sign(now, payload)}`),
    false,
  );
  const stale = now - 3600;
  assert.equal(
    verifyStripeSignature(payload, `t=${stale},v1=${sign(stale, payload)}`),
    false,
  );
  assert.equal(verifyStripeSignature(payload, null), false);
});

test("clientIp ignores spoofed forwarding headers unless proxy is trusted", () => {
  const req = new Request("http://localhost/api/auth/login", {
    headers: { "x-forwarded-for": "1.2.3.4, 5.6.7.8" },
  });
  const saved = { ...process.env };
  try {
    delete process.env.VERCEL;
    delete process.env.TRUST_PROXY;
    assert.equal(clientIp(req), "local");
    // TRUST_PROXY=0 must not enable trust (non-empty string is truthy).
    process.env.TRUST_PROXY = "0";
    assert.equal(clientIp(req), "local");
    process.env.TRUST_PROXY = "1";
    delete process.env.TRUST_PROXY_HOPS;
    // Rightmost entry is the one our proxy appended; leftmost is spoofable.
    assert.equal(clientIp(req), "5.6.7.8");
    process.env.TRUST_PROXY_HOPS = "not-a-number";
    assert.equal(clientIp(req), "5.6.7.8");
  } finally {
    process.env = saved;
  }
});

import { getLandingDictionary, negotiateLocale } from "../src/lib/i18n.ts";
import { isSessionIdle, shouldTouchSession, SESSION_IDLE_MS } from "../src/lib/session.ts";

test("locale negotiation prefers explicit choice, then Accept-Language", () => {
  assert.equal(negotiateLocale("vi", "en-US"), "vi");
  assert.equal(negotiateLocale("fr", "vi-VN,vi;q=0.9"), "vi");
  assert.equal(negotiateLocale(null, "en-US,en;q=0.9,vi;q=0.8"), "en");
  assert.equal(negotiateLocale(null, "fr-FR"), "en");
  assert.equal(negotiateLocale(null, null), "en");
});

test("landing dictionaries have matching structure in EN and VI", () => {
  const en = getLandingDictionary("en");
  const vi = getLandingDictionary("vi");
  assert.equal(vi.features.items.length, en.features.items.length);
  assert.equal(vi.how.steps.length, en.how.steps.length);
  assert.equal(vi.faq.items.length, en.faq.items.length);
  assert.equal(vi.hero.bullets.length, en.hero.bullets.length);
  for (const id of ["free", "starter", "pro"]) {
    assert.equal(vi.pricing.plans[id].features.length, en.pricing.plans[id].features.length);
  }
  assert.notEqual(vi.hero.titleLead, en.hero.titleLead);
});

test("session idle timeout revokes stale sessions, spares legacy rows", () => {
  const now = Date.parse("2026-12-18T09:40:00Z");
  const fresh = new Date(now - 60_000).toISOString();
  const stale = new Date(now - SESSION_IDLE_MS - 1000).toISOString();
  assert.equal(isSessionIdle(fresh, now), false);
  assert.equal(isSessionIdle(stale, now), true);
  assert.equal(isSessionIdle("", now), false);
  assert.equal(isSessionIdle("not-a-date", now), false);
  assert.equal(shouldTouchSession("", now), true);
  assert.equal(shouldTouchSession(fresh, now), false);
  assert.equal(shouldTouchSession(new Date(now - 2 * 3600_000).toISOString(), now), true);
});

import { PLANS } from "../src/lib/plans.ts";
import { buildLandingJsonLd, jsonLdScript } from "../src/lib/structured-data.ts";

test("landing JSON-LD mirrors plan prices and FAQ, escapes script breakout", () => {
  const faq = [{ q: "Giá?</script>", a: "Rẻ <b>thật</b>" }];
  const graph = buildLandingJsonLd("vi", faq) as {
    "@context": string;
    "@graph": [
      { inLanguage: string; offers: { name: string; price: string }[] },
      { mainEntity: { name: string; acceptedAnswer: { text: string } }[] },
    ];
  };
  assert.equal(graph["@context"], "https://schema.org");
  const [app, faqPage] = graph["@graph"];
  assert.equal(app.inLanguage, "vi");
  assert.deepEqual(
    app.offers.map((o) => [o.name, o.price]),
    PLANS.map((p) => [p.name, p.price.toFixed(2)]),
  );
  assert.equal(faqPage.mainEntity[0].acceptedAnswer.text, "Rẻ <b>thật</b>");
  const script = jsonLdScript(faqPage);
  assert.ok(!script.includes("</script>"));
  assert.equal(JSON.parse(script).mainEntity[0].name, "Giá?</script>");
});

import { buildChatRequest } from "../src/lib/ai.ts";

test("chat request shape matches model family", () => {
  const prev = process.env.AI_MODEL;
  try {
    delete process.env.AI_MODEL;
    const luna = buildChatRequest("s", "u", 100);
    assert.equal(luna.model, "gpt-6-luna");
    assert.equal(luna.reasoning_effort, "none");
    assert.equal(luna.max_completion_tokens, 100);
    assert.equal("max_tokens" in luna, false);
    process.env.AI_MODEL = "some-open-model";
    const classic = buildChatRequest("s", "u", 100);
    assert.equal(classic.max_tokens, 100);
    assert.equal(classic.temperature, 0.85);
  } finally {
    if (prev === undefined) delete process.env.AI_MODEL;
    else process.env.AI_MODEL = prev;
  }
});

test("trial days default 14, clamp 0..30", async () => {
  const { trialDays } = await import("../src/lib/stripe.ts");
  delete process.env.STRIPE_TRIAL_DAYS;
  assert.equal(trialDays(), 14);
  process.env.STRIPE_TRIAL_DAYS = "0";
  assert.equal(trialDays(), 0);
  process.env.STRIPE_TRIAL_DAYS = "99";
  assert.equal(trialDays(), 30);
  delete process.env.STRIPE_TRIAL_DAYS;
});

test("every campaign type has EN and VI labels", async () => {
  const { CAMPAIGN_TYPES } = await import("../src/lib/options.ts");
  const { campaignTypeText } = await import("../src/lib/messages/common.ts");
  for (const type of CAMPAIGN_TYPES) {
    assert.notEqual(campaignTypeText("en", type.value), type.value, `EN label missing: ${type.value}`);
    assert.notEqual(campaignTypeText("vi", type.value), type.value, `VI label missing: ${type.value}`);
  }
});

test("next seasons wrap around the year", async () => {
  const { nextSeasons } = await import("../src/lib/seasons.ts");
  const dec = nextSeasons(new Date(2026, 11, 21), 3);
  assert.equal(dec[0].key, "christmas");
  assert.equal(dec[1].key, "januaryRefresh");
  assert.equal(dec[1].date.getFullYear(), 2027);
  assert.equal(dec[2].key, "valentines");
});
