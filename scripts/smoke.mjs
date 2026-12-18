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
const tmp = mkdtempSync(path.join(tmpdir(), "nailmuse-smoke-"));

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

  const email = `smoke-${Date.now()}@example.com`;
  const signup = await call("POST", "/api/auth/signup", {
    body: { email, password: "smoke-password-123", salonName: "Smoke Nails" },
  });
  check("signup", signup.res.status === 200, JSON.stringify(signup.data));
  const cookie = cookieFrom(signup.res);
  check("session cookie set", cookie.startsWith("nm_session="));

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

  const exported = await call("GET", "/api/export", { cookie });
  check(
    "export contains generated content",
    exported.res.status === 200 &&
      Array.isArray(exported.data?.content) &&
      exported.data.content.length >= 4,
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
