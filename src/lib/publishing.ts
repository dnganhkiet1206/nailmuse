import {
  createCipheriv,
  createDecipheriv,
  createHash,
  createHmac,
  randomBytes,
  timingSafeEqual,
} from "node:crypto";

/**
 * Direct publishing foundation: the owner grants access once (OAuth), AI
 * drafts, and nothing posts until the owner approves the job.
 *
 * Safety rules baked in here:
 * - Access tokens are encrypted at rest (AES-256-GCM, key from env) and
 *   never returned to the client or written to logs.
 * - OAuth is env-gated: without client id/secret + token key the feature
 *   reports "not configured" instead of erroring.
 * - Only the minimum scopes needed to publish are requested.
 */

export type PublishProvider = "meta" | "google";
export type PublishChannel = "facebook_page" | "instagram" | "google_business";

export type PublishJobStatus =
  | "pending_approval"
  | "approved"
  | "publishing"
  | "published"
  | "failed"
  | "uncertain"
  | "cancelled";

export interface ConnectedAccount {
  id: number;
  provider: PublishProvider;
  channel: PublishChannel;
  externalId: string;
  displayName: string;
  scopes: string;
  status: "connected" | "pending_selection" | "revoked" | "error";
  /** OAuth grant this channel came from; channels of one grant share fate. */
  grantId: string;
  createdAt: string;
  updatedAt: string;
  /** Pending-selection expiry (ISO); "" once connected. */
  selectionExpiresAt: string;
}

export type PublishPhase =
  | ""
  | "claimed"
  | "container_created"
  | "publish_requested"
  | "done";

export interface PublishJob {
  id: number;
  contentItemId: number | null;
  accountId: number;
  channel: PublishChannel;
  body: string;
  mediaUrl: string;
  scheduledAt: string;
  status: PublishJobStatus;
  externalPostId: string;
  error: string;
  createdAt: string;
  updatedAt: string;
  publishedAt: string;
  attempts: number;
  mediaId: string;
  providerCreationId: string;
  publishPhase: PublishPhase;
  leaseExpiresAt: string;
}

/** Retry policy: transient failures retry with backoff, then fail visibly. */
export const MAX_PUBLISH_ATTEMPTS = 5;
export function retryDelayMs(attempt: number): number {
  return [60_000, 5 * 60_000, 15 * 60_000, 60 * 60_000][Math.min(attempt, 3)] ?? 60 * 60_000;
}
export function isRetryableKind(kind: string): boolean {
  // Only an explicit provider rejection (429) is safe to retry blindly.
  // Network/timeout/5xx may mean the provider accepted the post and the
  // response was lost; those become "uncertain" and are never auto-retried.
  return kind === "rate_limited";
}
export function isUncertainKind(kind: string): boolean {
  return kind === "network" || kind === "provider_error";
}

/**
 * Failure taxonomy. Only "rejected" proves the provider did not post;
 * "retryable" is an explicit rate-limit rejection; everything else that
 * could have reached the provider is "uncertain" and never auto-retried.
 */
export type PublishOutcome = "rejected" | "retryable" | "uncertain";
export function outcomeForKind(kind: string): PublishOutcome {
  if (kind === "rate_limited" || kind === "container_pending") return "retryable";
  if (
    kind === "auth_expired" ||
    kind === "media_required" ||
    kind === "not_configured" ||
    kind === "no_accounts" ||
    kind === "container_error"
  )
    return "rejected";
  return "uncertain";
}

/** HMAC fingerprint of a provider token: groups channels by grant token
 * without storing/comparing ciphertext (IV makes ciphertexts differ). */
export function tokenFingerprint(token: string): string {
  return createHmac("sha256", stateSecret() || "polisha-token-fp")
    .update(token)
    .digest("hex");
}

