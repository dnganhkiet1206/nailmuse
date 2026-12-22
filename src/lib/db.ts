import { createHash, randomBytes } from "node:crypto";
import { clampDiscountPercent, discountCodeFor, slugifySalon } from "./consent.ts";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { monthlyLimit, referralBonusFor } from "./plans.ts";
import { isSessionIdle, shouldTouchSession } from "./session.ts";
import { trialEmailHash } from "./trial.ts";
import type {
  ContentFeedback,
  ContentItem,
  ContentKind,
  ContentStatus,
  NewContent,
  Profile,
  User,
} from "./types";

const DB_PATH =
  process.env.NM_DB_PATH || path.join(process.cwd(), "data", "polisha.db");

const globalForDb = globalThis as unknown as { __polishaDb?: DatabaseSync };

function openDb(): DatabaseSync {
  mkdirSync(path.dirname(DB_PATH), { recursive: true });
  const db = new DatabaseSync(DB_PATH);
  db.exec("PRAGMA journal_mode = WAL;");
  db.exec("PRAGMA foreign_keys = ON;");
  db.exec("PRAGMA busy_timeout = 5000;");
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT NOT NULL UNIQUE COLLATE NOCASE,
      password_hash TEXT NOT NULL,
      plan TEXT NOT NULL DEFAULT 'free',
      is_guest INTEGER NOT NULL DEFAULT 0,
      stripe_customer_id TEXT NOT NULL DEFAULT '',
      stripe_subscription_id TEXT NOT NULL DEFAULT '',
      email_verified_at TEXT NOT NULL DEFAULT '',
      trial_used_at TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      expires_at TEXT NOT NULL,
      last_seen_at TEXT NOT NULL DEFAULT ''
    );
    CREATE TABLE IF NOT EXISTS profiles (
      user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
      salon_name TEXT NOT NULL DEFAULT '',
      city TEXT NOT NULL DEFAULT '',
      services TEXT NOT NULL DEFAULT '',
      specialties TEXT NOT NULL DEFAULT '',
      tone TEXT NOT NULL DEFAULT 'friendly',
      booking_link TEXT NOT NULL DEFAULT '',
      review_link TEXT NOT NULL DEFAULT '',
      audience TEXT NOT NULL DEFAULT '',
      offer TEXT NOT NULL DEFAULT '',
      updated_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS clients (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      name TEXT NOT NULL,
      phone TEXT NOT NULL DEFAULT '',
      service TEXT NOT NULL DEFAULT '',
      last_visit TEXT NOT NULL,
      cycle_days INTEGER NOT NULL DEFAULT 21,
      last_contacted_at TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS content_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      kind TEXT NOT NULL,
      title TEXT NOT NULL DEFAULT '',
      platform TEXT NOT NULL DEFAULT '',
      format TEXT NOT NULL DEFAULT '',
      day_label TEXT NOT NULL DEFAULT '',
      hook TEXT NOT NULL DEFAULT '',
      body TEXT NOT NULL DEFAULT '',
      hashtags TEXT NOT NULL DEFAULT '[]',
      visual_idea TEXT NOT NULL DEFAULT '',
      cta TEXT NOT NULL DEFAULT '',
      best_time TEXT NOT NULL DEFAULT '',
      tips TEXT NOT NULL DEFAULT '[]',
      status TEXT NOT NULL DEFAULT 'new',
      feedback TEXT NOT NULL DEFAULT '',
      goal TEXT NOT NULL DEFAULT '',
      channel TEXT NOT NULL DEFAULT '',
      source TEXT NOT NULL DEFAULT 'template',
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS usage (
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      month TEXT NOT NULL,
      count INTEGER NOT NULL DEFAULT 0,
      PRIMARY KEY (user_id, month)
    );
    CREATE INDEX IF NOT EXISTS idx_content_user ON content_items(user_id, id DESC);
    CREATE TABLE IF NOT EXISTS stripe_events (
      event_id TEXT PRIMARY KEY,
      processed_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS email_verifications (
      token TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      expires_at TEXT NOT NULL,
      used_at TEXT NOT NULL DEFAULT ''
    );
    CREATE TABLE IF NOT EXISTS waitlist (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT NOT NULL UNIQUE,
      salon_name TEXT NOT NULL DEFAULT '',
      city TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS connected_accounts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      provider TEXT NOT NULL,
      channel TEXT NOT NULL,
      external_id TEXT NOT NULL,
      display_name TEXT NOT NULL DEFAULT '',
      token_encrypted TEXT NOT NULL,
      scopes TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'connected',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      UNIQUE(user_id, channel, external_id)
    );
    CREATE TABLE IF NOT EXISTS publish_jobs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      content_item_id INTEGER REFERENCES content_items(id) ON DELETE SET NULL,
      account_id INTEGER NOT NULL REFERENCES connected_accounts(id) ON DELETE CASCADE,
      channel TEXT NOT NULL,
      body TEXT NOT NULL,
      media_url TEXT NOT NULL DEFAULT '',
      scheduled_at TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'pending_approval',
      external_post_id TEXT NOT NULL DEFAULT '',
      error TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      published_at TEXT NOT NULL DEFAULT '',
      attempts INTEGER NOT NULL DEFAULT 0,
      media_id TEXT NOT NULL DEFAULT ''
    );
    CREATE TABLE IF NOT EXISTS publish_media (
      id TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      mime TEXT NOT NULL,
      size INTEGER NOT NULL,
      data BLOB NOT NULL,
      created_at TEXT NOT NULL,
      expires_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_publish_jobs_user ON publish_jobs(user_id, id DESC);
    CREATE INDEX IF NOT EXISTS idx_publish_jobs_due ON publish_jobs(status, scheduled_at);
    CREATE TABLE IF NOT EXISTS automation_rules (
      user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
      enabled INTEGER NOT NULL DEFAULT 0,
      auto_approve INTEGER NOT NULL DEFAULT 0,
      hour INTEGER NOT NULL DEFAULT 10,
      confirm_lead_hours INTEGER NOT NULL DEFAULT 2,
      updated_at TEXT NOT NULL DEFAULT ''
    );
    CREATE TABLE IF NOT EXISTS password_resets (
      token TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      expires_at TEXT NOT NULL,
      used_at TEXT NOT NULL DEFAULT ''
    );
    CREATE TABLE IF NOT EXISTS email_changes (
      token_hash TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      new_email TEXT NOT NULL,
      locale TEXT NOT NULL DEFAULT 'en',
      expires_at TEXT NOT NULL,
      used_at TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS trial_history (
      email_hash TEXT PRIMARY KEY,
      first_used_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS app_secrets (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS outcome_events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      kind TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_outcomes_user ON outcome_events(user_id, created_at);
    CREATE TABLE IF NOT EXISTS funnel_events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      event TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_funnel_event ON funnel_events(event, user_id);
  `);

  const jobColumns = db.prepare("PRAGMA table_info(publish_jobs)").all() as Row[];
  if (!jobColumns.some((col) => col.name === "attempts")) {
    db.exec("ALTER TABLE publish_jobs ADD COLUMN attempts INTEGER NOT NULL DEFAULT 0;");
  }
  if (!jobColumns.some((col) => col.name === "media_id")) {
    db.exec("ALTER TABLE publish_jobs ADD COLUMN media_id TEXT NOT NULL DEFAULT '';");
  }
  if (!jobColumns.some((col) => col.name === "confirm_sent_at")) {
    db.exec("ALTER TABLE publish_jobs ADD COLUMN confirm_sent_at TEXT NOT NULL DEFAULT '';");
  }

  const ruleColumns = db.prepare("PRAGMA table_info(automation_rules)").all() as Row[];
  if (ruleColumns.length && !ruleColumns.some((col) => col.name === "confirm_lead_hours")) {
    db.exec("ALTER TABLE automation_rules ADD COLUMN confirm_lead_hours INTEGER NOT NULL DEFAULT 2;");
  }
  if (ruleColumns.length && !ruleColumns.some((col) => col.name === "time_zone")) {
    db.exec("ALTER TABLE automation_rules ADD COLUMN time_zone TEXT NOT NULL DEFAULT '';");
  }
  if (ruleColumns.length && !ruleColumns.some((col) => col.name === "consent_at")) {
    db.exec("ALTER TABLE automation_rules ADD COLUMN consent_at TEXT NOT NULL DEFAULT '';");
  }
  // Default channels for automation (JSON account ids; [] = all connected)
  // plus the last auto-generated week, so the cron never generates a week
  // twice and Settings can show what happened (queued / quota / IG photos).
  const ruleExtraColumns: [string, string][] = [
    ["default_account_ids", "TEXT NOT NULL DEFAULT '[]'"],
    ["last_weekly_key", "TEXT NOT NULL DEFAULT ''"],
    ["last_weekly_status", "TEXT NOT NULL DEFAULT ''"],
    ["last_weekly_at", "TEXT NOT NULL DEFAULT ''"],
    ["last_weekly_queued", "INTEGER NOT NULL DEFAULT 0"],
    ["last_weekly_ig_skipped", "INTEGER NOT NULL DEFAULT 0"],
  ];
  for (const [name, decl] of ruleExtraColumns) {
    if (ruleColumns.length && !ruleColumns.some((col) => col.name === name)) {
      db.exec(`ALTER TABLE automation_rules ADD COLUMN ${name} ${decl};`);
    }
  }
  // Lightweight in-place migration for databases created by earlier builds.
  const userColumns = db.prepare("PRAGMA table_info(users)").all() as Row[];
  if (!userColumns.some((col) => col.name === "is_guest")) {
    db.exec("ALTER TABLE users ADD COLUMN is_guest INTEGER NOT NULL DEFAULT 0;");
  }
  if (!userColumns.some((col) => col.name === "stripe_customer_id")) {
    db.exec(
      "ALTER TABLE users ADD COLUMN stripe_customer_id TEXT NOT NULL DEFAULT '';",
    );
  }
  if (!userColumns.some((col) => col.name === "billing_event_at")) {
    db.exec(
      "ALTER TABLE users ADD COLUMN billing_event_at INTEGER NOT NULL DEFAULT 0;",
    );
  }
  if (!userColumns.some((col) => col.name === "stripe_subscription_id")) {
    db.exec(
      "ALTER TABLE users ADD COLUMN stripe_subscription_id TEXT NOT NULL DEFAULT '';",
    );
  }
  if (!userColumns.some((col) => col.name === "referred_by")) {
    db.exec(
      "ALTER TABLE users ADD COLUMN referred_by INTEGER NOT NULL DEFAULT 0;",
    );
  }
  if (!userColumns.some((col) => col.name === "email_verified_at")) {
    db.exec(
      "ALTER TABLE users ADD COLUMN email_verified_at TEXT NOT NULL DEFAULT '';",
    );
    // Accounts that predate verification stay verified; only new signups
    // (when email sending is configured) need to confirm.
    db.exec(
      "UPDATE users SET email_verified_at = created_at WHERE email_verified_at = '';",
    );
  }
  if (!userColumns.some((col) => col.name === "trial_used_at")) {
    db.exec(
      "ALTER TABLE users ADD COLUMN trial_used_at TEXT NOT NULL DEFAULT '';",
    );
    // Backfill: every paid subscription before this column existed started
    // with the trial attached at checkout, so anyone currently on a paid
    // plan (or holding a subscription id) has already used theirs. Users
    // who trialled and fully cancelled before this migration cannot be
    // told apart from never-subscribed users and keep eligibility once.
    const trialled = db
      .prepare(
        `SELECT email, created_at FROM users
         WHERE is_guest = 0 AND (plan IN ('starter', 'pro')
           OR stripe_subscription_id != '')`,
      )
      .all() as Row[];
    db.exec(
      `UPDATE users SET trial_used_at = created_at
       WHERE is_guest = 0 AND (plan IN ('starter', 'pro')
         OR stripe_subscription_id != '');`,
    );
    const insertHistory = db.prepare(
      "INSERT OR IGNORE INTO trial_history (email_hash, first_used_at) VALUES (?, ?)",
    );
    for (const row of trialled) {
      insertHistory.run(trialEmailHash(String(row.email)), String(row.created_at));
    }
  }
  const sessionColumns = db.prepare("PRAGMA table_info(sessions)").all() as Row[];
  if (!sessionColumns.some((col) => col.name === "last_seen_at")) {
    db.exec(
      "ALTER TABLE sessions ADD COLUMN last_seen_at TEXT NOT NULL DEFAULT '';",
    );
  }
  const profileColumns = db.prepare("PRAGMA table_info(profiles)").all() as Row[];
  if (!profileColumns.some((col) => col.name === "review_link")) {
    db.exec(
      "ALTER TABLE profiles ADD COLUMN review_link TEXT NOT NULL DEFAULT '';",
    );
  }
  if (!profileColumns.some((col) => col.name === "avg_ticket_cents")) {
    db.exec(
      "ALTER TABLE profiles ADD COLUMN avg_ticket_cents INTEGER NOT NULL DEFAULT 0;",
    );
  }
  // Client-consent join offer: public per-salon page + consent record.
  const joinProfileColumns: [string, string][] = [
    ["join_slug", "TEXT NOT NULL DEFAULT ''"],
    ["join_discount_percent", "INTEGER NOT NULL DEFAULT 15"],
    ["join_enabled", "INTEGER NOT NULL DEFAULT 0"],
  ];
  for (const [name, decl] of joinProfileColumns) {
    if (!profileColumns.some((col) => col.name === name)) {
      db.exec(`ALTER TABLE profiles ADD COLUMN ${name} ${decl};`);
    }
  }
  const clientColumns = db.prepare("PRAGMA table_info(clients)").all() as Row[];
  const consentClientColumns: [string, string][] = [
    ["email", "TEXT NOT NULL DEFAULT ''"],
    ["consent_status", "TEXT NOT NULL DEFAULT 'unknown'"],
    ["consent_source", "TEXT NOT NULL DEFAULT ''"],
    ["consent_at", "TEXT NOT NULL DEFAULT ''"],
    ["consent_confirmed_at", "TEXT NOT NULL DEFAULT ''"],
    ["discount_code", "TEXT NOT NULL DEFAULT ''"],
    ["confirm_token_hash", "TEXT NOT NULL DEFAULT ''"],
    ["confirm_expires_at", "TEXT NOT NULL DEFAULT ''"],
    ["unsubscribe_token", "TEXT NOT NULL DEFAULT ''"],
    ["consent_sms", "TEXT NOT NULL DEFAULT 'unknown'"],
    ["consent_email", "TEXT NOT NULL DEFAULT 'unknown'"],
  ];
  for (const [name, decl] of consentClientColumns) {
    if (!clientColumns.some((col) => col.name === name)) {
      db.exec(`ALTER TABLE clients ADD COLUMN ${name} ${decl};`);
    }
  }
  db.exec(`
    CREATE UNIQUE INDEX IF NOT EXISTS idx_profiles_join_slug
      ON profiles(join_slug) WHERE join_slug != '';
    CREATE INDEX IF NOT EXISTS idx_clients_consent ON clients(user_id, consent_status);
  `);
  const contentColumns = db
    .prepare("PRAGMA table_info(content_items)")
    .all() as Row[];
  if (!contentColumns.some((col) => col.name === "feedback")) {
    db.exec(
      "ALTER TABLE content_items ADD COLUMN feedback TEXT NOT NULL DEFAULT '';",
    );
  }
  db.exec(`
    CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);
    CREATE INDEX IF NOT EXISTS idx_resets_user ON password_resets(user_id);
    CREATE INDEX IF NOT EXISTS idx_email_changes_user ON email_changes(user_id);
    CREATE UNIQUE INDEX IF NOT EXISTS idx_users_stripe_customer
      ON users(stripe_customer_id) WHERE stripe_customer_id != '';
    CREATE UNIQUE INDEX IF NOT EXISTS idx_users_stripe_subscription
      ON users(stripe_subscription_id) WHERE stripe_subscription_id != '';
  `);
  // Opportunistic cleanup of expired auth artifacts.
  const nowIso = new Date().toISOString();
  db.prepare("DELETE FROM sessions WHERE expires_at <= ?").run(nowIso);
  db.prepare(
    "DELETE FROM password_resets WHERE expires_at <= ? OR used_at != ''",
  ).run(nowIso);
  db.prepare(
    "DELETE FROM email_changes WHERE expires_at <= ? OR used_at != ''",
  ).run(nowIso);
  return db;
}

export function getDb(): DatabaseSync {
  if (!globalForDb.__polishaDb) {
    globalForDb.__polishaDb = openDb();
  }
  return globalForDb.__polishaDb;
}

type Row = Record<string, unknown>;

export type FunnelEvent =
  | "signup"
  | "activated"
  | "content_created"
  | "channel_connected"
  | "publish_approved"
  | "upgraded";

/** Internal funnel analytics: event name + user id only, never leaves the server. */
export function recordFunnelEvent(userId: number, event: FunnelEvent): void {
  try {
    getDb()
      .prepare("INSERT INTO funnel_events (user_id, event, created_at) VALUES (?, ?, ?)")
      .run(userId, event, new Date().toISOString());
  } catch {
    // Analytics must never break the user flow.
  }
}

function mapUser(row: Row): User {
  return {
    id: Number(row.id),
    email: String(row.email),
    plan: String(row.plan),
    isGuest: Boolean(row.is_guest),
    emailVerified: Boolean(row.email_verified_at),
    createdAt: String(row.created_at),
  };
}

function parseStringArray(value: unknown): string[] {
  if (typeof value !== "string") return [];
  try {
    const parsed: unknown = JSON.parse(value);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((v): v is string => typeof v === "string");
  } catch {
    return [];
  }
}

// ---------- Users ----------

export function createUser(
  email: string,
  passwordHash: string,
  plan = "free",
  isGuest = false,
  referredBy = 0,
): User {
  const db = getDb();
  const now = new Date().toISOString();
  const info = db
    .prepare(
      "INSERT INTO users (email, password_hash, plan, is_guest, email_verified_at, created_at, referred_by) VALUES (?, ?, ?, ?, ?, ?, ?)",
    )
    .run(email, passwordHash, plan, isGuest ? 1 : 0, isGuest ? now : "", now, referredBy);
  const id = Number(info.lastInsertRowid);
  ensureProfile(id);
  if (!isGuest) recordFunnelEvent(id, "signup");
  return { id, email, plan, isGuest, emailVerified: isGuest, createdAt: now };
}

export function getUserWithHash(
  email: string,
): { user: User; passwordHash: string } | null {
  const db = getDb();
  const row = db
    .prepare("SELECT * FROM users WHERE email = ?")
    .get(email) as Row | undefined;
  if (!row) return null;
  return { user: mapUser(row), passwordHash: String(row.password_hash) };
}

export function getUserById(id: number): User | null {
  const row = getDb()
    .prepare("SELECT * FROM users WHERE id = ?")
    .get(id) as Row | undefined;
  return row ? mapUser(row) : null;
}

/** Demo -> real account in place: keeps profile, content and clients. */
export function convertGuestUser(userId: number, email: string, passwordHash: string, referredBy = 0): User {
  getDb().prepare("UPDATE users SET email=?, password_hash=?, plan='free', is_guest=0, email_verified_at='', referred_by=? WHERE id=? AND is_guest=1")
    .run(email, passwordHash, referredBy, userId);
  // Demo limit (20) is higher than Free (7): never convert into a locked
  // account. Reset this month's usage so the new owner starts fresh.
  const month = new Date().toISOString().slice(0, 7);
  getDb().prepare("DELETE FROM usage WHERE user_id = ? AND month = ?").run(userId, month);
  recordFunnelEvent(userId, "signup");
  return getUserById(userId)!;
}
export function updateUserPlan(userId: number, plan: string): void {
  getDb().prepare("UPDATE users SET plan = ? WHERE id = ?").run(plan, userId);
}

export function deleteUser(userId: number): void {
  getDb().prepare("DELETE FROM users WHERE id = ?").run(userId);
}

export function updatePassword(userId: number, passwordHash: string): void {
  getDb()
    .prepare("UPDATE users SET password_hash = ? WHERE id = ?")
    .run(passwordHash, userId);
}

/** Removes guest (demo) workspaces older than the cutoff date. */
export function deleteOldGuests(cutoffIso: string): number {
  const info = getDb()
    .prepare("DELETE FROM users WHERE is_guest = 1 AND created_at < ?")
    .run(cutoffIso);
  return Number(info.changes);
}

// ---------- Sessions ----------

export function saveSession(
  tokenHash: string,
  userId: number,
  expiresAt: string,
): void {
  getDb()
    .prepare(
      "INSERT INTO sessions (token, user_id, expires_at, last_seen_at) VALUES (?, ?, ?, ?)",
    )
    .run(tokenHash, userId, expiresAt, new Date().toISOString());
}

export function getUserBySession(tokenHash: string): User | null {
  const db = getDb();
  const now = new Date();
  const row = db
    .prepare(
      `SELECT u.*, s.last_seen_at AS session_last_seen_at FROM sessions s
       JOIN users u ON u.id = s.user_id
       WHERE s.token = ? AND s.expires_at > ?`,
    )
    .get(tokenHash, now.toISOString()) as Row | undefined;
  if (!row) return null;
  const lastSeen = String(row.session_last_seen_at ?? "");
  // Idle timeout: revoke sessions unused for 7+ days even if the cookie
  // has not reached its absolute expiry.
  if (isSessionIdle(lastSeen, now.getTime())) {
    db.prepare("DELETE FROM sessions WHERE token = ?").run(tokenHash);
    return null;
  }
  if (shouldTouchSession(lastSeen, now.getTime())) {
    db.prepare("UPDATE sessions SET last_seen_at = ? WHERE token = ?").run(
      now.toISOString(),
      tokenHash,
    );
  }
  return mapUser(row);
}

export function deleteSession(tokenHash: string): void {
  getDb().prepare("DELETE FROM sessions WHERE token = ?").run(tokenHash);
}

// ---------- Profiles ----------

export function ensureProfile(userId: number): void {
  const db = getDb();
  db.prepare(
    "INSERT OR IGNORE INTO profiles (user_id, updated_at) VALUES (?, ?)",
  ).run(userId, new Date().toISOString());
}

export function getProfile(userId: number): Profile {
  const db = getDb();
  ensureProfile(userId);
  const row = db
    .prepare("SELECT * FROM profiles WHERE user_id = ?")
    .get(userId) as Row;
  return {
    userId: Number(row.user_id),
    salonName: String(row.salon_name),
    city: String(row.city),
    services: String(row.services),
    specialties: String(row.specialties),
    tone: String(row.tone),
    bookingLink: String(row.booking_link),
    reviewLink: String(row.review_link ?? ""),
    audience: String(row.audience),
    offer: String(row.offer),
    updatedAt: String(row.updated_at),
  };
}

export type ProfileFields = Omit<Profile, "userId" | "updatedAt">;

export function updateProfile(userId: number, fields: ProfileFields): void {
  ensureProfile(userId);
  getDb()
    .prepare(
      `UPDATE profiles SET
        salon_name = ?, city = ?, services = ?, specialties = ?, tone = ?,
        booking_link = ?, review_link = ?, audience = ?, offer = ?, updated_at = ?
       WHERE user_id = ?`,
    )
    .run(
      fields.salonName,
      fields.city,
      fields.services,
      fields.specialties,
      fields.tone,
      fields.bookingLink,
      fields.reviewLink,
      fields.audience,
      fields.offer,
      new Date().toISOString(),
      userId,
    );
}

// ---------- Usage ----------

export function getUsage(userId: number, month: string): number {
  const row = getDb()
    .prepare("SELECT count FROM usage WHERE user_id = ? AND month = ?")
    .get(userId, month) as Row | undefined;
  return row ? Number(row.count) : 0;
}

export function incrementUsage(userId: number, month: string): number {
  const row = getDb()
    .prepare(
      `INSERT INTO usage (user_id, month, count) VALUES (?, ?, 1)
       ON CONFLICT(user_id, month) DO UPDATE SET count = count + 1
       RETURNING count`,
    )
    .get(userId, month) as Row;
  return Number(row.count);
}

// ---------- Content ----------

function parseFeedback(value: unknown): ContentFeedback {
  const raw = String(value ?? "");
  return raw === "yes" || raw === "edit" || raw === "no" ? raw : "";
}

function mapContent(row: Row): ContentItem {
  const kind = String(row.kind);
  return {
    id: Number(row.id),
    kind: kind === "campaign" || kind === "reply" ? kind : "post",
    title: String(row.title),
    platform: String(row.platform),
    format: String(row.format),
    dayLabel: String(row.day_label),
    hook: String(row.hook),
    body: String(row.body),
    hashtags: parseStringArray(row.hashtags),
    visualIdea: String(row.visual_idea),
    cta: String(row.cta),
    bestTime: String(row.best_time),
    tips: parseStringArray(row.tips),
    status: String(row.status) === "used" ? "used" : "new",
    feedback: parseFeedback(row.feedback),
    goal: String(row.goal),
    channel: String(row.channel),
    source: String(row.source),
    createdAt: String(row.created_at),
  };
}

export function insertContent(userId: number, item: NewContent): ContentItem {
  const db = getDb();
  const now = new Date().toISOString();
  const info = db
    .prepare(
      `INSERT INTO content_items
        (user_id, kind, title, platform, format, day_label, hook, body, hashtags,
         visual_idea, cta, best_time, tips, status, goal, channel, source, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'new', ?, ?, ?, ?)`,
    )
    .run(
      userId,
      item.kind,
      item.title,
      item.platform,
      item.format,
      item.dayLabel,
      item.hook,
      item.body,
      JSON.stringify(item.hashtags),
      item.visualIdea,
      item.cta,
      item.bestTime,
      JSON.stringify(item.tips),
      item.goal,
      item.channel,
      item.source,
      now,
    );
  const id = Number(info.lastInsertRowid);
  const row = db
    .prepare("SELECT * FROM content_items WHERE id = ?")
    .get(id) as Row;
  const total = Number(
    (db.prepare("SELECT COUNT(*) n FROM content_items WHERE user_id = ?").get(userId) as Row).n,
  );
  recordFunnelEvent(userId, "content_created");
  if (total === 1) recordFunnelEvent(userId, "activated");
  return mapContent(row);
}

/**
 * Atomically insert multiple items and bump usage in one transaction.
 * Returns null if the monthly limit would be exceeded (race-safe).
 */
export function insertContentBatchWithUsage(
  userId: number,
  items: NewContent[],
  month: string,
  limit: number,
): ContentItem[] | null {
  const db = getDb();
  db.exec("BEGIN IMMEDIATE");
  try {
    const row = db
      .prepare("SELECT count FROM usage WHERE user_id = ? AND month = ?")
      .get(userId, month) as Row | undefined;
    if ((row ? Number(row.count) : 0) >= limit) {
      db.exec("ROLLBACK");
      return null;
    }
    const inserted = items.map((item) => insertContent(userId, item));
    incrementUsage(userId, month);
    db.exec("COMMIT");
    return inserted;
  } catch (error) {
    try {
      db.exec("ROLLBACK");
    } catch {
      // ignore rollback errors
    }
    throw error;
  }
}

export const CONTENT_PAGE_MAX = 5000;

/**
 * Newest-first content, always bounded per page: an unbounded SELECT lets a
 * heavy account turn every page load into a full-table scan + giant payload.
 * Callers that need completeness (data export) use listAllContent, which
 * pages through every row internally instead of silently capping the result.
 */
export function listContent(
  userId: number,
  options: { limit?: number; offset?: number } = {},
): ContentItem[] {
  const limit = Math.min(
    Math.max(Math.trunc(options.limit ?? 300), 1),
    CONTENT_PAGE_MAX,
  );
  const offset = Math.max(Math.trunc(options.offset ?? 0), 0);
  const rows = getDb()
    .prepare(
      "SELECT * FROM content_items WHERE user_id = ? ORDER BY id DESC LIMIT ? OFFSET ?",
    )
    .all(userId, limit, offset) as Row[];
  return rows.map(mapContent);
}

export function countContent(userId: number): number {
  const row = getDb()
    .prepare("SELECT COUNT(*) AS n FROM content_items WHERE user_id = ?")
    .get(userId) as { n: number };
  return Number(row.n);
}

/** Internal page size for complete exports — a paging detail, never a cap. */
export const EXPORT_PAGE_SIZE = 500;

function clampPageSize(pageSize: number): number {
  return Math.min(Math.max(Math.trunc(pageSize) || 1, 1), CONTENT_PAGE_MAX);
}

/**
 * Every content row for the account, newest first, fetched page by page.
 * There is no total cap: a data export must never silently drop rows.
 */
export function listAllContent(
  userId: number,
  pageSize: number = EXPORT_PAGE_SIZE,
): ContentItem[] {
  const size = clampPageSize(pageSize);
  const all: ContentItem[] = [];
  for (let offset = 0; ; offset += size) {
    const page = listContent(userId, { limit: size, offset });
    all.push(...page);
    if (page.length < size) return all;
  }
}

/** SQL aggregate so the dashboard never loads every row just to count. */
export function countContentByKind(userId: number): {
  posts: number;
  campaigns: number;
  replies: number;
  used: number;
} {
  const row = getDb()
    .prepare(
      `SELECT
         SUM(CASE WHEN kind = 'post' THEN 1 ELSE 0 END) AS posts,
         SUM(CASE WHEN kind = 'campaign' THEN 1 ELSE 0 END) AS campaigns,
         SUM(CASE WHEN kind = 'reply' THEN 1 ELSE 0 END) AS replies,
         SUM(CASE WHEN status = 'used' THEN 1 ELSE 0 END) AS used
       FROM content_items WHERE user_id = ?`,
    )
    .get(userId) as {
    posts: number | null;
    campaigns: number | null;
    replies: number | null;
    used: number | null;
  };
  return {
    posts: Number(row.posts ?? 0),
    campaigns: Number(row.campaigns ?? 0),
    replies: Number(row.replies ?? 0),
    used: Number(row.used ?? 0),
  };
}

export function updateContentStatus(
  userId: number,
  id: number,
  status: ContentStatus,
): boolean {
  const info = getDb()
    .prepare("UPDATE content_items SET status = ? WHERE id = ? AND user_id = ?")
    .run(status, id, userId);
  return Number(info.changes) > 0;
}

export function updateContentFeedback(
  userId: number,
  id: number,
  feedback: Exclude<ContentFeedback, "">,
): boolean {
  const info = getDb()
    .prepare("UPDATE content_items SET feedback = ? WHERE id = ? AND user_id = ?")
    .run(feedback, id, userId);
  return Number(info.changes) > 0;
}

export function getContent(userId: number, id: number): ContentItem | null {
  const row = getDb()
    .prepare("SELECT * FROM content_items WHERE id = ? AND user_id = ?")
    .get(id, userId) as Row | undefined;
  return row ? mapContent(row) : null;
}

export type ContentEdits = Partial<
  Pick<
    ContentItem,
    | "title"
    | "hook"
    | "body"
    | "hashtags"
    | "visualIdea"
    | "cta"
    | "bestTime"
    | "feedback"
  >
>;

/** Updates editable copy fields on a saved item. Returns null if not owned. */
export function updateContent(
  userId: number,
  id: number,
  edits: ContentEdits,
): ContentItem | null {
  const db = getDb();
  const row = db
    .prepare("SELECT * FROM content_items WHERE id = ? AND user_id = ?")
    .get(id, userId) as Row | undefined;
  if (!row) return null;
  const current = mapContent(row);
  const next = {
    title: edits.title ?? current.title,
    hook: edits.hook ?? current.hook,
    body: edits.body ?? current.body,
    hashtags: edits.hashtags ?? current.hashtags,
    visualIdea: edits.visualIdea ?? current.visualIdea,
    cta: edits.cta ?? current.cta,
    bestTime: edits.bestTime ?? current.bestTime,
    feedback: edits.feedback ?? current.feedback,
  };
  db.prepare(
    `UPDATE content_items
     SET title = ?, hook = ?, body = ?, hashtags = ?, visual_idea = ?, cta = ?, best_time = ?, feedback = ?
     WHERE id = ? AND user_id = ?`,
  ).run(
    next.title,
    next.hook,
    next.body,
    JSON.stringify(next.hashtags),
    next.visualIdea,
    next.cta,
    next.bestTime,
    next.feedback,
    id,
    userId,
  );
  return { ...current, ...next };
}

export function deleteContent(userId: number, id: number): boolean {
  const info = getDb()
    .prepare("DELETE FROM content_items WHERE id = ? AND user_id = ?")
    .run(id, userId);
  return Number(info.changes) > 0;
}

export function countByKind(
  items: { kind: ContentKind; status: ContentStatus }[],
): { posts: number; campaigns: number; replies: number; used: number } {
  return items.reduce(
    (acc, item) => {
      if (item.kind === "post") acc.posts += 1;
      else if (item.kind === "reply") acc.replies += 1;
      else acc.campaigns += 1;
      if (item.status === "used") acc.used += 1;
      return acc;
    },
    { posts: 0, campaigns: 0, replies: 0, used: 0 },
  );
}

// ---------- Password resets ----------

export function savePasswordReset(
  tokenHash: string,
  userId: number,
  expiresAt: string,
): void {
  const db = getDb();
  // Keep earlier unexpired tokens valid: otherwise anyone can invalidate a
  // victim's reset link by requesting a new one. Cap stored tokens instead.
  db.prepare(
    `DELETE FROM password_resets WHERE user_id = ? AND token NOT IN
       (SELECT token FROM password_resets WHERE user_id = ?
        ORDER BY expires_at DESC LIMIT 4)`,
  ).run(userId, userId);
  db.prepare(
    "INSERT INTO password_resets (token, user_id, expires_at) VALUES (?, ?, ?)",
  ).run(tokenHash, userId, expiresAt);
}

/** Atomically consumes a reset token. Returns the user id, or null. */
export function consumePasswordReset(tokenHash: string): number | null {
  const db = getDb();
  const row = db
    .prepare(
      `UPDATE password_resets SET used_at = ?
       WHERE token = ? AND used_at = '' AND expires_at > ?
       RETURNING user_id`,
    )
    .get(new Date().toISOString(), tokenHash, new Date().toISOString()) as
    | Row
    | undefined;
  return row ? Number(row.user_id) : null;
}

export function deleteUserSessions(userId: number): void {
  getDb().prepare("DELETE FROM sessions WHERE user_id = ?").run(userId);
}

// ---------- Email verification ----------

export function saveEmailVerification(
  tokenHash: string,
  userId: number,
  expiresAt: string,
): void {
  const db = getDb();
  db.prepare(
    `DELETE FROM email_verifications WHERE user_id = ? AND token NOT IN
       (SELECT token FROM email_verifications WHERE user_id = ?
        ORDER BY expires_at DESC LIMIT 4)`,
  ).run(userId, userId);
  db.prepare(
    "INSERT INTO email_verifications (token, user_id, expires_at) VALUES (?, ?, ?)",
  ).run(tokenHash, userId, expiresAt);
}

/** Atomically consumes a verification token and marks the email verified. */
export function consumeEmailVerification(tokenHash: string): number | null {
  const db = getDb();
  const now = new Date().toISOString();
  const row = db
    .prepare(
      `UPDATE email_verifications SET used_at = ?
       WHERE token = ? AND used_at = '' AND expires_at > ?
       RETURNING user_id`,
    )
    .get(now, tokenHash, now) as Row | undefined;
  if (!row) return null;
  const userId = Number(row.user_id);
  db.prepare(
    "UPDATE users SET email_verified_at = ? WHERE id = ? AND email_verified_at = ''",
  ).run(now, userId);
  return userId;
}

// ---------- App secrets (signing keys generated per install) ----------

/** Returns a stable per-install secret, generating and storing it once. */
export function getOrCreateAppSecret(key: string): string {
  const db = getDb();
  db.prepare("INSERT OR IGNORE INTO app_secrets (key, value) VALUES (?, ?)").run(
    key,
    randomBytes(32).toString("hex"),
  );
  const row = db
    .prepare("SELECT value FROM app_secrets WHERE key = ?")
    .get(key) as Row;
  return String(row.value);
}

// ---------- Email change ----------

/**
 * Stores a pending email change. Requesting a new link revokes every
 * earlier unused link for the account (the request already required the
 * current password, so only the latest link should ever work).
 */
export function saveEmailChange(
  tokenHash: string,
  userId: number,
  newEmail: string,
  locale: string,
  expiresAt: string,
): void {
  const db = getDb();
  db.prepare("DELETE FROM email_changes WHERE user_id = ? AND used_at = ''").run(
    userId,
  );
  db.prepare(
    `INSERT INTO email_changes
       (token_hash, user_id, new_email, locale, expires_at, created_at)
     VALUES (?, ?, ?, ?, ?, ?)`,
  ).run(tokenHash, userId, newEmail, locale, expiresAt, new Date().toISOString());
}

export function deleteEmailChange(tokenHash: string): void {
  getDb().prepare("DELETE FROM email_changes WHERE token_hash = ?").run(tokenHash);
}

export type EmailChangeResult =
  | {
      ok: true;
      userId: number;
      oldEmail: string;
      newEmail: string;
      locale: string;
      stripeCustomerId: string;
    }
  | { ok: false; reason: "invalid" | "email_taken" };

/**
 * Atomically consumes an email-change link and swaps the account email.
 * The signed token's account/email must match the stored row; the new
 * email is re-checked for duplicates inside the transaction (another
 * account may have claimed it after the link was sent). On success the
 * new email counts as verified, every session and outstanding auth token
 * for the account is revoked, and a used trial follows the account to
 * the new email so changing email never resets trial eligibility.
 */
export function consumeEmailChange(
  tokenHash: string,
  expectedUserId: number,
  expectedNewEmail: string,
): EmailChangeResult {
  const db = getDb();
  const now = new Date().toISOString();
  db.exec("BEGIN IMMEDIATE");
  try {
    const pending = db
      .prepare(
        `SELECT * FROM email_changes
         WHERE token_hash = ? AND used_at = '' AND expires_at > ?`,
      )
      .get(tokenHash, now) as Row | undefined;
    if (
      !pending ||
      Number(pending.user_id) !== expectedUserId ||
      String(pending.new_email) !== expectedNewEmail
    ) {
      db.exec("ROLLBACK");
      return { ok: false, reason: "invalid" };
    }
    const user = db
      .prepare("SELECT * FROM users WHERE id = ?")
      .get(expectedUserId) as Row | undefined;
    if (!user || Number(user.is_guest) === 1) {
      db.exec("ROLLBACK");
      return { ok: false, reason: "invalid" };
    }
    const oldEmail = String(user.email);
    const duplicate = db
      .prepare(
        "SELECT id FROM users WHERE email = ? COLLATE NOCASE AND id != ?",
      )
      .get(expectedNewEmail, expectedUserId) as Row | undefined;
    if (duplicate) {
      // Kill the link: it can never succeed while the email is taken.
      db.prepare("DELETE FROM email_changes WHERE token_hash = ?").run(tokenHash);
      db.exec("COMMIT");
      return { ok: false, reason: "email_taken" };
    }
    db.prepare(
      "UPDATE users SET email = ?, email_verified_at = ? WHERE id = ?",
    ).run(expectedNewEmail, now, expectedUserId);
    db.prepare("UPDATE email_changes SET used_at = ? WHERE token_hash = ?").run(
      now,
      tokenHash,
    );
    db.prepare("DELETE FROM email_changes WHERE user_id = ? AND used_at = ''").run(
      expectedUserId,
    );
    // Identity changed: old sessions, reset links and verification links
    // must not survive into the new email.
    db.prepare("DELETE FROM sessions WHERE user_id = ?").run(expectedUserId);
    db.prepare("DELETE FROM password_resets WHERE user_id = ?").run(expectedUserId);
    db.prepare("DELETE FROM email_verifications WHERE user_id = ?").run(
      expectedUserId,
    );
    if (String(user.trial_used_at || "")) {
      db.prepare(
        "INSERT OR IGNORE INTO trial_history (email_hash, first_used_at) VALUES (?, ?)",
      ).run(trialEmailHash(expectedNewEmail), String(user.trial_used_at));
    }
    db.exec("COMMIT");
    return {
      ok: true,
      userId: expectedUserId,
      oldEmail,
      newEmail: expectedNewEmail,
      locale: String(pending.locale || "en"),
      stripeCustomerId: String(user.stripe_customer_id || ""),
    };
  } catch (error) {
    try {
      db.exec("ROLLBACK");
    } catch {
      // ignore rollback errors
    }
    throw error;
  }
}

// ---------- Trial (once per account and per email) ----------

/**
 * True when this account — or this email identity, including aliases —
 * has already had the free trial. Checked at checkout so a cancelled
 * subscription that subscribes again is billed immediately.
 */
export function hasUsedTrial(userId: number, email: string): boolean {
  const db = getDb();
  const user = db
    .prepare("SELECT trial_used_at FROM users WHERE id = ?")
    .get(userId) as Row | undefined;
  if (user && String(user.trial_used_at || "")) return true;
  const history = db
    .prepare("SELECT email_hash FROM trial_history WHERE email_hash = ?")
    .get(trialEmailHash(email));
  return Boolean(history);
}

/**
 * Records that the account's trial has started (called from the Stripe
 * webhook, the source of truth). Stamps the account and the canonical
 * email hash; both survive cancellation, and the hash survives account
 * deletion. Idempotent: the first stamp wins.
 */
export function markTrialUsed(userId: number): void {
  const db = getDb();
  const user = db
    .prepare("SELECT email, trial_used_at FROM users WHERE id = ?")
    .get(userId) as Row | undefined;
  if (!user) return;
  const now = new Date().toISOString();
  const firstUsedAt = String(user.trial_used_at || "") || now;
  if (!String(user.trial_used_at || "")) {
    db.prepare(
      "UPDATE users SET trial_used_at = ? WHERE id = ? AND trial_used_at = ''",
    ).run(now, userId);
  }
  db.prepare(
    "INSERT OR IGNORE INTO trial_history (email_hash, first_used_at) VALUES (?, ?)",
  ).run(trialEmailHash(String(user.email)), firstUsedAt);
}

// ---------- Billing ----------

export interface BillingInfo {
  plan: string;
  stripeCustomerId: string;
  stripeSubscriptionId: string;
  trialUsedAt: string;
}

export function getBillingInfo(userId: number): BillingInfo | null {
  const row = getDb()
    .prepare(
      "SELECT plan, stripe_customer_id, stripe_subscription_id, trial_used_at FROM users WHERE id = ?",
    )
    .get(userId) as Row | undefined;
  if (!row) return null;
  return {
    plan: String(row.plan),
    stripeCustomerId: String(row.stripe_customer_id || ""),
    stripeSubscriptionId: String(row.stripe_subscription_id || ""),
    trialUsedAt: String(row.trial_used_at || ""),
  };
}

export function setStripeCustomer(userId: number, customerId: string): void {
  getDb()
    .prepare("UPDATE users SET stripe_customer_id = ? WHERE id = ?")
    .run(customerId, userId);
}

export function applySubscription(
  userId: number,
  plan: string,
  customerId: string,
  subscriptionId: string,
): void {
  getDb()
    .prepare(
      `UPDATE users SET plan = ?, stripe_customer_id = ?,
       stripe_subscription_id = ? WHERE id = ?`,
    )
    .run(plan, customerId, subscriptionId, userId);
  if (plan === "starter" || plan === "pro") recordFunnelEvent(userId, "upgraded");
}

export function findUserIdByStripeCustomer(customerId: string): number | null {
  const row = getDb()
    .prepare("SELECT id FROM users WHERE stripe_customer_id = ?")
    .get(customerId) as Row | undefined;
  return row ? Number(row.id) : null;
}

export function findUserIdByStripeSubscription(
  subscriptionId: string,
): number | null {
  const row = getDb()
    .prepare("SELECT id FROM users WHERE stripe_subscription_id = ?")
    .get(subscriptionId) as Row | undefined;
  return row ? Number(row.id) : null;
}

/** True if this Stripe event was already fully processed. */
export function hasStripeEvent(eventId: string): boolean {
  if (!eventId) return false;
  const row = getDb()
    .prepare("SELECT event_id FROM stripe_events WHERE event_id = ?")
    .get(eventId);
  return Boolean(row);
}

/** Records a Stripe webhook event; false if it was already processed. */
export function recordStripeEvent(eventId: string): boolean {
  if (!eventId) return true;
  const info = getDb()
    .prepare(
      "INSERT OR IGNORE INTO stripe_events (event_id, processed_at) VALUES (?, ?)",
    )
    .run(eventId, new Date().toISOString());
  return Number(info.changes) > 0;
}

export function getBillingEventAt(userId: number): number {
  const row = getDb()
    .prepare("SELECT billing_event_at FROM users WHERE id = ?")
    .get(userId) as Row | undefined;
  return row ? Number(row.billing_event_at || 0) : 0;
}

export function setBillingEventAt(userId: number, eventCreated: number): void {
  getDb()
    .prepare(
      "UPDATE users SET billing_event_at = MAX(billing_event_at, ?) WHERE id = ?",
    )
    .run(eventCreated, userId);
}

// ---------- Admin stats (owner-only, token-gated at the route) ----------

export interface AdminStats {
  users: { total: number; guests: number; verified: number; byPlan: Record<string, number>; new7d: number; new30d: number };
  content: { total: number; used: number; byKind: Record<string, number>; feedback: Record<string, number>; created7d: number };
  usageThisMonth: number;
  waitlist: number;
  funnel: { step: string; users: number; conversionFromPrevious: number | null }[];
}

export function adminStats(): AdminStats {
  const db = getDb();
  const one = (sql: string, ...args: string[]) =>
    Number((db.prepare(sql).get(...args) as Row).n);
  const grouped = (sql: string) =>
    Object.fromEntries(
      (db.prepare(sql).all() as Row[]).map((r) => [String(r.k), Number(r.n)]),
    );
  const now = Date.now();
  const iso = (days: number) => new Date(now - days * 86400_000).toISOString();
  const month = new Date().toISOString().slice(0, 7);
  return {
    users: {
      total: one("SELECT COUNT(*) n FROM users WHERE is_guest = 0"),
      guests: one("SELECT COUNT(*) n FROM users WHERE is_guest = 1"),
      verified: one(
        "SELECT COUNT(*) n FROM users WHERE is_guest = 0 AND email_verified_at != ''",
      ),
      byPlan: grouped(
        "SELECT plan k, COUNT(*) n FROM users WHERE is_guest = 0 GROUP BY plan",
      ),
      new7d: one(
        "SELECT COUNT(*) n FROM users WHERE is_guest = 0 AND created_at >= ?",
        iso(7),
      ),
      new30d: one(
        "SELECT COUNT(*) n FROM users WHERE is_guest = 0 AND created_at >= ?",
        iso(30),
      ),
    },
    content: {
      total: one("SELECT COUNT(*) n FROM content_items"),
      used: one("SELECT COUNT(*) n FROM content_items WHERE status = 'used'"),
      byKind: grouped("SELECT kind k, COUNT(*) n FROM content_items GROUP BY kind"),
      feedback: grouped(
        "SELECT feedback k, COUNT(*) n FROM content_items WHERE feedback != '' GROUP BY feedback",
      ),
      created7d: one(
        "SELECT COUNT(*) n FROM content_items WHERE created_at >= ?",
        iso(7),
      ),
    },
    usageThisMonth: one(
      "SELECT COALESCE(SUM(count),0) n FROM usage WHERE month = ?",
      month,
    ),
    waitlist: one("SELECT COUNT(*) n FROM waitlist"),
    funnel: (() => {
      const steps = ["signup", "activated", "content_created", "channel_connected", "publish_approved", "upgraded"];
      let previous: number | null = null;
      return steps.map((step, i) => {
        // Nested cohort: a step only counts owners who also did every
        // earlier step, so conversion can never exceed 100%.
        const earlier = steps.slice(0, i);
        const joins = earlier
          .map(
            (_, j) =>
              `JOIN funnel_events e${j} ON e${j}.user_id = f.user_id AND e${j}.event = ?`,
          )
          .join(" ");
        const users = one(
          `SELECT COUNT(DISTINCT f.user_id) n FROM funnel_events f ${joins} WHERE f.event = ?`,
          ...earlier,
          step,
        );
        const conversionFromPrevious =
          previous === null || previous === 0 ? null : Math.round((users / previous) * 1000) / 10;
        previous = users;
        return { step, users, conversionFromPrevious };
      });
    })(),
  };
}

// ---------- Money report (owner-facing results) ----------

export type OutcomeKind = "chair_filled" | "client_returned" | "review_received";

export function recordOutcome(userId: number, kind: OutcomeKind): void {
  getDb()
    .prepare("INSERT INTO outcome_events (user_id, kind, created_at) VALUES (?, ?, ?)")
    .run(userId, kind, new Date().toISOString());
}

/** Undo the owner's most recent logged outcome (mistap protection). */
export function undoLastOutcome(userId: number): boolean {
  const row = getDb()
    .prepare("SELECT id FROM outcome_events WHERE user_id = ? ORDER BY id DESC LIMIT 1")
    .get(userId) as Row | undefined;
  if (!row) return false;
  getDb().prepare("DELETE FROM outcome_events WHERE id = ? AND user_id = ?").run(Number(row.id), userId);
  return true;
}

export function getAvgTicketCents(userId: number): number {
  ensureProfile(userId);
  const row = getDb()
    .prepare("SELECT avg_ticket_cents FROM profiles WHERE user_id = ?")
    .get(userId) as Row;
  return Number(row.avg_ticket_cents ?? 0);
}

export function setAvgTicketCents(userId: number, cents: number): void {
  ensureProfile(userId);
  getDb()
    .prepare("UPDATE profiles SET avg_ticket_cents = ? WHERE user_id = ?")
    .run(Math.max(0, Math.min(cents, 100_000_00)), userId);
}

export interface MoneyReport {
  days: number;
  postsPublished: number;
  chairsFilled: number;
  clientsReturned: number;
  reviewsReceived: number;
  avgTicketCents: number;
  estimatedKeptCents: number;
}

export function moneyReport(userId: number, days: number): MoneyReport {
  const db = getDb();
  const since = new Date(Date.now() - days * 86400_000).toISOString();
  const one = (sql: string, ...args: (string | number)[]) =>
    Number((db.prepare(sql).get(...args) as Row).n);
  const postsPublished = one(
    "SELECT COUNT(*) n FROM publish_jobs WHERE user_id = ? AND status = 'published' AND published_at >= ?",
    userId, since,
  );
  const outcome = (kind: OutcomeKind) =>
    one(
      "SELECT COUNT(*) n FROM outcome_events WHERE user_id = ? AND kind = ? AND created_at >= ?",
      userId, kind, since,
    );
  const chairsFilled = outcome("chair_filled");
  const clientsReturned = outcome("client_returned");
  const reviewsReceived = outcome("review_received");
  const avgTicketCents = getAvgTicketCents(userId);
  return {
    days,
    postsPublished,
    chairsFilled,
    clientsReturned,
    reviewsReceived,
    avgTicketCents,
    estimatedKeptCents: (chairsFilled + clientsReturned) * avgTicketCents,
  };
}


// ---------- Rebook clients ----------

export interface Client {
  id: number;
  name: string;
  phone: string;
  email: string;
  service: string;
  lastVisit: string;
  cycleDays: number;
  lastContactedAt: string;
  createdAt: string;
  consentStatus: string;
  consentSms: string;
  consentEmail: string;
  consentSource: string;
  consentAt: string;
  discountCode: string;
}

function mapClient(row: Row): Client {
  return {
    id: Number(row.id),
    name: String(row.name),
    phone: String(row.phone),
    email: String(row.email ?? ""),
    service: String(row.service),
    lastVisit: String(row.last_visit),
    cycleDays: Number(row.cycle_days),
    lastContactedAt: String(row.last_contacted_at),
    createdAt: String(row.created_at),
    consentStatus: String(row.consent_status ?? "unknown"),
    consentSms: String(row.consent_sms ?? "unknown"),
    consentEmail: String(row.consent_email ?? "unknown"),
    consentSource: String(row.consent_source ?? ""),
    consentAt: String(row.consent_at ?? ""),
    discountCode: String(row.discount_code ?? ""),
  };
}

export const CLIENT_PAGE_MAX = 500;

/**
 * Clients ordered by next-due date, bounded per page (default 500) so page
 * loads stay light. Callers that need every client (data export) use
 * listAllClients; the per-page bound must never become a silent total cap.
 */
export function listClients(
  userId: number,
  options: { limit?: number; offset?: number } = {},
): Client[] {
  const limit = Math.min(
    Math.max(Math.trunc(options.limit ?? CLIENT_PAGE_MAX), 1),
    CLIENT_PAGE_MAX,
  );
  const offset = Math.max(Math.trunc(options.offset ?? 0), 0);
  const rows = getDb()
    .prepare(
      "SELECT * FROM clients WHERE user_id = ? ORDER BY date(last_visit, '+' || cycle_days || ' days') ASC, id ASC LIMIT ? OFFSET ?",
    )
    .all(userId, limit, offset) as Row[];
  return rows.map(mapClient);
}

export function countClients(userId: number): number {
  const row = getDb()
    .prepare("SELECT COUNT(*) AS n FROM clients WHERE user_id = ?")
    .get(userId) as { n: number };
  return Number(row.n);
}

/** Every client for the account, fetched page by page — no total cap. */
export function listAllClients(
  userId: number,
  pageSize: number = EXPORT_PAGE_SIZE,
): Client[] {
  const size = Math.min(clampPageSize(pageSize), CLIENT_PAGE_MAX);
  const all: Client[] = [];
  for (let offset = 0; ; offset += size) {
    const page = listClients(userId, { limit: size, offset });
    all.push(...page);
    if (page.length < size) return all;
  }
}

export function createClient(
  userId: number,
  fields: { name: string; phone: string; service: string; lastVisit: string; cycleDays: number },
): Client {
  const info = getDb()
    .prepare(
      `INSERT INTO clients (user_id, name, phone, service, last_visit, cycle_days, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(userId, fields.name, fields.phone, fields.service, fields.lastVisit, fields.cycleDays, new Date().toISOString());
  const row = getDb().prepare("SELECT * FROM clients WHERE id = ?").get(Number(info.lastInsertRowid)) as Row;
  return mapClient(row);
}

export function getClient(userId: number, id: number): Client | null {
  const row = getDb()
    .prepare("SELECT * FROM clients WHERE id = ? AND user_id = ?")
    .get(id, userId) as Row | undefined;
  return row ? mapClient(row) : null;
}

export function updateClient(
  userId: number,
  id: number,
  fields: Partial<{ lastVisit: string; lastContactedAt: string; service: string; cycleDays: number }>,
): Client | null {
  const current = getClient(userId, id);
  if (!current) return null;
  getDb()
    .prepare(
      "UPDATE clients SET last_visit = ?, last_contacted_at = ?, service = ?, cycle_days = ? WHERE id = ? AND user_id = ?",
    )
    .run(
      fields.lastVisit ?? current.lastVisit,
      fields.lastContactedAt ?? current.lastContactedAt,
      fields.service ?? current.service,
      fields.cycleDays ?? current.cycleDays,
      id,
      userId,
    );
  return getClient(userId, id);
}

export function deleteClient(userId: number, id: number): boolean {
  const info = getDb()
    .prepare("DELETE FROM clients WHERE id = ? AND user_id = ?")
    .run(id, userId);
  return Number(info.changes) > 0;
}

// ---------- Client consent join offer ----------

export interface JoinOffer {
  userId: number;
  salonName: string;
  city: string;
  slug: string;
  discountPercent: number;
  enabled: boolean;
}

function mapJoinOffer(row: Row): JoinOffer {
  return {
    userId: Number(row.user_id),
    salonName: String(row.salon_name),
    city: String(row.city),
    slug: String(row.join_slug ?? ""),
    discountPercent: clampDiscountPercent(Number(row.join_discount_percent ?? 15)),
    enabled: Number(row.join_enabled ?? 0) === 1,
  };
}

/** Owner's join offer, minting a unique public slug on first access. */
export function getOrCreateJoinOffer(userId: number): JoinOffer {
  const db = getDb();
  ensureProfile(userId);
  let row = db.prepare("SELECT * FROM profiles WHERE user_id = ?").get(userId) as Row;
  if (!String(row.join_slug ?? "")) {
    const base = slugifySalon(String(row.salon_name));
    for (let attempt = 0; attempt < 8; attempt += 1) {
      const slug = `${base}-${randomBytes(3).toString("hex")}`;
      try {
        db.prepare("UPDATE profiles SET join_slug = ? WHERE user_id = ?").run(slug, userId);
        break;
      } catch {
        // slug collision: retry with a fresh suffix
      }
    }
    row = db.prepare("SELECT * FROM profiles WHERE user_id = ?").get(userId) as Row;
  }
  return mapJoinOffer(row);
}

export function updateJoinOffer(
  userId: number,
  fields: { enabled?: boolean; discountPercent?: number },
): JoinOffer {
  const current = getOrCreateJoinOffer(userId);
  getDb()
    .prepare(
      "UPDATE profiles SET join_enabled = ?, join_discount_percent = ? WHERE user_id = ?",
    )
    .run(
      (fields.enabled ?? current.enabled) ? 1 : 0,
      clampDiscountPercent(fields.discountPercent ?? current.discountPercent),
      userId,
    );
  return getOrCreateJoinOffer(userId);
}

export function getJoinOfferBySlug(slug: string): JoinOffer | null {
  if (!/^[a-z0-9-]{3,60}$/.test(slug)) return null;
  const row = getDb()
    .prepare("SELECT * FROM profiles WHERE join_slug = ?")
    .get(slug) as Row | undefined;
  return row ? mapJoinOffer(row) : null;
}

export function consentCounts(userId: number): { confirmed: number; pending: number } {
  const rows = getDb()
    .prepare(
      "SELECT consent_status AS s, COUNT(*) AS n FROM clients WHERE user_id = ? GROUP BY consent_status",
    )
    .all(userId) as Row[];
  const by = new Map(rows.map((r) => [String(r.s), Number(r.n)]));
  return { confirmed: by.get("confirmed") ?? 0, pending: by.get("pending") ?? 0 };
}

export interface ConsentSignupResult {
  status: "confirmed" | "pending" | "pending_sms" | "already";
  discountCode: string;
  confirmToken: string;
  unsubscribeToken: string;
  clientId: number;
}

/**
 * Record a public join signup. Dedupes by phone/email within the salon,
 * stores source + consent timestamp, and either confirms immediately
 * (phone-only, or email when no email channel is configured) or parks the
 * client as pending until the double-opt-in link is clicked.
 */
export function recordConsentSignup(input: {
  salonUserId: number;
  name: string;
  phone: string;
  email: string;
  discountPercent: number;
  source: string;
  doubleOptIn: boolean;
  smsConsent?: boolean;
  emailConsent?: boolean;
}): ConsentSignupResult {
  const db = getDb();
  const now = new Date().toISOString();
  const existing = db
    .prepare(
      `SELECT * FROM clients WHERE user_id = ? AND (
         (? != '' AND phone = ?) OR (? != '' AND email = ? COLLATE NOCASE)
       ) ORDER BY id ASC LIMIT 1`,
    )
    .get(input.salonUserId, input.phone, input.phone, input.email, input.email) as
    | Row
    | undefined;
  if (existing && String(existing.consent_status) === "confirmed") {
    return {
      status: "already",
      discountCode: String(existing.discount_code ?? ""),
      confirmToken: "",
      unsubscribeToken: String(existing.unsubscribe_token ?? ""),
      clientId: Number(existing.id),
    };
  }
  const confirmToken = input.doubleOptIn ? randomBytes(24).toString("base64url") : "";
  const unsubscribeToken =
    String(existing?.unsubscribe_token ?? "") || randomBytes(24).toString("base64url");
  const discountCode =
    String(existing?.discount_code ?? "") ||
    discountCodeFor(input.discountPercent, randomBytes(4).toString("hex"));
  // Channel-split consent (Klaviyo/Attentive standard): SMS and email are
  // separate permissions. SMS stays pending until a provider double opt-in
  // (reply YES) exists; email confirms via link when a channel is configured.
  const prevSms = String(existing?.consent_sms ?? "unknown");
  const prevEmail = String(existing?.consent_email ?? "unknown");
  const smsStatus = !input.phone || !input.smsConsent
    ? prevSms
    : prevSms === "confirmed" ? "confirmed" : "pending";
  const emailStatus = !input.email || !input.emailConsent
    ? prevEmail
    : input.doubleOptIn ? "pending" : "confirmed";
  const status =
    smsStatus === "confirmed" || emailStatus === "confirmed" ? "confirmed" : "pending";
  const fields = [
    input.name || String(existing?.name ?? "") || "Guest",
    input.phone || String(existing?.phone ?? ""),
    input.email || String(existing?.email ?? ""),
    status,
    input.source.slice(0, 60),
    now,
    status === "confirmed" ? now : "",
    discountCode,
    confirmToken ? createHash("sha256").update(confirmToken).digest("hex") : "",
    confirmToken ? new Date(Date.now() + 48 * 3600_000).toISOString() : "",
    unsubscribeToken,
    smsStatus,
    emailStatus,
  ];
  let clientId: number;
  if (existing) {
    db.prepare(
      `UPDATE clients SET name = ?, phone = ?, email = ?, consent_status = ?,
         consent_source = ?, consent_at = ?, consent_confirmed_at = ?,
         discount_code = ?, confirm_token_hash = ?, confirm_expires_at = ?,
         unsubscribe_token = ?, consent_sms = ?, consent_email = ? WHERE id = ?`,
    ).run(...fields, Number(existing.id));
    clientId = Number(existing.id);
  } else {
    const info = db
      .prepare(
        `INSERT INTO clients (user_id, name, phone, email, service, last_visit,
           cycle_days, created_at, consent_status, consent_source, consent_at,
           consent_confirmed_at, discount_code, confirm_token_hash,
           confirm_expires_at, unsubscribe_token, consent_sms, consent_email)
         VALUES (?, ?, ?, ?, '', ?, 21, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .run(
        input.salonUserId,
        fields[0], fields[1], fields[2],
        now.slice(0, 10), now,
        fields[3], fields[4], fields[5], fields[6], fields[7], fields[8], fields[9], fields[10], fields[11], fields[12],
      );
    clientId = Number(info.lastInsertRowid);
  }
  return {
    status: status === "pending" && emailStatus !== "pending" ? "pending_sms" : status,
    discountCode, confirmToken, unsubscribeToken, clientId,
  };
}

export function confirmConsentByToken(
  token: string,
): { discountCode: string; discountPercent: number; salonName: string } | null {
  if (!token || token.length > 200) return null;
  const hash = createHash("sha256").update(token).digest("hex");
  const db = getDb();
  const row = db
    .prepare(
      `SELECT c.*, p.salon_name, p.join_discount_percent FROM clients c
       JOIN profiles p ON p.user_id = c.user_id
       WHERE c.confirm_token_hash = ? AND c.consent_status = 'pending'`,
    )
    .get(hash) as Row | undefined;
  if (!row || String(row.confirm_expires_at) < new Date().toISOString()) return null;
  db.prepare(
    `UPDATE clients SET consent_status = 'confirmed', consent_email = 'confirmed', consent_confirmed_at = ?,
       confirm_token_hash = '', confirm_expires_at = '' WHERE id = ?`,
  ).run(new Date().toISOString(), Number(row.id));
  return {
    discountCode: String(row.discount_code ?? ""),
    discountPercent: clampDiscountPercent(Number(row.join_discount_percent ?? 15)),
    salonName: String(row.salon_name),
  };
}

export function unsubscribeByToken(token: string): boolean {
  if (!token || token.length > 200) return false;
  const info = getDb()
    .prepare(
      `UPDATE clients SET consent_status = 'opted_out', consent_sms = 'opted_out', consent_email = 'opted_out', confirm_token_hash = ''
       WHERE unsubscribe_token = ? AND consent_status != 'opted_out'`,
    )
    .run(token);
  return Number(info.changes) > 0;
}

export function addToWaitlist(email: string, salonName: string, city: string): boolean {
  const db = getDb();
  const info = db
    .prepare(
      "INSERT OR IGNORE INTO waitlist (email, salon_name, city, created_at) VALUES (?, ?, ?, ?)",
    )
    .run(email.toLowerCase(), salonName.slice(0, 80), city.slice(0, 80), new Date().toISOString());
  return Number(info.changes) > 0;
}

export function referralCount(userId: number): number {
  const db = getDb();
  const row = db
    .prepare("SELECT COUNT(*) n FROM users WHERE referred_by = ? AND is_guest = 0")
    .get(userId) as Row;
  return Number(row.n);
}

/**
 * Extra monthly generations earned through referrals. A referred salon only
 * counts once its email is verified — mirroring aiRequiresVerification, the
 * check is skipped when email sending is not configured, otherwise nobody
 * could ever earn the bonus. Guests never earn or grant it.
 */
export function referralBonus(userId: number): number {
  const db = getDb();
  const requireVerified = Boolean(
    process.env.RESEND_API_KEY && process.env.EMAIL_FROM,
  );
  const verified = requireVerified ? "AND email_verified_at != ''" : "";
  const referrals = db
    .prepare(
      `SELECT COUNT(*) n FROM users
       WHERE referred_by = ? AND is_guest = 0 ${verified}`,
    )
    .get(userId) as Row;
  const self = db
    .prepare(
      `SELECT COUNT(*) n FROM users me
       JOIN users referrer ON referrer.id = me.referred_by
       WHERE me.id = ? AND me.is_guest = 0 AND referrer.is_guest = 0
         ${requireVerified ? "AND me.email_verified_at != ''" : ""}`,
    )
    .get(userId) as Row;
  return referralBonusFor({
    eligibleReferrals: Number(referrals.n),
    wasReferred: Number(self.n) > 0,
  });
}

/** Plan limit plus earned referral bonus — the one limit every screen shows. */
export function effectiveMonthlyLimit(userId: number, plan: string): number {
  return monthlyLimit(plan) + referralBonus(userId);
}

export type WaitlistEntry = {
  email: string;
  salonName: string;
  city: string;
  createdAt: string;
};

export const WAITLIST_PAGE_MAX = 2000;

/** One bounded page of the waitlist, oldest first. See listAllWaitlist. */
export function listWaitlist(limit = 500, offset = 0): WaitlistEntry[] {
  const db = getDb();
  const rows = db
    .prepare(
      "SELECT email, salon_name, city, created_at FROM waitlist ORDER BY id ASC LIMIT ? OFFSET ?",
    )
    .all(
      Math.min(WAITLIST_PAGE_MAX, Math.max(1, Math.trunc(limit) || 1)),
      Math.max(0, Math.trunc(offset) || 0),
    ) as Row[];
  return rows.map((r) => ({
    email: String(r.email),
    salonName: String(r.salon_name),
    city: String(r.city),
    createdAt: String(r.created_at),
  }));
}

export function countWaitlist(): number {
  const row = getDb()
    .prepare("SELECT COUNT(*) AS n FROM waitlist")
    .get() as { n: number };
  return Number(row.n);
}

/**
 * The whole waitlist for the admin CSV export, fetched page by page.
 * No total cap: inviting trial salons must not silently skip signups
 * past an arbitrary limit.
 */
export function listAllWaitlist(
  pageSize: number = EXPORT_PAGE_SIZE,
): WaitlistEntry[] {
  const size = Math.min(clampPageSize(pageSize), WAITLIST_PAGE_MAX);
  const all: WaitlistEntry[] = [];
  for (let offset = 0; ; offset += size) {
    const page = listWaitlist(size, offset);
    all.push(...page);
    if (page.length < size) return all;
  }
}

// ---------------------------------------------------------------------------
// Direct publishing: connected accounts + approval-gated publish jobs.
// Tokens are stored encrypted (see publishing.ts) and the public mappers
// below never include them.
// ---------------------------------------------------------------------------

import type {
  ConnectedAccount,
  PublishChannel,
  PublishJob,
  PublishJobStatus,
  PublishProvider,
} from "./publishing.ts";

function mapConnectedAccount(row: Row): ConnectedAccount {
  return {
    id: Number(row.id),
    provider: String(row.provider) === "google" ? "google" : "meta",
    channel: String(row.channel) as PublishChannel,
    externalId: String(row.external_id),
    displayName: String(row.display_name),
    scopes: String(row.scopes),
    status:
      String(row.status) === "revoked" || String(row.status) === "error"
        ? (String(row.status) as "revoked" | "error")
        : "connected",
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

export function upsertConnectedAccount(
  userId: number,
  input: {
    provider: PublishProvider;
    channel: PublishChannel;
    externalId: string;
    displayName: string;
    tokenEncrypted: string;
    scopes: string;
  },
): ConnectedAccount {
  const now = new Date().toISOString();
  getDb()
    .prepare(
      `INSERT INTO connected_accounts
         (user_id, provider, channel, external_id, display_name, token_encrypted, scopes, status, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'connected', ?, ?)
       ON CONFLICT(user_id, channel, external_id) DO UPDATE SET
         provider = excluded.provider,
         display_name = excluded.display_name,
         token_encrypted = excluded.token_encrypted,
         scopes = excluded.scopes,
         status = 'connected',
         updated_at = excluded.updated_at`,
    )
    .run(
      userId,
      input.provider,
      input.channel,
      input.externalId,
      input.displayName,
      input.tokenEncrypted,
      input.scopes,
      now,
      now,
    );
  const row = getDb()
    .prepare(
      "SELECT * FROM connected_accounts WHERE user_id = ? AND channel = ? AND external_id = ?",
    )
    .get(userId, input.channel, input.externalId) as Row;
  recordFunnelEvent(userId, "channel_connected");
  return mapConnectedAccount(row);
}

export function listConnectedAccounts(userId: number): ConnectedAccount[] {
  const rows = getDb()
    .prepare("SELECT * FROM connected_accounts WHERE user_id = ? ORDER BY id ASC")
    .all(userId) as Row[];
  return rows.map(mapConnectedAccount);
}

/** Internal only: returns the encrypted token for the publish runner. */
export function getConnectedAccountSecret(
  userId: number,
  accountId: number,
): { account: ConnectedAccount; tokenEncrypted: string } | null {
  const row = getDb()
    .prepare("SELECT * FROM connected_accounts WHERE id = ? AND user_id = ?")
    .get(accountId, userId) as Row | undefined;
  if (!row) return null;
  return { account: mapConnectedAccount(row), tokenEncrypted: String(row.token_encrypted) };
}

export function deleteConnectedAccount(userId: number, accountId: number): boolean {
  const info = getDb()
    .prepare("DELETE FROM connected_accounts WHERE id = ? AND user_id = ?")
    .run(accountId, userId);
  return Number(info.changes) > 0;
}

/** Accounts sharing one provider token (FB Page+IG, Google locations). */
export function listAccountIdsSharingToken(userId: number, accountId: number): number[] {
  const rows = getDb().prepare(
    `SELECT id FROM connected_accounts WHERE user_id=? AND token_encrypted =
       (SELECT token_encrypted FROM connected_accounts WHERE user_id=? AND id=?)`,
  ).all(userId, userId, accountId) as Row[];
  return rows.map((r) => Number(r.id));
}

function mapPublishJob(row: Row): PublishJob {
  return {
    id: Number(row.id),
    contentItemId: row.content_item_id == null ? null : Number(row.content_item_id),
    accountId: Number(row.account_id),
    channel: String(row.channel) as PublishChannel,
    body: String(row.body),
    mediaUrl: String(row.media_url),
    scheduledAt: String(row.scheduled_at),
    status: String(row.status) as PublishJobStatus,
    externalPostId: String(row.external_post_id),
    error: String(row.error),
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
    publishedAt: String(row.published_at),
    attempts: Number(row.attempts ?? 0),
    mediaId: String(row.media_id ?? ""),
  };
}

export function createPublishJob(
  userId: number,
  input: {
    contentItemId: number | null;
    accountId: number;
    channel: PublishChannel;
    body: string;
    mediaUrl: string;
    scheduledAt: string;
    mediaId?: string;
    status?: "pending_approval" | "approved";
  },
): PublishJob {
  const now = new Date().toISOString();
  const info = getDb()
    .prepare(
      `INSERT INTO publish_jobs
         (user_id, content_item_id, account_id, channel, body, media_url, scheduled_at, status, created_at, updated_at, media_id)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(
      userId,
      input.contentItemId,
      input.accountId,
      input.channel,
      input.body,
      input.mediaUrl,
      input.scheduledAt,
      input.status ?? "pending_approval",
      now,
      now,
      input.mediaId ?? "",
    );
  return getPublishJob(userId, Number(info.lastInsertRowid)) as PublishJob;
}

export function getPublishJob(userId: number, jobId: number): PublishJob | null {
  const row = getDb()
    .prepare("SELECT * FROM publish_jobs WHERE id = ? AND user_id = ?")
    .get(jobId, userId) as Row | undefined;
  return row ? mapPublishJob(row) : null;
}

export function listPublishJobs(userId: number, limit = 50): PublishJob[] {
  const rows = getDb()
    .prepare("SELECT * FROM publish_jobs WHERE user_id = ? ORDER BY id DESC LIMIT ?")
    .all(userId, Math.min(200, Math.max(1, limit))) as Row[];
  return rows.map(mapPublishJob);
}

/** Approved jobs whose time has come, across owners (runner use). */
export function listDuePublishJobs(nowIso: string, limit = 20): (PublishJob & { userId: number })[] {
  const rows = getDb()
    .prepare(
      `SELECT * FROM publish_jobs
       WHERE status = 'approved' AND (scheduled_at = '' OR scheduled_at <= ?)
       ORDER BY id ASC LIMIT ?`,
    )
    .all(nowIso, limit) as Row[];
  return rows.map((row) => ({ ...mapPublishJob(row), userId: Number(row.user_id) }));
}

export function updatePublishJob(
  jobId: number,
  patch: Partial<{
    status: PublishJobStatus;
    externalPostId: string;
    error: string;
    publishedAt: string;
    attempts: number;
    scheduledAt: string;
  }>,
): void {
  const sets: string[] = ["updated_at = ?"];
  const values: unknown[] = [new Date().toISOString()];
  if (patch.status !== undefined) { sets.push("status = ?"); values.push(patch.status); }
  if (patch.externalPostId !== undefined) { sets.push("external_post_id = ?"); values.push(patch.externalPostId); }
  if (patch.error !== undefined) { sets.push("error = ?"); values.push(patch.error); }
  if (patch.publishedAt !== undefined) { sets.push("published_at = ?"); values.push(patch.publishedAt); }
  if (patch.attempts !== undefined) { sets.push("attempts = ?"); values.push(patch.attempts); }
  if (patch.scheduledAt !== undefined) { sets.push("scheduled_at = ?"); values.push(patch.scheduledAt); }
  values.push(jobId);
  getDb().prepare(`UPDATE publish_jobs SET ${sets.join(", ")} WHERE id = ?`).run(...(values as never[]));
}

/** Atomically claim a job so two runners cannot post it twice. */
export function claimPublishJob(jobId: number): boolean {
  const info = getDb()
    .prepare(
      "UPDATE publish_jobs SET status = 'publishing', updated_at = ? WHERE id = ? AND status = 'approved'",
    )
    .run(new Date().toISOString(), jobId);
  return Number(info.changes) > 0;
}


// Uploaded publish photos: stored as blobs, served only via signed expiring
// URLs for the provider to fetch, deleted after a successful post.
export function createPublishMedia(userId: number, id: string, mime: string, data: Buffer): void {
  const now = new Date();
  getDb().prepare(
    "INSERT INTO publish_media (id, user_id, mime, size, data, created_at, expires_at) VALUES (?, ?, ?, ?, ?, ?, ?)",
  ).run(id, userId, mime, data.length, data, now.toISOString(), new Date(now.getTime() + 7 * 24 * 3600_000).toISOString());
}
export function getPublishMedia(id: string): { userId: number; mime: string; data: Buffer; expiresAt: string } | null {
  const row = getDb().prepare("SELECT * FROM publish_media WHERE id = ?").get(id) as Row | undefined;
  if (!row) return null;
  return { userId: Number(row.user_id), mime: String(row.mime), data: Buffer.from(row.data as Uint8Array), expiresAt: String(row.expires_at) };
}
export function deletePublishMedia(id: string): void {
  if (id) getDb().prepare("DELETE FROM publish_media WHERE id = ?").run(id);
}
export function cleanupExpiredPublishMedia(nowIso: string): number {
  // Never delete a photo an active/failed job still needs (retry included).
  const info = getDb().prepare(
    `DELETE FROM publish_media WHERE expires_at <= ?
     AND NOT EXISTS (SELECT 1 FROM publish_jobs
       WHERE publish_jobs.media_id = publish_media.id
         AND publish_jobs.status IN ('pending_approval','approved','publishing','failed'))`,
  ).run(nowIso);
  return Number(info.changes);
}

/**
 * Photos in the salon's media library that automation may use for
 * Instagram: uploaded, unexpired, and not already attached to a job.
 * Oldest first so photos are used before they expire.
 */
export function listAvailablePublishMedia(
  userId: number,
  nowIso: string,
  limit = 50,
): { id: string; createdAt: string; expiresAt: string; mime: string }[] {
  const rows = getDb().prepare(
    `SELECT id, created_at, expires_at, mime FROM publish_media
     WHERE user_id = ? AND expires_at > ?
       AND NOT EXISTS (SELECT 1 FROM publish_jobs
         WHERE publish_jobs.media_id = publish_media.id
           AND publish_jobs.status IN ('pending_approval','approved','publishing','failed'))
     ORDER BY created_at ASC LIMIT ?`,
  ).all(userId, nowIso, Math.min(200, Math.max(1, limit))) as Row[];
  return rows.map((r) => ({
    id: String(r.id),
    createdAt: String(r.created_at),
    expiresAt: String(r.expires_at),
    mime: String(r.mime ?? ""),
  }));
}

export function countAvailablePublishMedia(userId: number, nowIso: string): number {
  return listAvailablePublishMedia(userId, nowIso, 200).length;
}

/** Keep an attached photo alive until after its scheduled post. */
export function extendPublishMediaExpiry(mediaId: string, expiresAtIso: string): void {
  if (!mediaId) return;
  getDb().prepare(
    "UPDATE publish_media SET expires_at = ? WHERE id = ? AND expires_at < ?",
  ).run(expiresAtIso, mediaId, expiresAtIso);
}
/** Jobs stuck in publishing may already be live; never blind-retry them. */
export function reclaimStuckPublishJobs(cutoffIso: string): number {
  const info = getDb().prepare(
    "UPDATE publish_jobs SET status = 'uncertain', error = 'The runner stopped mid-post; the post may already be live. Check the channel before retrying.', updated_at = ? WHERE status = 'publishing' AND updated_at <= ?",
  ).run(new Date().toISOString(), cutoffIso);
  return Number(info.changes);
}


export type WeeklyAutomationStatus =
  | ""
  | "generating"
  | "queued"
  | "quota_reached"
  | "no_channel"
  | "instagram_needs_photo"
  | "generation_failed";

export interface AutomationRule {
  enabled: boolean;
  autoApprove: boolean;
  hour: number;
  confirmLeadHours: number;
  timeZone: string;
  consentAt: string;
  /** Connected-account ids automation posts to; [] = all connected. */
  defaultAccountIds: number[];
  /** Start date (YYYY-MM-DD, salon tz) of the last auto-generated week. */
  lastWeeklyKey: string;
  lastWeeklyStatus: WeeklyAutomationStatus;
  lastWeeklyAt: string;
  lastWeeklyQueued: number;
  lastWeeklyIgSkipped: number;
}

export type AutomationRuleInput = Pick<
  AutomationRule,
  "enabled" | "autoApprove" | "hour" | "confirmLeadHours" | "timeZone" | "consentAt" | "defaultAccountIds"
>;

function parseAccountIds(value: unknown): number[] {
  if (typeof value !== "string") return [];
  try {
    const parsed = JSON.parse(value) as unknown;
    if (!Array.isArray(parsed)) return [];
    return [...new Set(parsed.filter((v): v is number => Number.isInteger(v) && v > 0))].slice(0, 20);
  } catch {
    return [];
  }
}

export function getAutomationRule(userId: number): AutomationRule {
  const row = getDb().prepare("SELECT * FROM automation_rules WHERE user_id = ?").get(userId) as Row | undefined;
  if (!row) {
    return {
      enabled: false, autoApprove: false, hour: 10, confirmLeadHours: 2,
      timeZone: "", consentAt: "", defaultAccountIds: [],
      lastWeeklyKey: "", lastWeeklyStatus: "", lastWeeklyAt: "",
      lastWeeklyQueued: 0, lastWeeklyIgSkipped: 0,
    };
  }
  return {
    enabled: Number(row.enabled) === 1,
    autoApprove: Number(row.auto_approve) === 1,
    hour: Number(row.hour),
    confirmLeadHours: Number(row.confirm_lead_hours ?? 2),
    timeZone: String(row.time_zone ?? ""),
    consentAt: String(row.consent_at ?? ""),
    defaultAccountIds: parseAccountIds(row.default_account_ids),
    lastWeeklyKey: String(row.last_weekly_key ?? ""),
    lastWeeklyStatus: String(row.last_weekly_status ?? "") as WeeklyAutomationStatus,
    lastWeeklyAt: String(row.last_weekly_at ?? ""),
    lastWeeklyQueued: Number(row.last_weekly_queued ?? 0),
    lastWeeklyIgSkipped: Number(row.last_weekly_ig_skipped ?? 0),
  };
}

export function setAutomationRule(userId: number, rule: AutomationRuleInput): AutomationRule {
  const leadRaw = Number(rule.confirmLeadHours);
  const lead = Number.isFinite(leadRaw) ? Math.min(72, Math.max(0, Math.floor(leadRaw))) : 2;
  const hourRaw = Number(rule.hour);
  const hour = Number.isFinite(hourRaw) ? Math.min(23, Math.max(0, Math.floor(hourRaw))) : 10;
  const tz = /^[A-Za-z_]+\/[A-Za-z_+-]+$/.test(rule.timeZone ?? "") ? rule.timeZone : "";
  const accountIds = parseAccountIds(JSON.stringify(rule.defaultAccountIds ?? []));
  // Weekly bookkeeping columns are intentionally untouched on conflict:
  // saving settings must never reset the no-duplicate-week guard.
  getDb().prepare(`INSERT INTO automation_rules (user_id, enabled, auto_approve, hour, confirm_lead_hours, time_zone, consent_at, default_account_ids, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT(user_id) DO UPDATE SET enabled=excluded.enabled, auto_approve=excluded.auto_approve, hour=excluded.hour, confirm_lead_hours=excluded.confirm_lead_hours, time_zone=excluded.time_zone, consent_at=CASE WHEN excluded.consent_at != '' THEN excluded.consent_at ELSE automation_rules.consent_at END, default_account_ids=excluded.default_account_ids, updated_at=excluded.updated_at`)
    .run(userId, rule.enabled ? 1 : 0, rule.autoApprove ? 1 : 0, hour, lead, tz, rule.consentAt ?? "", JSON.stringify(accountIds), new Date().toISOString());
  return getAutomationRule(userId);
}

/** Owners whose automation may auto-generate: on + consent + real account. */
export function listAutomationUserIds(limit = 50): number[] {
  const rows = getDb().prepare(
    `SELECT r.user_id AS user_id FROM automation_rules r
     JOIN users u ON u.id = r.user_id
     WHERE r.enabled = 1 AND r.consent_at != '' AND u.is_guest = 0
     ORDER BY COALESCE(r.last_weekly_at,'') ASC, r.user_id ASC LIMIT ?`,
  ).all(Math.min(200, Math.max(1, limit))) as Row[];
  return rows.map((r) => Number(r.user_id));
}

/**
 * Atomically claim this week's generation (compare-and-swap on the weekly
 * bookkeeping the caller read), so overlapping cron runs cannot generate
 * or queue the same week twice. Returns false when another run won.
 */
export function claimWeeklyGeneration(
  userId: number,
  weekKey: string,
  expected: Pick<AutomationRule, "lastWeeklyKey" | "lastWeeklyStatus" | "lastWeeklyAt">,
  nowIso: string,
): boolean {
  const info = getDb().prepare(
    `UPDATE automation_rules
     SET last_weekly_key = ?, last_weekly_status = 'generating',
         last_weekly_at = ?, last_weekly_queued = 0, last_weekly_ig_skipped = 0
     WHERE user_id = ? AND enabled = 1 AND consent_at != ''
       AND last_weekly_key = ? AND last_weekly_status = ? AND last_weekly_at = ?`,
  ).run(weekKey, nowIso, userId, expected.lastWeeklyKey, expected.lastWeeklyStatus, expected.lastWeeklyAt);
  return Number(info.changes) > 0;
}

/** Record the weekly outcome Settings shows; key '' releases the claim. */
export function recordWeeklyResult(
  userId: number,
  result: {
    key: string;
    status: WeeklyAutomationStatus;
    queued: number;
    igSkipped: number;
    at: string;
  },
): void {
  getDb().prepare(
    `UPDATE automation_rules
     SET last_weekly_key = ?, last_weekly_status = ?, last_weekly_at = ?,
         last_weekly_queued = ?, last_weekly_ig_skipped = ?
     WHERE user_id = ?`,
  ).run(result.key, result.status, result.at, result.queued, result.igSkipped, userId);
}
export function approveAllPendingJobs(userId: number): number {
  const info = getDb().prepare("UPDATE publish_jobs SET status='approved', updated_at=? WHERE user_id=? AND status='pending_approval'")
    .run(new Date().toISOString(), userId);
  if (Number(info.changes) > 0) recordFunnelEvent(userId, "publish_approved");
  return Number(info.changes);
}
export function hasPublishJobFor(userId: number, contentItemId: number, accountId: number): boolean {
  const row = getDb().prepare("SELECT id FROM publish_jobs WHERE user_id=? AND content_item_id=? AND account_id=? AND status IN ('pending_approval','approved','publishing','published')")
    .get(userId, contentItemId, accountId) as Row | undefined;
  return Boolean(row);
}


export function listJobsNeedingConfirm(nowIso: string, horizonIso: string): (PublishJob & { userId: number })[] {
  const rows = getDb().prepare(
    `SELECT * FROM publish_jobs WHERE status='pending_approval' AND confirm_sent_at=''
     AND scheduled_at != '' AND scheduled_at > ? AND scheduled_at <= ? ORDER BY scheduled_at ASC, id ASC LIMIT 100`,
  ).all(nowIso, horizonIso) as Row[];
  return rows.map((row) => ({ ...mapPublishJob(row), userId: Number(row.user_id) }));
}
export function markConfirmSent(jobId: number): void {
  getDb().prepare("UPDATE publish_jobs SET confirm_sent_at=? WHERE id=?").run(new Date().toISOString(), jobId);
}

export function getDbJobOwner(jobId: number): number | null {
  const row = getDb().prepare("SELECT user_id FROM publish_jobs WHERE id = ?").get(jobId) as Row | undefined;
  return row ? Number(row.user_id) : null;
}
