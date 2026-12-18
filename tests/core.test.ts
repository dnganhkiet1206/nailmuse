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
