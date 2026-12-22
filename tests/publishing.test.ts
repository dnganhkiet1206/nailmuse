import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { test } from "node:test";

process.env.PUBLISHING_TOKEN_KEY = randomBytes(32).toString("base64");
process.env.META_APP_ID = "meta-app-id";
process.env.META_APP_SECRET = "meta-secret";
process.env.GOOGLE_CLIENT_ID = "google-client-id";
process.env.GOOGLE_CLIENT_SECRET = "google-secret";

const {
  buildGoogleAuthUrl,
  buildMetaAuthUrl,
  canPublish,
  decryptToken,
  encryptToken,
  exchangeGoogleCode,
  exchangeMetaCode,
  isDue,
  publishToProvider,
  PublishError,
  signOAuthState,
  verifyOAuthState,
} = await import("../src/lib/publishing.ts");

function jsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

test("tokens encrypt at rest and tampering is rejected", () => {
  const stored = encryptToken("page-token-123");
  assert.ok(!stored.includes("page-token-123"));
  assert.equal(decryptToken(stored), "page-token-123");
  const parts = stored.split(".");
  parts[3] = Buffer.from("tampered!!").toString("base64url");
  assert.throws(() => decryptToken(parts.join(".")));
});

test("approval gate: only approved due jobs may publish", () => {
  assert.equal(canPublish("pending_approval"), false);
  assert.equal(canPublish("approved"), true);
  assert.equal(canPublish("published"), false);
  assert.equal(
    isDue({ status: "pending_approval", scheduledAt: "" }),
    false,
  );
  assert.equal(isDue({ status: "approved", scheduledAt: "" }), true);
  assert.equal(
    isDue(
      { status: "approved", scheduledAt: "2999-01-01T00:00:00.000Z" },
      new Date("2026-12-21T00:00:00.000Z"),
    ),
    false,
  );
});

test("OAuth state is signed, owner-bound and provider-bound", () => {
  const state = signOAuthState(7, "meta");
  assert.equal(verifyOAuthState(state, 7, "meta"), true);
  assert.equal(verifyOAuthState(state, 8, "meta"), false);
  assert.equal(verifyOAuthState(state, 7, "google"), false);
  assert.equal(verifyOAuthState(`${state}x`, 7, "meta"), false);
});

test("auth URLs request only publishing scopes", () => {
  const meta = new URL(buildMetaAuthUrl("s", "https://example.com/cb"));
  assert.match(meta.searchParams.get("scope") ?? "", /pages_manage_posts/);
  assert.match(meta.searchParams.get("scope") ?? "", /instagram_content_publish/);
  assert.doesNotMatch(meta.searchParams.get("scope") ?? "", /ads_management|email/);
  const google = new URL(buildGoogleAuthUrl("s", "https://example.com/cb"));
  assert.equal(
    google.searchParams.get("scope"),
    "https://www.googleapis.com/auth/business.manage",
  );
  assert.equal(google.searchParams.get("access_type"), "offline");
});

test("Meta exchange discovers Page + linked Instagram with page token", async () => {
  const calls: string[] = [];
  const fetchFn = (async (url: string) => {
    calls.push(String(url));
    if (String(url).includes("fb_exchange_token")) {
      return jsonResponse({ access_token: "long-user-token" });
    }
    if (String(url).includes("/oauth/access_token")) {
      return jsonResponse({ access_token: "short-token" });
    }
    return jsonResponse({
      data: [
        {
          id: "page-1",
          name: "Luxe Nails",
          access_token: "page-token",
          instagram_business_account: { id: "ig-1", username: "luxenails" },
        },
      ],
    });
  }) as typeof fetch;
  const found = await exchangeMetaCode("code", "https://example.com/cb", fetchFn);
  assert.equal(found.length, 2);
  assert.equal(found[0].channel, "facebook_page");
  assert.equal(found[1].channel, "instagram");
  assert.equal(found[1].displayName, "@luxenails");
  assert.equal(found[1].token, "page-token");
  assert.ok(calls.length >= 3);
});