/** Signed, expiring public media URL so Meta can fetch an uploaded photo. */
export function signMediaUrl(mediaId: string, baseUrl: string, ttlMs = 2 * 60 * 60 * 1000): string {
  const exp = Date.now() + ttlMs;
  const sig = createHmac("sha256", stateSecret()).update(`${mediaId}.${exp}`).digest("base64url");
  return `${baseUrl.replace(/\/$/, "")}/api/publish/media/${mediaId}?exp=${exp}&sig=${sig}`;
}
export function verifyMediaSignature(mediaId: string, exp: string, sig: string): boolean {
  if (!stateSecret() || !/^\d+$/.test(exp) || Number(exp) < Date.now()) return false;
  const expected = createHmac("sha256", stateSecret()).update(`${mediaId}.${exp}`).digest("base64url");
  const a = Buffer.from(sig); const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

/** A job may only be sent to a provider after explicit owner approval. */
export function canPublish(status: PublishJobStatus): boolean {
  return status === "approved";
}

export function isDue(job: Pick<PublishJob, "status" | "scheduledAt">, now = new Date()): boolean {
  if (!canPublish(job.status)) return false;
  if (!job.scheduledAt) return true;
  return new Date(job.scheduledAt).getTime() <= now.getTime();
}

// ---------------------------------------------------------------------------
// Token encryption at rest
// ---------------------------------------------------------------------------

function tokenKey(): Buffer | null {
  const raw = process.env.PUBLISHING_TOKEN_KEY?.trim();
  if (!raw) return null;
  // Accept a 32-byte key as base64 or hex; anything else is hashed so a
  // long random passphrase also works (documented in docs/PUBLISHING.md).
  if (/^[0-9a-fA-F]{64}$/.test(raw)) return Buffer.from(raw, "hex");
  const b64 = Buffer.from(raw, "base64");
  if (b64.length === 32 && raw.length >= 43) return b64;
  // Fail closed on weak passphrases: a short key makes offline
  // brute-force of leaked OAuth tokens practical.
  if (raw.length < 32) return null;
  return createHash("sha256").update(raw).digest();
}

export function isTokenEncryptionConfigured(): boolean {
  return tokenKey() !== null;
}

export function encryptToken(plain: string): string {
  const key = tokenKey();
  if (!key) throw new Error("publishing_not_configured");
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key, iv);
  const ct = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return ["v1", iv.toString("base64url"), tag.toString("base64url"), ct.toString("base64url")].join(".");
}

export function decryptToken(stored: string): string {
  const key = tokenKey();
  if (!key) throw new Error("publishing_not_configured");
  const [version, iv, tag, ct] = stored.split(".");
  if (version !== "v1" || !iv || !tag || !ct) throw new Error("token_invalid");
  const decipher = createDecipheriv("aes-256-gcm", key, Buffer.from(iv, "base64url"));
  decipher.setAuthTag(Buffer.from(tag, "base64url"));
  return Buffer.concat([
    decipher.update(Buffer.from(ct, "base64url")),
    decipher.final(),
  ]).toString("utf8");
}

// ---------------------------------------------------------------------------
// OAuth configuration (env-gated)
// ---------------------------------------------------------------------------

export interface ProviderConfig {
  clientId: string;
  clientSecret: string;
}

export function metaConfig(): ProviderConfig | null {
  const clientId = process.env.META_APP_ID?.trim();
  const clientSecret = process.env.META_APP_SECRET?.trim();
  if (!clientId || !clientSecret || !isTokenEncryptionConfigured()) return null;
  return { clientId, clientSecret };
}

export function googleConfig(): ProviderConfig | null {
  const clientId = process.env.GOOGLE_CLIENT_ID?.trim();
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim();
  if (!clientId || !clientSecret || !isTokenEncryptionConfigured()) return null;
  return { clientId, clientSecret };
}

export function providerConfig(provider: PublishProvider): ProviderConfig | null {
  return provider === "meta" ? metaConfig() : googleConfig();
}

export const META_SCOPES = [
  "pages_show_list",
  "pages_manage_posts",
  "pages_read_engagement",
  "instagram_basic",
  "instagram_content_publish",
] as const;

export const GOOGLE_SCOPES = [
  "https://www.googleapis.com/auth/business.manage",
] as const;

const META_GRAPH = "https://graph.facebook.com/v21.0";

// ---------------------------------------------------------------------------
// Signed OAuth state (CSRF protection, bound to the signed-in owner)
// ---------------------------------------------------------------------------

function stateSecret(): string {
  return (
    process.env.PUBLISHING_TOKEN_KEY ||
    process.env.META_APP_SECRET ||
    process.env.GOOGLE_CLIENT_SECRET ||
    ""
  );
}

export function signOAuthState(userId: number, provider: PublishProvider): string {
  const payload = Buffer.from(
    JSON.stringify({
      u: userId,
      p: provider,
      n: randomBytes(12).toString("base64url"),
      exp: Date.now() + 10 * 60 * 1000,
    }),
  ).toString("base64url");
  const sig = createHmac("sha256", stateSecret()).update(payload).digest("base64url");
  return `${payload}.${sig}`;
}

export function verifyOAuthState(
  state: string,
  userId: number,
  provider: PublishProvider,
): boolean {
  const [payload, sig] = state.split(".");
  if (!payload || !sig || !stateSecret()) return false;
  const expected = createHmac("sha256", stateSecret()).update(payload).digest("base64url");
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return false;
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as {
      u?: number;
      p?: string;
      exp?: number;
    };
    return data.u === userId && data.p === provider && (data.exp ?? 0) > Date.now();
  } catch {
    return false;
  }
}

export function buildMetaAuthUrl(state: string, redirectUri: string): string {
  const cfg = metaConfig();
  if (!cfg) throw new Error("publishing_not_configured");
  const url = new URL("https://www.facebook.com/v21.0/dialog/oauth");
  url.searchParams.set("client_id", cfg.clientId);
  url.searchParams.set("redirect_uri", redirectUri);
  url.searchParams.set("state", state);
  url.searchParams.set("scope", META_SCOPES.join(","));
  url.searchParams.set("response_type", "code");
  return url.toString();
}

export function buildGoogleAuthUrl(state: string, redirectUri: string): string {
  const cfg = googleConfig();
  if (!cfg) throw new Error("publishing_not_configured");
  const url = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  url.searchParams.set("client_id", cfg.clientId);
  url.searchParams.set("redirect_uri", redirectUri);
  url.searchParams.set("state", state);
  url.searchParams.set("scope", GOOGLE_SCOPES.join(" "));
  url.searchParams.set("response_type", "code");
  url.searchParams.set("access_type", "offline");
  url.searchParams.set("prompt", "consent");
  return url.toString();
}

// ---------------------------------------------------------------------------
// Provider adapters (fetch injectable for tests; tokens never logged)
// ---------------------------------------------------------------------------

export type FetchLike = typeof fetch;

export class PublishError extends Error {
  code: string;
  /** Which step failed: token|discover|container|poll|publish|revoke. */
  stage: string;
  outcome: PublishOutcome;
  constructor(code: string, message: string, stage = "publish") {
    super(message);
    this.code = code;
    this.stage = stage;
    // A failure before the publish request was sent (container creation,
    // polling, token refresh) cannot have posted anything: a 5xx/network
    // error there is a plain rejection, safe to retry. Only failures at
    // the publish step itself are uncertain.
    this.outcome =
      stage !== "publish" && outcomeForKind(code) === "uncertain"
        ? "rejected"
        : outcomeForKind(code);
    // Rate limiting is retryable at any stage (explicit rejection).
    if (code === "rate_limited" || code === "container_pending") this.outcome = "retryable";
  }
}

async function providerJson(
  fetchFn: FetchLike,
  url: string,
  init: RequestInit,
  stage = "publish",
): Promise<Record<string, unknown>> {
  let res: Response;
  try {
    res = await fetchFn(url, { ...init, signal: init.signal ?? AbortSignal.timeout(30_000) });
  } catch {
    throw new PublishError("network", "Could not reach the publishing provider.", stage);
  }
  const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
  if (!res.ok) {
    // Deliberately generic: provider payloads can echo request details.
    throw new PublishError(
      res.status === 401 || res.status === 403
        ? "auth_expired"
        : res.status === 429
          ? "rate_limited"
          : "provider_error",
      res.status === 401 || res.status === 403
        ? "The connection expired. Please reconnect the account."
        : res.status === 429
          ? "The provider is rate-limiting posts. We will retry shortly."
          : "The provider rejected the post. Please try again.",
      stage,
    );
  }
  return data;
}

export interface DiscoveredAccount {
  channel: PublishChannel;
  externalId: string;
  displayName: string;
  /** Page/location-scoped token to store (encrypted by caller). */
  token: string;
  scopes: string;
}