test("Google exchange discovers locations and keeps refresh token", async () => {
  const fetchFn = (async (url: string) => {
    const u = String(url);
    if (u.includes("oauth2.googleapis.com/token")) {
      return jsonResponse({ access_token: "g-access", refresh_token: "g-refresh" });
    }
    if (u.includes("/v1/accounts") && !u.includes("locations")) {
      return jsonResponse({ accounts: [{ name: "accounts/111" }] });
    }
    return jsonResponse({
      locations: [{ name: "locations/222", title: "Luxe Nails Austin" }],
    });
  }) as typeof fetch;
  const found = await exchangeGoogleCode("code", "https://example.com/cb", fetchFn);
  assert.equal(found.length, 1);
  assert.equal(found[0].externalId, "accounts/111/locations/222");
  assert.equal(found[0].token, "refresh:g-refresh");
});

test("Facebook publish posts message + booking link", async () => {
  let body = "";
  const fetchFn = (async (_url: string, init?: RequestInit) => {
    body = String(init?.body ?? "");
    return jsonResponse({ id: "page-1_post-9" });
  }) as typeof fetch;
  const result = await publishToProvider(
    {
      channel: "facebook_page",
      externalId: "page-1",
      token: "page-token",
      body: "Open chairs Tuesday",
      linkUrl: "https://example.com/book",
    },
    fetchFn,
  );
  assert.equal(result.externalPostId, "page-1_post-9");
  assert.match(body, /message=Open\+chairs\+Tuesday/);
  assert.match(body, /link=https/);
});

test("Instagram publish needs a photo, then container + publish", async () => {
  await assert.rejects(
    publishToProvider(
      { channel: "instagram", externalId: "ig-1", token: "t", body: "hi" },
      (async () => jsonResponse({})) as typeof fetch,
    ),
    (err: unknown) => err instanceof PublishError && err.code === "media_required",
  );
  const paths: string[] = [];
  const fetchFn = (async (url: string) => {
    paths.push(String(url));
    if (String(url).includes("status_code")) return jsonResponse({ status_code: "FINISHED" });
    return jsonResponse({ id: paths.length === 1 ? "container-1" : "ig-post-1" });
  }) as typeof fetch;
  const result = await publishToProvider(
    {
      channel: "instagram",
      externalId: "ig-1",
      token: "t",
      body: "fresh set",
      mediaUrl: "https://example.com/nails.jpg",
    },
    fetchFn,
  );
  assert.equal(result.externalPostId, "ig-post-1");
  assert.match(paths[0], /\/media$/);
  assert.match(paths[1], /status_code/);
  assert.match(paths[2], /\/media_publish$/);
});

test("Google publish refreshes token and creates a local post", async () => {
  const seen: string[] = [];
  const fetchFn = (async (url: string, init?: RequestInit) => {
    seen.push(String(url));
    if (String(url).includes("oauth2.googleapis.com/token")) {
      return jsonResponse({ access_token: "fresh-access" });
    }
    const payload = JSON.parse(String(init?.body ?? "{}")) as Record<string, unknown>;
    assert.equal(payload.topicType, "STANDARD");
    return jsonResponse({ name: "accounts/111/locations/222/localPosts/333" });
  }) as typeof fetch;
  const result = await publishToProvider(
    {
      channel: "google_business",
      externalId: "accounts/111/locations/222",
      token: "refresh:g-refresh",
      body: "Open chairs this week",
    },
    fetchFn,
  );
  assert.match(result.externalPostId, /localPosts\/333/);
  assert.equal(seen.length, 2);
});

test("provider errors never leak tokens", async () => {
  const fetchFn = (async () =>
    jsonResponse({ error: { message: "bad token page-token-secret" } }, 401)) as typeof fetch;
  await assert.rejects(
    publishToProvider(
      { channel: "facebook_page", externalId: "p", token: "page-token-secret", body: "x" },
      fetchFn,
    ),
    (err: unknown) =>
      err instanceof PublishError &&
      err.code === "auth_expired" &&
      !err.message.includes("page-token-secret"),
  );
});