export async function exchangeMetaCode(
  code: string,
  redirectUri: string,
  fetchFn: FetchLike = fetch,
): Promise<DiscoveredAccount[]> {
  const cfg = metaConfig();
  if (!cfg) throw new PublishError("not_configured", "Meta publishing is not configured.");
  const tokenUrl = new URL(`${META_GRAPH}/oauth/access_token`);
  tokenUrl.searchParams.set("client_id", cfg.clientId);
  tokenUrl.searchParams.set("client_secret", cfg.clientSecret);
  tokenUrl.searchParams.set("redirect_uri", redirectUri);
  tokenUrl.searchParams.set("code", code);
  const short = await providerJson(fetchFn, tokenUrl.toString(), { method: "GET" }, "token");
  const shortToken = String(short.access_token ?? "");
  if (!shortToken) throw new PublishError("auth_expired", "Meta did not return a token.");

  // Exchange for a long-lived user token, then read Pages + linked IG.
  const longUrl = new URL(`${META_GRAPH}/oauth/access_token`);
  longUrl.searchParams.set("grant_type", "fb_exchange_token");
  longUrl.searchParams.set("client_id", cfg.clientId);
  longUrl.searchParams.set("client_secret", cfg.clientSecret);
  longUrl.searchParams.set("fb_exchange_token", shortToken);
  const long = await providerJson(fetchFn, longUrl.toString(), { method: "GET" }, "token");
  const userToken = String(long.access_token ?? shortToken);

  const pages = await providerJson(
    fetchFn,
    `${META_GRAPH}/me/accounts?fields=id,name,access_token,instagram_business_account{id,username}&limit=50`,
    { headers: { Authorization: `Bearer ${userToken}` } },
    "discover",
  );
  const rows = Array.isArray(pages.data) ? pages.data : [];
  const found: DiscoveredAccount[] = [];
  for (const row of rows as Record<string, unknown>[]) {
    const pageId = String(row.id ?? "");
    const pageToken = String(row.access_token ?? "");
    if (!pageId || !pageToken) continue;
    found.push({
      channel: "facebook_page",
      externalId: pageId,
      displayName: String(row.name ?? "Facebook Page"),
      token: pageToken,
      scopes: META_SCOPES.join(","),
    });
    const ig = row.instagram_business_account as Record<string, unknown> | undefined;
    if (ig?.id) {
      found.push({
        channel: "instagram",
        externalId: String(ig.id),
        displayName: ig.username ? `@${String(ig.username)}` : "Instagram",
        // IG publishing uses the Page token of the linked Page.
        token: pageToken,
        scopes: META_SCOPES.join(","),
      });
    }
  }
  if (!found.length) {
    throw new PublishError(
      "no_accounts",
      "No Facebook Page found. Connect a Page you manage, then try again.",
    );
  }
  return found;
}

export async function exchangeGoogleCode(
  code: string,
  redirectUri: string,
  fetchFn: FetchLike = fetch,
): Promise<DiscoveredAccount[]> {
  const cfg = googleConfig();
  if (!cfg) throw new PublishError("not_configured", "Google publishing is not configured.");
  const token = await providerJson(fetchFn, "https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: cfg.clientId,
      client_secret: cfg.clientSecret,
      redirect_uri: redirectUri,
      grant_type: "authorization_code",
    }).toString(),
  });
  const accessToken = String(token.access_token ?? "");
  const refreshToken = String(token.refresh_token ?? "");
  if (!accessToken) throw new PublishError("auth_expired", "Google did not return a token.");
  // Store refresh token when present so posts keep working after expiry.
  const stored = refreshToken ? `refresh:${refreshToken}` : accessToken;

  const accounts = await providerJson(
    fetchFn,
    "https://mybusinessaccountmanagement.googleapis.com/v1/accounts",
    { headers: { Authorization: `Bearer ${accessToken}` } },
    "discover",
  );
  const accountRows = Array.isArray(accounts.accounts) ? accounts.accounts : [];
  const found: DiscoveredAccount[] = [];
  for (const account of accountRows as Record<string, unknown>[]) {
    const accountName = String(account.name ?? ""); // accounts/{id}
    if (!accountName) continue;
    const locations = await providerJson(
      fetchFn,
      `https://mybusinessbusinessinformation.googleapis.com/v1/${accountName}/locations?readMask=name,title&pageSize=50`,
      { headers: { Authorization: `Bearer ${accessToken}` } },
    );
    const locRows = Array.isArray(locations.locations) ? locations.locations : [];
    for (const loc of locRows as Record<string, unknown>[]) {
      const locName = String(loc.name ?? ""); // locations/{id}
      if (!locName) continue;
      found.push({
        channel: "google_business",
        // localPosts parent is accounts/{a}/locations/{l}
        externalId: `${accountName}/${locName}`,
        displayName: String(loc.title ?? "Google Business Profile"),
        token: stored,
        scopes: GOOGLE_SCOPES.join(" "),
      });
    }
  }
  if (!found.length) {
    throw new PublishError(
      "no_accounts",
      "No Google Business Profile location found for this account.",
    );
  }
  return found;
}

async function googleAccessToken(stored: string, fetchFn: FetchLike): Promise<string> {
  if (!stored.startsWith("refresh:")) return stored;
  const cfg = googleConfig();
  if (!cfg) throw new PublishError("not_configured", "Google publishing is not configured.");
  const data = await providerJson(fetchFn, "https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      refresh_token: stored.slice("refresh:".length),
      client_id: cfg.clientId,
      client_secret: cfg.clientSecret,
      grant_type: "refresh_token",
    }).toString(),
  }, "token");
  const access = String(data.access_token ?? "");
  if (!access) throw new PublishError("auth_expired", "The connection expired. Please reconnect.");
  return access;
}

export interface PublishInput {
  channel: PublishChannel;
  externalId: string;
  token: string;
  body: string;
  mediaUrl?: string;
  linkUrl?: string;
  /** Persisted IG container from a previous attempt (resume, never dup). */
  resumeCreationId?: string;
  resumePhase?: PublishPhase;
  /** Called as soon as a container exists / publish is about to be sent,
   * so the runner can persist phase under its lease BEFORE the next call. */
  onPhase?: (phase: PublishPhase, creationId: string) => void;
  /** Lease heartbeat while polling a container. */
  onHeartbeat?: () => void;
  pollDelayMs?: number;
}

async function igContainerStatus(
  input: PublishInput,
  creationId: string,
  fetchFn: FetchLike,
): Promise<string> {
  const status = await providerJson(
    fetchFn,
    `${META_GRAPH}/${encodeURIComponent(creationId)}?fields=status_code`,
    { headers: { Authorization: `Bearer ${input.token}` } },
    "poll",
  );
  // No status_code is NOT "finished": unknown state must never publish.
  return typeof status.status_code === "string" ? status.status_code : "";
}

export async function publishToProvider(
  input: PublishInput,
  fetchFn: FetchLike = fetch,
): Promise<{ externalPostId: string }> {
  if (input.channel === "facebook_page") {
    // With a photo, post to /photos so the image is never silently dropped.
    const form = input.mediaUrl
      ? new URLSearchParams({ url: input.mediaUrl, caption: input.body })
      : new URLSearchParams({ message: input.body });
    if (!input.mediaUrl && input.linkUrl) form.set("link", input.linkUrl);
    input.onPhase?.("publish_requested", "");
    const data = await providerJson(
      fetchFn,
      `${META_GRAPH}/${encodeURIComponent(input.externalId)}/${input.mediaUrl ? "photos" : "feed"}`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${input.token}`,
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: form.toString(),
      },
    );
    return { externalPostId: String(data.id ?? "") };
  }

  if (input.channel === "instagram") {
    let creationId = input.resumeCreationId ?? "";
    if (creationId && input.resumePhase === "publish_requested") {
      // A previous media_publish may already have landed. Reconcile only:
      // PUBLISHED proves it is live; anything else stays uncertain and
      // media_publish is NEVER called blindly again for this container.
      const code = await igContainerStatus(input, creationId, fetchFn).catch(() => "");
      if (code === "PUBLISHED") return { externalPostId: creationId };
      throw new PublishError(
        "provider_error",
        "The provider may have posted this, but the response was lost. Check the channel before retrying to avoid a duplicate.",
        "publish",
      );
    }
    if (!creationId) {
      if (!input.mediaUrl) {
        throw new PublishError(
          "media_required",
          "Instagram needs a photo. Add a public image URL, or post to Facebook/Google instead.",
          "container",
        );
      }
      const container = await providerJson(
        fetchFn,
        `${META_GRAPH}/${encodeURIComponent(input.externalId)}/media`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${input.token}`,
            "Content-Type": "application/x-www-form-urlencoded",
          },
          body: new URLSearchParams({
            image_url: input.mediaUrl,
            caption: input.body,
          }).toString(),
        },
        "container",
      );
      creationId = String(container.id ?? "");
      if (!creationId)
        throw new PublishError("provider_error", "Instagram did not accept the photo.", "container");
      // Persist BEFORE polling/publishing: a crash after this point resumes
      // this container instead of creating (and posting) a second one.
      input.onPhase?.("container_created", creationId);
    }
    // Meta processes the photo asynchronously; publish only when FINISHED.
    // Resuming a container_created job re-enters here with the same id.
    for (let i = 0; i < 10; i++) {
      input.onHeartbeat?.();
      const code = await igContainerStatus(input, creationId, fetchFn);
      if (code === "FINISHED") break;
      if (code === "PUBLISHED") return { externalPostId: creationId };
      if (code === "ERROR" || code === "EXPIRED") {
        throw new PublishError(
          "container_error",
          "Instagram could not process that photo. Try another photo.",
          "poll",
        );
      }
      if (i === 9)
        throw new PublishError(
          "container_pending",
          "Instagram is still processing the photo. We will retry.",
          "poll",
        );
      await new Promise((r) => setTimeout(r, input.pollDelayMs ?? 3000));
    }
    // Persist publish_requested BEFORE sending: if the response is lost,
    // the next attempt reconciles via status_code instead of re-posting.
    input.onPhase?.("publish_requested", creationId);
    const published = await providerJson(
      fetchFn,
      `${META_GRAPH}/${encodeURIComponent(input.externalId)}/media_publish`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${input.token}`,
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({ creation_id: creationId }).toString(),
      },
    );
    return { externalPostId: String(published.id ?? "") };
  }

  // Google Business Profile local post.
  const access = await googleAccessToken(input.token, fetchFn);
  const payload: Record<string, unknown> = {
    languageCode: "en",
    summary: input.body,
    topicType: "STANDARD",
  };
  if (input.mediaUrl) {
    payload.media = [{ mediaFormat: "PHOTO", sourceUrl: input.mediaUrl }];
  }
  if (input.linkUrl) {
    payload.callToAction = { actionType: "BOOK", url: input.linkUrl };
  }
  input.onPhase?.("publish_requested", "");
  const data = await providerJson(
    fetchFn,
    `https://mybusiness.googleapis.com/v4/${input.externalId}/localPosts`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${access}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    },
  );
  return { externalPostId: String(data.name ?? "") };
}