const { isRetryableKind, isUncertainKind, MAX_PUBLISH_ATTEMPTS, retryDelayMs, signMediaUrl, verifyMediaSignature } =
  await import("../src/lib/publishing.ts");

test("retry policy: backoff grows, auth failures do not retry", () => {
  assert.ok(retryDelayMs(0) < retryDelayMs(1));
  assert.ok(retryDelayMs(1) < retryDelayMs(2));
  assert.equal(isRetryableKind("network"), false);
  assert.equal(isUncertainKind("network"), true);
  assert.equal(isUncertainKind("provider_error"), true);
  assert.equal(isRetryableKind("rate_limited"), true);
  assert.equal(isRetryableKind("auth_expired"), false);
  assert.equal(isRetryableKind("not_configured"), false);
  assert.ok(MAX_PUBLISH_ATTEMPTS >= 3);
});

test("media URL signature expires and rejects tampering", () => {
  const url = new URL(signMediaUrl("abc-123", "https://salon.example.com/"));
  assert.equal(url.pathname, "/api/publish/media/abc-123");
  const exp = url.searchParams.get("exp") ?? "";
  const sig = url.searchParams.get("sig") ?? "";
  assert.equal(verifyMediaSignature("abc-123", exp, sig), true);
  assert.equal(verifyMediaSignature("other-id", exp, sig), false);
  assert.equal(verifyMediaSignature("abc-123", "1", sig), false);
  assert.equal(verifyMediaSignature("abc-123", exp, `${sig}x`), false);
});

test("provider 429 is rate_limited, 500 retryable, 401 auth", async () => {
  const mk = (status: number) => async () => jsonResponse({}, status);
  await assert.rejects(
    publishToProvider({ channel: "facebook_page", externalId: "1", token: "t", body: "hi" }, mk(429) as never),
    (e: unknown) => (e as { code: string }).code === "rate_limited",
  );
  await assert.rejects(
    publishToProvider({ channel: "facebook_page", externalId: "1", token: "t", body: "hi" }, mk(500) as never),
    (e: unknown) => (e as { code: string }).code === "provider_error",
  );
  await assert.rejects(
    publishToProvider({ channel: "facebook_page", externalId: "1", token: "t", body: "hi" }, mk(401) as never),
    (e: unknown) => (e as { code: string }).code === "auth_expired",
  );
});

test("instagram waits for container FINISHED and surfaces ERROR", async () => {
  let calls = 0;
  const okFetch = async (url: string) => {
    calls++;
    if (String(url).includes("status_code")) return jsonResponse({ status_code: calls < 3 ? "IN_PROGRESS" : "FINISHED" });
    if (String(url).includes("media_publish")) return jsonResponse({ id: "post1" });
    return jsonResponse({ id: "container1" });
  };
  const res = await publishToProvider(
    { channel: "instagram", externalId: "9", token: "t", body: "hi", mediaUrl: "https://x.example/p.jpg" },
    okFetch as never,
  );
  assert.equal(res.externalPostId, "post1");
  const errFetch = async (url: string) =>
    String(url).includes("status_code") ? jsonResponse({ status_code: "ERROR" }) : jsonResponse({ id: "c1" });
  await assert.rejects(
    publishToProvider({ channel: "instagram", externalId: "9", token: "t", body: "hi", mediaUrl: "https://x.example/p.jpg" }, errFetch as never),
    /could not process/,
  );
});

const { signConfirmLink, verifyConfirmSignature } = await import("../src/lib/publishing.ts");

test("email confirm link: valid, tampered, expired, wrong action", () => {
  const url = new URL(signConfirmLink(42, "approve", "https://example.com"));
  const exp = url.searchParams.get("exp")!;
  const sig = url.searchParams.get("sig")!;
  assert.equal(verifyConfirmSignature(42, "approve", exp, sig), true);
  assert.equal(verifyConfirmSignature(42, "cancel", exp, sig), false);
  assert.equal(verifyConfirmSignature(43, "approve", exp, sig), false);
  assert.equal(verifyConfirmSignature(42, "approve", exp, sig + "x"), false);
  assert.equal(verifyConfirmSignature(42, "approve", String(Date.now() - 1000), sig), false);
});