/** Provider-side revoke. True only when the provider confirmed (res.ok);
 * callers must not claim revocation on a failed/unreachable revoke. */
export async function revokeProviderToken(
  provider: PublishProvider,
  token: string,
  fetchFn: FetchLike = fetch,
): Promise<boolean> {
  try {
    if (provider === "meta") {
      const res = await fetchFn(`${META_GRAPH}/me/permissions`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
        signal: AbortSignal.timeout(15_000),
      });
      return res.ok;
    }
    const raw = token.startsWith("refresh:") ? token.slice(8) : token;
    const res = await fetchFn("https://oauth2.googleapis.com/revoke", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ token: raw }).toString(),
      signal: AbortSignal.timeout(15_000),
    });
    return res.ok;
  } catch {
    return false;
  }
}

/** Signed one-tap email confirmation links (approve/cancel), expiring. */
export function signConfirmLink(jobId: number, action: "approve" | "cancel", baseUrl: string, ttlMs = 96 * 60 * 60 * 1000): string {
  const exp = Date.now() + ttlMs;
  const sig = createHmac("sha256", stateSecret()).update(`confirm.${jobId}.${action}.${exp}`).digest("base64url");
  return `${baseUrl.replace(/\/$/, "")}/api/publish/confirm?job=${jobId}&action=${action}&exp=${exp}&sig=${sig}`;
}
export function verifyConfirmSignature(jobId: number, action: string, exp: string, sig: string): boolean {
  if (!stateSecret() || !/^\d+$/.test(exp) || Number(exp) < Date.now()) return false;
  if (action !== "approve" && action !== "cancel") return false;
  const expected = createHmac("sha256", stateSecret()).update(`confirm.${jobId}.${action}.${exp}`).digest("base64url");
  const a = Buffer.from(sig); const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

export type DashboardPublishState =
  | "none"
  | "inflight"
  | "uncertain"
  | "published"
  | "failed";

/**
 * What the dashboard ready list may offer for one post, from its publish
 * jobs (any order). Uncertain blocks re-posting until the owner reconciles
 * in the queue — never a blind retry that could double-post. A job already
 * waiting/approved/posting blocks a duplicate. Only a clean slate or a
 * proven failure/cancel may start a new publish from the dashboard.
 */
export function dashboardPublishState(
  statuses: readonly string[],
): { state: DashboardPublishState; canPublishInPlace: boolean } {
  if (statuses.includes("uncertain")) {
    return { state: "uncertain", canPublishInPlace: false };
  }
  if (
    statuses.includes("pending_approval") ||
    statuses.includes("approved") ||
    statuses.includes("publishing")
  ) {
    return { state: "inflight", canPublishInPlace: false };
  }
  if (statuses.includes("published")) {
    return { state: "published", canPublishInPlace: false };
  }
  if (statuses.includes("failed")) {
    return { state: "failed", canPublishInPlace: true };
  }
  return { state: "none", canPublishInPlace: true };
}
