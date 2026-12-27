import { createHash, randomBytes } from "node:crypto";
import { clampDiscountPercent, discountCodeFor, mergeImportedConsent, normalizeEmail, normalizeUsPhone, overallConsentStatus, slugifySalon } from "./consent.ts";
import {
  LEAD_MAX_TOUCHES,
  isLeadChannel,
  leadDedupeKey,
  leadNextDueDate,
  type Lead,
  type LeadChannel,
  type LeadStatus,
} from "./leadRescue.ts";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { entitlementsFor, monthlyLimit, referralBonusFor } from "./plans.ts";
import { isSessionIdle, shouldTouchSession } from "./session.ts";
import { trialEmailHash } from "./trial.ts";
import { RESCUE_BUCKETS, rescueBucketFor, type RescueBucket } from "./januaryRescue.ts";
import { REVIEW_ASK_COOLDOWN_DAYS } from "./rescueFollowUp.ts";
import { todayIso } from "./dates.ts";
import {
  DEFAULT_LOYALTY,
  pointsForVisit,
  type LoyaltySettings,
} from "./loyalty.ts";
import type {
  ContentFeedback,
  ContentItem,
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
      canonical_email_hash TEXT NOT NULL DEFAULT '',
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
    CREATE TABLE IF NOT EXISTS leads (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      name TEXT NOT NULL,
      channel TEXT NOT NULL,
      contact TEXT NOT NULL DEFAULT '',
      service TEXT NOT NULL DEFAULT '',
      price_text TEXT NOT NULL DEFAULT '',
      open_times TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'open',
      touches INTEGER NOT NULL DEFAULT 0,
      asked_date TEXT NOT NULL,
      next_due_date TEXT NOT NULL DEFAULT '',
      last_touched_date TEXT NOT NULL DEFAULT '',
      dedupe_key TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_leads_user_status ON leads(user_id, status, next_due_date);
    CREATE INDEX IF NOT EXISTS idx_leads_user_dedupe ON leads(user_id, dedupe_key);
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
    CREATE TABLE IF NOT EXISTS quota_history (
      email_hash TEXT NOT NULL,
      month TEXT NOT NULL,
      used INTEGER NOT NULL DEFAULT 0,
      PRIMARY KEY (email_hash, month)
    );
    CREATE TABLE IF NOT EXISTS referral_history (
      email_hash TEXT PRIMARY KEY,
      first_earned_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS ai_daily_usage (
      day TEXT PRIMARY KEY,
      calls INTEGER NOT NULL DEFAULT 0,
      free_calls INTEGER NOT NULL DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS rate_buckets (
      key TEXT PRIMARY KEY,
      count INTEGER NOT NULL DEFAULT 0,
      reset_at INTEGER NOT NULL DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS app_secrets (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS outcome_events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      kind TEXT NOT NULL,
      source TEXT NOT NULL DEFAULT '',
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
    CREATE TABLE IF NOT EXISTS consent_events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      client_id INTEGER,
      domain TEXT NOT NULL,
      action TEXT NOT NULL,
      channel TEXT NOT NULL DEFAULT '',
      subject TEXT NOT NULL DEFAULT '',
      source TEXT NOT NULL DEFAULT '',
      detail TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_consent_events_user
      ON consent_events(user_id, domain, id DESC);
    CREATE TABLE IF NOT EXISTS checkout_reservations (
      id TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      plan TEXT NOT NULL,
      price_id TEXT NOT NULL,
      trial_days INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'active',
      stripe_customer_id TEXT NOT NULL DEFAULT '',
      stripe_session_id TEXT NOT NULL DEFAULT '',
      expires_at TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE UNIQUE INDEX IF NOT EXISTS idx_checkout_reservation_active
      ON checkout_reservations(user_id) WHERE status = 'active';
    CREATE INDEX IF NOT EXISTS idx_checkout_reservation_session
      ON checkout_reservations(stripe_session_id) WHERE stripe_session_id != '';
    CREATE TABLE IF NOT EXISTS campaign_links (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      code TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL DEFAULT '',
      source TEXT NOT NULL DEFAULT 'other',
      destination_url TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_campaign_links_user
      ON campaign_links(user_id, id DESC);
    CREATE TABLE IF NOT EXISTS attribution_events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      link_id INTEGER NOT NULL REFERENCES campaign_links(id) ON DELETE CASCADE,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      kind TEXT NOT NULL,
      metric_source TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_attribution_link
      ON attribution_events(link_id, kind);
  `);

  const outcomeColumns = db.prepare("PRAGMA table_info(outcome_events)").all() as Row[];
  if (!outcomeColumns.some((col) => col.name === "source")) {
    db.exec("ALTER TABLE outcome_events ADD COLUMN source TEXT NOT NULL DEFAULT '';");
  }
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
  // P0c: publish lease/fencing + IG container resume state.
  for (const [name, decl] of [
    ["provider_creation_id", "TEXT NOT NULL DEFAULT ''"],
    ["publish_phase", "TEXT NOT NULL DEFAULT ''"],
    ["lease_token", "TEXT NOT NULL DEFAULT ''"],
    ["lease_expires_at", "TEXT NOT NULL DEFAULT ''"],
  ] as [string, string][]) {
    if (!jobColumns.some((col) => col.name === name)) {
      db.exec(`ALTER TABLE publish_jobs ADD COLUMN ${name} ${decl};`);
    }
  }
  // P0c: OAuth grant grouping + pending channel selection.
  const accountColumns = db.prepare("PRAGMA table_info(connected_accounts)").all() as Row[];
  for (const [name, decl] of [
    ["grant_id", "TEXT NOT NULL DEFAULT ''"],
    ["token_fp", "TEXT NOT NULL DEFAULT ''"],
    ["selection_expires_at", "TEXT NOT NULL DEFAULT ''"],
  ] as [string, string][]) {
    if (!accountColumns.some((col) => col.name === name)) {
      db.exec(`ALTER TABLE connected_accounts ADD COLUMN ${name} ${decl};`);
    }
  }
  db.exec(
    "CREATE INDEX IF NOT EXISTS idx_connected_accounts_grant ON connected_accounts(user_id, grant_id);",
  );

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
  if (!userColumns.some((col) => col.name === "billing_past_due_since")) {
    db.exec(
      "ALTER TABLE users ADD COLUMN billing_past_due_since INTEGER NOT NULL DEFAULT 0;",
    );
  }
  if (!userColumns.some((col) => col.name === "stripe_charge_id")) {
    db.exec(
      "ALTER TABLE users ADD COLUMN stripe_charge_id TEXT NOT NULL DEFAULT '';",
    );
  }
  if (!userColumns.some((col) => col.name === "canonical_email_hash")) {
    db.exec(
      "ALTER TABLE users ADD COLUMN canonical_email_hash TEXT NOT NULL DEFAULT '';",
    );
  }
  // Canonicalization grew (Proton dots/domains, Yahoo disposable): refresh
  // stored hashes for those inboxes so old rows match new aliases.
  const recanon = db.prepare(
    `SELECT id, email, canonical_email_hash FROM users
     WHERE email LIKE '%@proton.me' OR email LIKE '%@protonmail.com'
        OR email LIKE '%@pm.me' OR email LIKE '%@yahoo.com'
        OR email LIKE '%@ymail.com'`,
  ).all() as Row[];
  if (recanon.length) {
    const setHash2 = db.prepare("UPDATE users SET canonical_email_hash = ? WHERE id = ?");
    for (const row of recanon) {
      const hash = trialEmailHash(String(row.email));
      if (hash !== String(row.canonical_email_hash)) setHash2.run(hash, Number(row.id));
    }
  }
  // Backfill inbox identity hashes (plus-tag/Gmail-dot aliases collapse).
  // Only empty rows are touched, so steady-state startup is one indexed probe.
  const unhashed = db
    .prepare("SELECT id, email FROM users WHERE canonical_email_hash = ''")
    .all() as Row[];
  if (unhashed.length) {
    const setHash = db.prepare(
      "UPDATE users SET canonical_email_hash = ? WHERE id = ?",
    );
    for (const row of unhashed) {
      setHash.run(trialEmailHash(String(row.email)), Number(row.id));
    }
  }
  db.exec(
    "CREATE INDEX IF NOT EXISTS idx_users_canonical_email_hash ON users(canonical_email_hash, is_guest, id);",
  );
  const aiUsageColumns = db.prepare("PRAGMA table_info(ai_daily_usage)").all() as Row[];
  if (!aiUsageColumns.some((col) => col.name === "free_calls")) {
    db.exec("ALTER TABLE ai_daily_usage ADD COLUMN free_calls INTEGER NOT NULL DEFAULT 0;");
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
  // Brand memory: real price list + opening hours, entered once by owner.
  // Structured real address (legacy `city` stays derived "City, ST").
  for (const [name, decl] of [
    ["price_list", "TEXT NOT NULL DEFAULT ''"],
    ["hours", "TEXT NOT NULL DEFAULT ''"],
    ["address_line", "TEXT NOT NULL DEFAULT ''"],
    ["city_name", "TEXT NOT NULL DEFAULT ''"],
    ["state_code", "TEXT NOT NULL DEFAULT ''"],
    ["postal_code", "TEXT NOT NULL DEFAULT ''"],
    ["country_code", "TEXT NOT NULL DEFAULT ''"],
    ["latitude", "REAL"],
    ["longitude", "REAL"],
    ["address_source", "TEXT NOT NULL DEFAULT ''"],
  ] as [string, string][]) {
    if (!profileColumns.some((col) => col.name === name)) {
      db.exec(`ALTER TABLE profiles ADD COLUMN ${name} ${decl};`);
    }
  }
  // Client-consent join offer: public per-salon page + consent record.
  const joinProfileColumns: [string, string][] = [
    ["join_slug", "TEXT NOT NULL DEFAULT ''"],
    ["join_discount_percent", "INTEGER NOT NULL DEFAULT 10"],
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
    ["consent_sms_at", "TEXT NOT NULL DEFAULT ''"],
    ["consent_email_at", "TEXT NOT NULL DEFAULT ''"],
    ["unsubscribe_token_hash", "TEXT NOT NULL DEFAULT ''"],
    ["review_asked_at", "TEXT NOT NULL DEFAULT ''"],
    ["follow_up_sent_at", "TEXT NOT NULL DEFAULT ''"],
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
  // Loyalty points card: settings on the profile, card token HASH on the
  // client (raw token shown once, never stored), append-only ledger.
  const loyaltyProfileColumns: [string, string][] = [
    ["loyalty_enabled", "INTEGER NOT NULL DEFAULT 0"],
    ["loyalty_points_per_visit", "INTEGER NOT NULL DEFAULT 1"],
    ["loyalty_reward_threshold", "INTEGER NOT NULL DEFAULT 8"],
    ["loyalty_reward_perk", "TEXT NOT NULL DEFAULT 'Free accent nail with your next set'"],
    ["loyalty_double_days", "TEXT NOT NULL DEFAULT '2,3,4'"],
    ["loyalty_double_until_hour", "INTEGER NOT NULL DEFAULT 12"],
  ];
  for (const [name, decl] of loyaltyProfileColumns) {
    if (!profileColumns.some((col) => col.name === name)) {
      db.exec(`ALTER TABLE profiles ADD COLUMN ${name} ${decl};`);
    }
  }
  if (!clientColumns.some((col) => col.name === "loyalty_card_token_hash")) {
    db.exec("ALTER TABLE clients ADD COLUMN loyalty_card_token_hash TEXT NOT NULL DEFAULT '';");
  }
  db.exec(`
    CREATE TABLE IF NOT EXISTS loyalty_events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      client_id INTEGER NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
      kind TEXT NOT NULL,
      points INTEGER NOT NULL,
      balance_after INTEGER NOT NULL,
      event_key TEXT NOT NULL DEFAULT '',
      source TEXT NOT NULL DEFAULT '',
      local_date TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_loyalty_events_client
      ON loyalty_events(user_id, client_id, id DESC);
    CREATE UNIQUE INDEX IF NOT EXISTS idx_loyalty_events_key
      ON loyalty_events(user_id, client_id, event_key) WHERE event_key != '';
    CREATE UNIQUE INDEX IF NOT EXISTS idx_clients_loyalty_card_hash
      ON clients(loyalty_card_token_hash) WHERE loyalty_card_token_hash != '';
  `);
  // Ledger rows are never edited: a correction is a new event, not an
  // UPDATE. (Erasure still cascades from client/account deletion.)
  db.exec(`
    CREATE TRIGGER IF NOT EXISTS loyalty_events_no_update
    BEFORE UPDATE ON loyalty_events
    BEGIN SELECT RAISE(ABORT, 'loyalty_events is append-only'); END;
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

function seedQuotaHistory(userId: number, email: string): void {
  const month = new Date().toISOString().slice(0, 7);
  const hash = trialEmailHash(email);
  // Free quota is one pool per canonical inbox: aliases of the same inbox
  // (owner+1@, o.w.n.e.r@googlemail.com) share the pool instead of each
  // minting a fresh free allowance. Seed from the shared ledger AND any
  // live sibling account's usage, whichever is higher.
  const row = getDb().prepare("SELECT used FROM quota_history WHERE email_hash=? AND month=?").get(hash, month) as Row|undefined;
  const sibling = getDb().prepare(
    "SELECT COALESCE(MAX(u.count),0) AS used FROM usage u JOIN users usr ON usr.id=u.user_id WHERE usr.canonical_email_hash=? AND usr.is_guest=0 AND u.month=?",
  ).get(hash, month) as Row|undefined;
  const used = Math.max(Number(row?.used ?? 0), Number(sibling?.used ?? 0));
  if (used > 0) {
    getDb().prepare("INSERT INTO quota_history(email_hash,month,used) VALUES(?,?,?) ON CONFLICT(email_hash,month) DO UPDATE SET used=MAX(used,excluded.used)").run(hash, month, used);
    getDb().prepare("INSERT INTO usage(user_id,month,count) VALUES(?,?,?) ON CONFLICT(user_id,month) DO UPDATE SET count=MAX(count,excluded.count)").run(userId, month, used);
  }
}
export function aiDailyCallsToday(): number {
  const day = new Date().toISOString().slice(0, 10);
  const row = getDb().prepare("SELECT calls FROM ai_daily_usage WHERE day=?").get(day) as Row | undefined;
  return row ? Number(row.calls) : 0;
}
/** Free-tier share of the daily AI budget; the rest is reserved for paid
 * salons so a free-account flood can never starve paying customers. */
export const AI_FREE_SHARE = 0.6;
export function claimAiDailyCall(limit:number, freeTier=false):boolean{
 const db=getDb(); const day=new Date().toISOString().slice(0,10);
 db.exec("BEGIN IMMEDIATE"); try{
  const row=db.prepare("SELECT calls, free_calls FROM ai_daily_usage WHERE day=?").get(day) as Row|undefined;
  const calls=row?Number(row.calls):0;
  const freeCalls=row?Number(row.free_calls):0;
  if(calls>=limit){db.exec("ROLLBACK");return false;}
  if(freeTier && freeCalls>=Math.floor(limit*AI_FREE_SHARE)){db.exec("ROLLBACK");return false;}
  db.prepare("INSERT INTO ai_daily_usage(day,calls,free_calls) VALUES(?,1,?) ON CONFLICT(day) DO UPDATE SET calls=calls+1, free_calls=free_calls+excluded.free_calls").run(day, freeTier?1:0);
  db.prepare("DELETE FROM ai_daily_usage WHERE day < date(?, '-7 days')").run(day);
  db.exec("COMMIT"); return true;
 }catch(e){try{db.exec("ROLLBACK")}catch{} throw e;}
}
/**
 * Durable fixed-window rate limit for abuse-prone free paths (signup,
 * demo, rebook AI, outbound email). Unlike the in-memory limiter it
 * survives restart/deploy, so rebooting never resets an attacker's cap.
 * Returns true when the call is allowed.
 */
export function claimDurableRate(key: string, limit: number, windowMs: number): boolean {
  const db = getDb();
  const now = Date.now();
  db.exec("BEGIN IMMEDIATE");
  try {
    const row = db.prepare("SELECT count, reset_at FROM rate_buckets WHERE key = ?").get(key) as Row | undefined;
    if (!row || Number(row.reset_at) <= now) {
      db.prepare("INSERT INTO rate_buckets(key,count,reset_at) VALUES(?,1,?) ON CONFLICT(key) DO UPDATE SET count=1, reset_at=excluded.reset_at")
        .run(key, now + windowMs);
      db.prepare("DELETE FROM rate_buckets WHERE reset_at <= ?").run(now - 7 * 24 * 60 * 60 * 1000);
      db.exec("COMMIT");
      return limit >= 1;
    }
    if (Number(row.count) >= limit) {
      db.exec("ROLLBACK");
      return false;
    }
    db.prepare("UPDATE rate_buckets SET count = count + 1 WHERE key = ?").run(key);
    db.exec("COMMIT");
    return true;
  } catch (e) {
    try { db.exec("ROLLBACK"); } catch { /* ignore */ }
    throw e;
  }
}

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
      "INSERT INTO users (email, password_hash, plan, is_guest, email_verified_at, created_at, referred_by, canonical_email_hash) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
    )
    .run(email, passwordHash, plan, isGuest ? 1 : 0, isGuest ? now : "", now, referredBy, trialEmailHash(email));
  const id = Number(info.lastInsertRowid);
  if (!isGuest) seedQuotaHistory(id,email);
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
export function convertGuestUser(userId: number, email: string, passwordHash: string, referredBy = 0): User | null {
  const info = getDb().prepare("UPDATE users SET email=?, password_hash=?, plan='free', is_guest=0, email_verified_at='', referred_by=?, canonical_email_hash=? WHERE id=? AND is_guest=1")
    .run(email, passwordHash, referredBy, trialEmailHash(email), userId);
  if (Number(info.changes) === 0) return null;
  // A leaked/shared demo session must not become a full-account session.
  getDb().prepare("DELETE FROM sessions WHERE user_id = ?").run(userId);
  // Demo limit (20) is higher than Free (7): never convert into a locked
  // account. Reset this month's usage so the new owner starts fresh.
  const month = new Date().toISOString().slice(0, 7);
  getDb().prepare("DELETE FROM usage WHERE user_id = ? AND month = ?").run(userId, month);
  seedQuotaHistory(userId,email);
  recordFunnelEvent(userId, "signup");
  return getUserById(userId);
}
export function deleteUser(userId: number): void {
  const db = getDb();
  const user = db.prepare("SELECT email, referred_by, is_guest FROM users WHERE id = ?").get(userId) as Row | undefined;
  db.exec("BEGIN IMMEDIATE");
  try {
    // consent_events and waitlist have no FK cascade by design (ledger /
    // pre-account signup), so account deletion must remove them explicitly.
    // trial_history keeps only a one-way email hash to prevent repeat trials;
    // that retention is disclosed in the privacy policy.
    db.prepare("DELETE FROM consent_events WHERE user_id = ?").run(userId);
    if (user?.email) {
      db.prepare("DELETE FROM waitlist WHERE email = ? COLLATE NOCASE").run(String(user.email));
    }
    if (user?.email && !Number(user.is_guest)) {
      const month = new Date().toISOString().slice(0,7);
      const usage = db.prepare("SELECT count FROM usage WHERE user_id=? AND month=?").get(userId,month) as Row|undefined;
      if (usage && Number(usage.count)>0) db.prepare("INSERT INTO quota_history(email_hash,month,used) VALUES(?,?,?) ON CONFLICT(email_hash,month) DO UPDATE SET used=MAX(used,excluded.used)").run(trialEmailHash(String(user.email)),month,Number(usage.count));
      if (Number(user.referred_by)>0) db.prepare("INSERT OR IGNORE INTO referral_history(email_hash,first_earned_at) VALUES(?,?)").run(trialEmailHash(String(user.email)),new Date().toISOString());
    }
    db.prepare("DELETE FROM users WHERE id = ?").run(userId);
    db.exec("COMMIT");
  } catch (error) {
    try { db.exec("ROLLBACK"); } catch { /* ignore */ }
    throw error;
  }
}

/**
 * Complete owner data export (safe columns only): no password hash, session
 * tokens, OAuth tokens, confirm/unsubscribe tokens, or media blobs.
 */
export function exportUserData(userId: number) {
  const db = getDb();
  const rows = (sql: string, ...args: (string | number)[]) =>
    db.prepare(sql).all(...args) as Row[];
  const one = (sql: string, ...args: (string | number)[]) =>
    (db.prepare(sql).get(...args) as Row | undefined) ?? null;
  const account = one(
    `SELECT id, email, plan, is_guest, stripe_customer_id, stripe_subscription_id,
            email_verified_at, trial_used_at, referred_by, created_at
     FROM users WHERE id = ?`,
    userId,
  );
  const email = String(account?.email ?? "");
  return {
    account,
    profile: one("SELECT * FROM profiles WHERE user_id = ?", userId),
    content: rows("SELECT * FROM content_items WHERE user_id = ? ORDER BY id ASC", userId),
    clients: rows(
      `SELECT id, user_id, name, phone, email, service, last_visit, cycle_days,
              last_contacted_at, created_at, consent_status, consent_source,
              consent_at, consent_confirmed_at, discount_code, consent_sms,
              consent_email, consent_sms_at, consent_email_at
       FROM clients WHERE user_id = ? ORDER BY id ASC`,
      userId,
    ),
    usage: rows("SELECT month, count FROM usage WHERE user_id = ? ORDER BY month ASC", userId),
    connectedAccounts: rows(
      `SELECT id, provider, channel, external_id, display_name, scopes, status,
              grant_id, created_at, updated_at, selection_expires_at
       FROM connected_accounts WHERE user_id = ? ORDER BY id ASC`,
      userId,
    ),
    publishJobs: rows(
      `SELECT id, user_id, content_item_id, account_id, channel, body, media_url,
              scheduled_at, status, external_post_id, error, created_at, updated_at,
              published_at, attempts, media_id
       FROM publish_jobs WHERE user_id = ? ORDER BY id ASC`,
      userId,
    ),
    publishMedia: rows(
      "SELECT id, mime, size, created_at, expires_at FROM publish_media WHERE user_id = ? ORDER BY created_at ASC",
      userId,
    ),
    automationRule: one("SELECT * FROM automation_rules WHERE user_id = ?", userId),
    leads: rows(
      `SELECT id, user_id, name, channel, contact, service, price_text,
              open_times, status, touches, asked_date, next_due_date,
              last_touched_date, created_at, updated_at
       FROM leads WHERE user_id = ? ORDER BY id ASC`,
      userId,
    ),
    outcomeEvents: rows("SELECT * FROM outcome_events WHERE user_id = ? ORDER BY id ASC", userId),
    funnelEvents: rows("SELECT * FROM funnel_events WHERE user_id = ? ORDER BY id ASC", userId),
    consentEvents: rows("SELECT * FROM consent_events WHERE user_id = ? ORDER BY id ASC", userId),
    loyaltyEvents: rows(
      `SELECT id, client_id, kind, points, balance_after, source, local_date, created_at
       FROM loyalty_events WHERE user_id = ? ORDER BY id ASC`,
      userId,
    ),
    checkoutReservations: rows(
      "SELECT * FROM checkout_reservations WHERE user_id = ? ORDER BY created_at ASC",
      userId,
    ),
    campaignLinks: rows("SELECT * FROM campaign_links WHERE user_id = ? ORDER BY id ASC", userId),
    attributionEvents: rows(
      "SELECT * FROM attribution_events WHERE user_id = ? ORDER BY id ASC",
      userId,
    ),
    waitlist: email
      ? rows("SELECT email, salon_name, city, created_at FROM waitlist WHERE email = ? COLLATE NOCASE", email)
      : [],
    referrals: {
      referredByUserId: Number(account?.referred_by ?? 0),
      referredAccountCount: Number(
        (one("SELECT COUNT(*) AS n FROM users WHERE referred_by = ?", userId)?.n) ?? 0,
      ),
    },
  };
}

export function updatePassword(userId: number, passwordHash: string): void {
  const db = getDb();
  db.exec("BEGIN IMMEDIATE");
  try {
    db.prepare("UPDATE users SET password_hash = ? WHERE id = ?").run(passwordHash, userId);
    // A password change kills every sibling reset/verification link: an
    // older emailed link must never resurrect access after the change.
    db.prepare("DELETE FROM password_resets WHERE user_id = ?").run(userId);
    db.prepare("DELETE FROM email_verifications WHERE user_id = ?").run(userId);
    db.exec("COMMIT");
  } catch (error) {
    try { db.exec("ROLLBACK"); } catch { /* ignore */ }
    throw error;
  }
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
  const db=getDb();
  db.prepare("INSERT INTO sessions (token, user_id, expires_at, last_seen_at) VALUES (?, ?, ?, ?)").run(tokenHash,userId,expiresAt,new Date().toISOString());
  // Cap concurrent sessions (shared-account / stolen-cookie containment):
  // keep newest 5 by last_seen_at.
  db.prepare(`DELETE FROM sessions WHERE user_id=? AND token NOT IN (SELECT token FROM sessions WHERE user_id=? ORDER BY last_seen_at DESC, token DESC LIMIT 5)`).run(userId,userId);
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
    priceList: String(row.price_list ?? ""),
    hours: String(row.hours ?? ""),
    addressLine: String(row.address_line ?? ""),
    cityName: String(row.city_name ?? ""),
    stateCode: String(row.state_code ?? ""),
    postalCode: String(row.postal_code ?? ""),
    countryCode: String(row.country_code ?? ""),
    latitude: row.latitude === null || row.latitude === undefined ? null : Number(row.latitude),
    longitude: row.longitude === null || row.longitude === undefined ? null : Number(row.longitude),
    addressSource: (["osm", "manual"].includes(String(row.address_source ?? ""))
      ? String(row.address_source)
      : "") as Profile["addressSource"],
    updatedAt: String(row.updated_at),
  };
}

export type ProfileFields = Omit<Profile, "userId" | "updatedAt">;

export function updateProfile(userId: number, fields: ProfileFields): void {
  ensureProfile(userId);
  // Address fields are optional in ProfileFields: a caller that does not
  // mention them (older inline saves) must not wipe the stored address.
  const existing = getProfile(userId);
  const address = {
    addressLine: fields.addressLine ?? existing.addressLine ?? "",
    cityName: fields.cityName ?? existing.cityName ?? "",
    stateCode: fields.stateCode ?? existing.stateCode ?? "",
    postalCode: fields.postalCode ?? existing.postalCode ?? "",
    countryCode: fields.countryCode ?? existing.countryCode ?? "",
    latitude: fields.latitude !== undefined ? fields.latitude : (existing.latitude ?? null),
    longitude: fields.longitude !== undefined ? fields.longitude : (existing.longitude ?? null),
    addressSource: fields.addressSource ?? existing.addressSource ?? "",
  };
  getDb()
    .prepare(
      `UPDATE profiles SET
        salon_name = ?, city = ?, services = ?, specialties = ?, tone = ?,
        booking_link = ?, review_link = ?, audience = ?, offer = ?,
        price_list = ?, hours = ?,
        address_line = ?, city_name = ?, state_code = ?, postal_code = ?,
        country_code = ?, latitude = ?, longitude = ?, address_source = ?,
        updated_at = ?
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
      fields.priceList ?? "",
      fields.hours ?? "",
      address.addressLine,
      address.cityName,
      address.stateCode,
      address.postalCode,
      address.countryCode,
      address.latitude,
      address.longitude,
      address.addressSource,
      new Date().toISOString(),
      userId,
    );
}

// ---------- Usage ----------

export function getUsage(userId: number, month: string): number {
  const db = getDb();
  const row = db
    .prepare("SELECT count FROM usage WHERE user_id = ? AND month = ?")
    .get(userId, month) as Row | undefined;
  const own = row ? Number(row.count) : 0;
  // Non-guest accounts sharing one canonical inbox share one usage pool,
  // so alias accounts cannot multiply the free allowance. The shared
  // ledger (quota_history) is incremented on every generation.
  const user = db
    .prepare("SELECT canonical_email_hash, is_guest FROM users WHERE id = ?")
    .get(userId) as Row | undefined;
  if (!user || Number(user.is_guest) === 1 || !String(user.canonical_email_hash)) {
    return own;
  }
  const shared = db
    .prepare("SELECT used FROM quota_history WHERE email_hash = ? AND month = ?")
    .get(String(user.canonical_email_hash), month) as Row | undefined;
  return Math.max(own, shared ? Number(shared.used) : 0);
}

export function incrementUsage(userId: number, month: string): number {
  const db = getDb();
  const row = db
    .prepare(
      `INSERT INTO usage (user_id, month, count) VALUES (?, ?, 1)
       ON CONFLICT(user_id, month) DO UPDATE SET count = count + 1
       RETURNING count`,
    )
    .get(userId, month) as Row;
  const user = db
    .prepare("SELECT canonical_email_hash, is_guest FROM users WHERE id = ?")
    .get(userId) as Row | undefined;
  if (user && Number(user.is_guest) === 0 && String(user.canonical_email_hash)) {
    // Shared pool ledger: starts from at least this account's own count
    // (pre-existing usage before this ledger existed), then +1 per use.
    db.prepare(
      `INSERT INTO quota_history (email_hash, month, used) VALUES (?, ?, ?)
       ON CONFLICT(email_hash, month) DO UPDATE SET used = MAX(used, excluded.used - 1) + 1`,
    ).run(String(user.canonical_email_hash), month, Number(row.count));
  }
  return getUsage(userId, month);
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
    if (getUsage(userId, month) >= limit) {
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
  db.exec("BEGIN IMMEDIATE");
  try {
    const now = new Date().toISOString();
    const row = db
      .prepare(
        `UPDATE password_resets SET used_at = ?
         WHERE token = ? AND used_at = '' AND expires_at > ?
         RETURNING user_id`,
      )
      .get(now, tokenHash, now) as Row | undefined;
    if (!row) { db.exec("ROLLBACK"); return null; }
    const userId = Number(row.user_id);
    // Sibling links die with the consumed one (reset + verification):
    // only the link that was actually used may change the password.
    db.prepare("DELETE FROM password_resets WHERE user_id = ?").run(userId);
    db.prepare("DELETE FROM email_verifications WHERE user_id = ?").run(userId);
    db.exec("COMMIT");
    return userId;
  } catch (error) {
    try { db.exec("ROLLBACK"); } catch { /* ignore */ }
    throw error;
  }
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
      "UPDATE users SET email = ?, email_verified_at = ?, canonical_email_hash = ? WHERE id = ?",
    ).run(expectedNewEmail, now, trialEmailHash(expectedNewEmail), expectedUserId);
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
    // Stamp quota + referral history under BOTH identities. Without this,
    // use-up-quota on A -> change A to B -> delete -> re-register A would
    // launder a fresh free quota and a second referral bonus.
    const stampMonth = new Date().toISOString().slice(0, 7);
    const stampUsed = Math.max(
      Number((db.prepare("SELECT count FROM usage WHERE user_id = ? AND month = ?").get(expectedUserId, stampMonth) as Row | undefined)?.count ?? 0),
      Number((db.prepare("SELECT used FROM quota_history WHERE email_hash = ? AND month = ?").get(trialEmailHash(oldEmail), stampMonth) as Row | undefined)?.used ?? 0),
    );
    for (const identity of [oldEmail, expectedNewEmail]) {
      if (stampUsed > 0) {
        db.prepare(
          "INSERT INTO quota_history(email_hash,month,used) VALUES(?,?,?) ON CONFLICT(email_hash,month) DO UPDATE SET used=MAX(used,excluded.used)",
        ).run(trialEmailHash(identity), stampMonth, stampUsed);
      }
      if (Number(user.referred_by) > 0) {
        db.prepare(
          "INSERT OR IGNORE INTO referral_history(email_hash,first_earned_at) VALUES(?,?)",
        ).run(trialEmailHash(identity), now);
      }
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
  stripeChargeId: string;
}

export function getBillingInfo(userId: number): BillingInfo | null {
  const row = getDb()
    .prepare(
      "SELECT plan, stripe_customer_id, stripe_subscription_id, trial_used_at, stripe_charge_id FROM users WHERE id = ?",
    )
    .get(userId) as Row | undefined;
  if (!row) return null;
  return {
    plan: String(row.plan),
    stripeCustomerId: String(row.stripe_customer_id || ""),
    stripeSubscriptionId: String(row.stripe_subscription_id || ""),
    trialUsedAt: String(row.trial_used_at || ""),
    stripeChargeId: String(row.stripe_charge_id || ""),
  };
}

/** CAS: only the first writer sets the customer; false if one exists. */
export function setStripeCustomer(userId: number, customerId: string): boolean {
  if (!customerId) return false;
  const info = getDb()
    .prepare(
      "UPDATE users SET stripe_customer_id = ? WHERE id = ? AND stripe_customer_id = ''",
    )
    .run(customerId, userId);
  return Number(info.changes) > 0;
}

// ---------- Checkout reservations (one active per user) ----------

export interface CheckoutReservation {
  id: string;
  userId: number;
  plan: string;
  priceId: string;
  trialDays: number;
  status: "active" | "completed" | "expired" | "released";
  stripeCustomerId: string;
  stripeSessionId: string;
  expiresAt: string;
  createdAt: string;
}

function mapReservation(row: Row): CheckoutReservation {
  return {
    id: String(row.id),
    userId: Number(row.user_id),
    plan: String(row.plan),
    priceId: String(row.price_id),
    trialDays: Number(row.trial_days ?? 0),
    status: String(row.status) as CheckoutReservation["status"],
    stripeCustomerId: String(row.stripe_customer_id ?? ""),
    stripeSessionId: String(row.stripe_session_id ?? ""),
    expiresAt: String(row.expires_at),
    createdAt: String(row.created_at),
  };
}

export function getActiveCheckoutReservation(
  userId: number,
): CheckoutReservation | null {
  const row = getDb()
    .prepare(
      "SELECT * FROM checkout_reservations WHERE user_id = ? AND status = 'active' ORDER BY created_at DESC LIMIT 1",
    )
    .get(userId) as Row | undefined;
  return row ? mapReservation(row) : null;
}

export function getCheckoutReservationBySession(
  sessionId: string,
): CheckoutReservation | null {
  if (!sessionId) return null;
  const row = getDb()
    .prepare("SELECT * FROM checkout_reservations WHERE stripe_session_id = ?")
    .get(sessionId) as Row | undefined;
  return row ? mapReservation(row) : null;
}

export function getCheckoutReservation(
  id: string,
): CheckoutReservation | null {
  if (!id) return null;
  const row = getDb()
    .prepare("SELECT * FROM checkout_reservations WHERE id = ?")
    .get(id) as Row | undefined;
  return row ? mapReservation(row) : null;
}

/**
 * Claim the single active checkout slot BEFORE calling Stripe, inside
 * BEGIN IMMEDIATE so two concurrent checkouts cannot both proceed.
 * Expired reservations are released first. Returns the reservation, or
 * the still-active one owned by an in-flight checkout (conflict=true).
 */
export function claimCheckoutReservation(input: {
  id: string;
  userId: number;
  plan: string;
  priceId: string;
  trialDays: number;
  expiresAt: string;
}): { reservation: CheckoutReservation; conflict: boolean } {
  const db = getDb();
  const now = new Date().toISOString();
  db.exec("BEGIN IMMEDIATE");
  try {
    db.prepare(
      "UPDATE checkout_reservations SET status = 'expired', updated_at = ? WHERE user_id = ? AND status = 'active' AND ((stripe_session_id = '' AND expires_at <= ?) OR expires_at <= datetime(?, '-24 hours'))",
    ).run(now, input.userId, now, now);
    const existing = db
      .prepare(
        "SELECT * FROM checkout_reservations WHERE user_id = ? AND status = 'active' LIMIT 1",
      )
      .get(input.userId) as Row | undefined;
    if (existing) {
      db.exec("COMMIT");
      return { reservation: mapReservation(existing), conflict: true };
    }
    db.prepare(
      `INSERT INTO checkout_reservations
         (id, user_id, plan, price_id, trial_days, status, expires_at, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, 'active', ?, ?, ?)`,
    ).run(
      input.id, input.userId, input.plan, input.priceId,
      input.trialDays, input.expiresAt, now, now,
    );
    const row = db
      .prepare("SELECT * FROM checkout_reservations WHERE id = ?")
      .get(input.id) as Row;
    db.exec("COMMIT");
    return { reservation: mapReservation(row), conflict: false };
  } catch (error) {
    try { db.exec("ROLLBACK"); } catch { /* already closed */ }
    throw error;
  }
}

export function attachCheckoutSession(
  reservationId: string,
  customerId: string,
  sessionId: string,
  expiresAt: string,
): boolean {
  const info = getDb()
    .prepare(
      `UPDATE checkout_reservations
       SET stripe_customer_id = ?, stripe_session_id = ?, expires_at = ?, updated_at = ?
       WHERE id = ? AND status = 'active'`,
    )
    .run(customerId, sessionId, expiresAt, new Date().toISOString(), reservationId);
  return Number(info.changes) > 0;
}

/** Release only when Stripe definitively rejected; uncertain keeps slot. */
export function releaseCheckoutReservation(reservationId: string): void {
  getDb()
    .prepare(
      "UPDATE checkout_reservations SET status = 'released', updated_at = ? WHERE id = ? AND status = 'active'",
    )
    .run(new Date().toISOString(), reservationId);
}

export function completeCheckoutReservation(reservationId: string): void {
  getDb()
    .prepare(
      "UPDATE checkout_reservations SET status = 'completed', updated_at = ? WHERE id = ? AND status = 'active'",
    )
    .run(new Date().toISOString(), reservationId);
}

export function expireCheckoutReservationBySession(sessionId: string): boolean {
  if (!sessionId) return false;
  const info = getDb()
    .prepare(
      "UPDATE checkout_reservations SET status = 'expired', updated_at = ? WHERE stripe_session_id = ? AND status = 'active'",
    )
    .run(new Date().toISOString(), sessionId);
  return Number(info.changes) > 0;
}

/**
 * Run fn inside one BEGIN IMMEDIATE transaction (webhook dedup +
 * identity checks + apply are atomic). Nested calls join the outer tx.
 */
let txDepth = 0;
export function withImmediateTransaction<T>(fn: () => T): T {
  const db = getDb();
  if (txDepth > 0) return fn();
  db.exec("BEGIN IMMEDIATE");
  txDepth += 1;
  try {
    const result = fn();
    db.exec("COMMIT");
    return result;
  } catch (error) {
    try { db.exec("ROLLBACK"); } catch { /* already closed */ }
    throw error;
  } finally {
    txDepth -= 1;
  }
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

export function getBillingPastDueSince(userId: number): number {
  const row = getDb()
    .prepare("SELECT billing_past_due_since FROM users WHERE id = ?")
    .get(userId) as Row | undefined;
  return row ? Number(row.billing_past_due_since || 0) : 0;
}

export function setBillingPastDueSince(userId: number, since: number): void {
  getDb()
    .prepare("UPDATE users SET billing_past_due_since = ? WHERE id = ?")
    .run(since, userId);
}

/**
 * Past-due grace sweeper: a paid plan whose card has been failing for
 * more than 7 days downgrades even if Stripe sends no further webhook
 * (the subscription.updated path only fires on new events). Keeps the
 * subscription id so checkout cannot create a second live subscription,
 * and advances the billing watermark so a stale "active" event cannot
 * resurrect the plan. Returns how many accounts were downgraded.
 */
export function sweepPastDueGrace(nowSec: number = Math.floor(Date.now() / 1000)): number {
  const db = getDb();
  const cutoff = nowSec - 7 * 24 * 3600;
  const rows = db.prepare(
    `SELECT id FROM users WHERE plan IN ('starter','pro')
       AND billing_past_due_since > 0 AND billing_past_due_since < ?`,
  ).all(cutoff) as Row[];
  for (const row of rows) {
    const userId = Number(row.id);
    db.prepare("UPDATE users SET plan = 'free', billing_past_due_since = 0 WHERE id = ?").run(userId);
    setBillingEventAt(userId, nowSec);
  }
  return rows.length;
}

export function setStripeChargeId(userId: number, chargeId: string): void {
  if (!chargeId) return;
  getDb()
    .prepare("UPDATE users SET stripe_charge_id = ? WHERE id = ?")
    .run(chargeId, userId);
}

export function findUserIdByStripeCharge(chargeId: string): number | null {
  if (!chargeId) return null;
  const row = getDb()
    .prepare("SELECT id FROM users WHERE stripe_charge_id = ?")
    .get(chargeId) as Row | undefined;
  return row ? Number(row.id) : null;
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

/** Hard daily ceiling so outcome spam cannot inflate the money report. */
export const OUTCOME_DAILY_CAP = 200;

export function recordOutcome(userId: number, kind: OutcomeKind, source = ""): boolean {
  const db = getDb();
  const now = new Date().toISOString();
  // Callers like markClientBooked already hold a transaction; join it
  // instead of nesting BEGIN (which SQLite rejects).
  const ownTxn = !db.isTransaction;
  if (ownTxn) db.exec("BEGIN IMMEDIATE");
  try {
    const row = db.prepare(
      "SELECT COUNT(*) n FROM outcome_events WHERE user_id = ? AND created_at >= ?",
    ).get(userId, `${now.slice(0, 10)}T00:00:00.000Z`) as Row;
    if (Number(row.n) >= OUTCOME_DAILY_CAP) {
      if (ownTxn) db.exec("ROLLBACK");
      return false;
    }
    db.prepare("INSERT INTO outcome_events (user_id, kind, source, created_at) VALUES (?, ?, ?, ?)")
      .run(userId, kind, source.slice(0, 40), now);
    if (ownTxn) db.exec("COMMIT");
    return true;
  } catch (error) {
    if (ownTxn) { try { db.exec("ROLLBACK"); } catch { /* ignore */ } }
    throw error;
  }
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
  estimatedGrossCents: number;
  /** Lượt "Đã đặt lịch" từ danh sách cứu lịch, theo nhóm lúc bấm (đã nằm trong clientsReturned, không cộng đôi). */
  rescueBooked: Record<RescueBucket, number>;
  /** Ghế huỷ được lấp từ hàng đợi mời từng người (đã nằm trong clientsReturned, không cộng đôi). */
  cancellationFilled: number;
  /** Lead hỏi giá/DM đã đặt qua Lead Rescue (đã nằm trong clientsReturned, không cộng đôi). */
  leadBooked: number;
  /** Khách lần đầu quay lại lần hai từ hàng đợi refill (đã nằm trong clientsReturned, không cộng đôi). */
  firstVisitReturned: number;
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
  const rescueBooked = Object.fromEntries(
    RESCUE_BUCKETS.map((bucket) => [
      bucket,
      one(
        "SELECT COUNT(*) n FROM outcome_events WHERE user_id = ? AND kind = 'client_returned' AND source = ? AND created_at >= ?",
        userId, `rescue:${bucket}`, since,
      ),
    ]),
  ) as Record<RescueBucket, number>;
  const cancellationFilled = one(
    "SELECT COUNT(*) n FROM outcome_events WHERE user_id = ? AND kind = 'client_returned' AND source = 'cancellation_fill' AND created_at >= ?",
    userId, since,
  );
  const leadBooked = one(
    "SELECT COUNT(*) n FROM outcome_events WHERE user_id = ? AND kind = 'client_returned' AND source = 'lead_rescue' AND created_at >= ?",
    userId, since,
  );
  const firstVisitReturned = one(
    "SELECT COUNT(*) n FROM outcome_events WHERE user_id = ? AND kind = 'client_returned' AND source = 'first_visit_return' AND created_at >= ?",
    userId, since,
  );
  return {
    days,
    postsPublished,
    chairsFilled,
    clientsReturned,
    reviewsReceived,
    avgTicketCents,
    estimatedGrossCents: (chairsFilled + clientsReturned) * avgTicketCents,
    rescueBooked,
    cancellationFilled,
    leadBooked,
    firstVisitReturned,
  };
}


// ---------- Campaign attribution (honest metrics) ----------

export interface CampaignLink {
  id: number;
  code: string;
  name: string;
  source: string;
  destinationUrl: string;
  createdAt: string;
  /** Lượt bấm link — hệ thống quan sát, KHÔNG phải đặt lịch. */
  clicks: number;
  /** Lượt đặt chủ tự ghi theo mã. */
  selfReportedBookings: number;
}

function mapCampaignLink(row: Row): CampaignLink {
  return {
    id: Number(row.id),
    code: String(row.code),
    name: String(row.name),
    source: String(row.source),
    destinationUrl: String(row.destination_url),
    createdAt: String(row.created_at),
    clicks: Number(row.clicks ?? 0),
    selfReportedBookings: Number(row.bookings ?? 0),
  };
}

const CAMPAIGN_LINK_SELECT = `
  SELECT l.*,
    (SELECT COUNT(*) FROM attribution_events e
      WHERE e.link_id = l.id AND e.kind = 'click') AS clicks,
    (SELECT COUNT(*) FROM attribution_events e
      WHERE e.link_id = l.id AND e.kind = 'booking') AS bookings
  FROM campaign_links l`;

export function createCampaignLink(
  userId: number,
  input: { code: string; name: string; source: string; destinationUrl: string },
): CampaignLink {
  const info = getDb()
    .prepare(
      `INSERT INTO campaign_links (user_id, code, name, source, destination_url, created_at)
       VALUES (?, ?, ?, ?, ?, ?)`,
    )
    .run(userId, input.code, input.name, input.source, input.destinationUrl, new Date().toISOString());
  const row = getDb()
    .prepare(`${CAMPAIGN_LINK_SELECT} WHERE l.id = ?`)
    .get(Number(info.lastInsertRowid)) as Row;
  return mapCampaignLink(row);
}

export function listCampaignLinks(userId: number, limit = 20): CampaignLink[] {
  const rows = getDb()
    .prepare(`${CAMPAIGN_LINK_SELECT} WHERE l.user_id = ? ORDER BY l.id DESC LIMIT ?`)
    .all(userId, Math.min(Math.max(limit, 1), 50)) as Row[];
  return rows.map(mapCampaignLink);
}

export function getCampaignLinkByCode(code: string): (CampaignLink & { userId: number }) | null {
  const row = getDb()
    .prepare(`${CAMPAIGN_LINK_SELECT} WHERE l.code = ?`)
    .get(code) as Row | undefined;
  return row ? { ...mapCampaignLink(row), userId: Number(row.user_id) } : null;
}

/**
 * Ghi một lượt bấm (system_observed). Không lưu IP/UA — chỉ đếm. Trả false
 * nếu mã không tồn tại (route redirect trả 404, không lộ gì thêm).
 */
export function recordCampaignClick(code: string): boolean {
  const link = getCampaignLinkByCode(code);
  if (!link) return false;
  const db = getDb();
  db.prepare(
    `INSERT INTO attribution_events (link_id, user_id, kind, metric_source, created_at)
     VALUES (?, ?, 'click', 'system_observed', ?)`,
  ).run(link.id, link.userId, new Date().toISOString());
  // Retention: click rows older than 90 days are pruned opportunistically
  // so a botnet cannot grow this table without bound.
  if (Math.random() < 0.01) {
    db.prepare(
      "DELETE FROM attribution_events WHERE kind = 'click' AND created_at < datetime('now', '-90 days')",
    ).run();
  }
  return true;
}

/** Chủ tự ghi 1 lượt đặt theo mã (self_reported). Chỉ chủ của link. */
export function recordSelfReportedBooking(userId: number, code: string): boolean {
  const link = getCampaignLinkByCode(code);
  if (!link || link.userId !== userId) return false;
  getDb()
    .prepare(
      `INSERT INTO attribution_events (link_id, user_id, kind, metric_source, created_at)
       VALUES (?, ?, 'booking', 'self_reported', ?)`,
    )
    .run(link.id, userId, new Date().toISOString());
  return true;
}

export function deleteCampaignLink(userId: number, code: string): boolean {
  const info = getDb()
    .prepare("DELETE FROM campaign_links WHERE user_id = ? AND code = ?")
    .run(userId, code);
  return Number(info.changes) > 0;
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
  consentSmsAt: string;
  consentEmailAt: string;
  discountCode: string;
  reviewAskedAt: string;
  followUpSentAt: string;
  /** Loyalty balance from the append-only ledger (SUM of events). */
  loyaltyPoints: number;
  /** Stamped visits (earn events). Exactly 1 = first-visit client. */
  loyaltyVisits: number;
  /** Whether a points-card link exists (raw token is never stored). */
  hasLoyaltyCard: boolean;
}

/** Client rows always carry the ledger balance so no action response
 *  can silently reset the points badge in the owner UI. */
const CLIENT_SELECT = `SELECT clients.*,
  COALESCE((SELECT SUM(points) FROM loyalty_events WHERE client_id = clients.id), 0) AS loyalty_points,
  (SELECT COUNT(*) FROM loyalty_events WHERE client_id = clients.id AND kind = 'earn') AS loyalty_visits,
  (clients.loyalty_card_token_hash != '') AS has_loyalty_card
  FROM clients`;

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
    consentSmsAt: String(row.consent_sms_at ?? ""),
    consentEmailAt: String(row.consent_email_at ?? ""),
    discountCode: String(row.discount_code ?? ""),
    reviewAskedAt: String(row.review_asked_at ?? ""),
    followUpSentAt: String(row.follow_up_sent_at ?? ""),
    loyaltyPoints: Number(row.loyalty_points ?? 0),
    loyaltyVisits: Number(row.loyalty_visits ?? 0),
    hasLoyaltyCard: Boolean(row.has_loyalty_card),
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
      `${CLIENT_SELECT} WHERE clients.user_id = ? ORDER BY date(clients.last_visit, '+' || clients.cycle_days || ' days') ASC, clients.id ASC LIMIT ? OFFSET ?`,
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

export interface ClientConsentFields {
  consentSms?: string;
  consentEmail?: string;
  consentSmsAt?: string;
  consentEmailAt?: string;
  consentSource?: string;
}

const CONSENT_VALUES = new Set(["unknown", "pending", "confirmed", "opted_out"]);
function cleanConsent(value: string | undefined): string {
  return value && CONSENT_VALUES.has(value) ? value : "unknown";
}

export const MAX_CLIENTS_PER_SALON = 10_000;

export function createClient(
  userId: number,
  fields: { name: string; phone: string; email?: string; service: string; lastVisit: string; cycleDays: number } & ClientConsentFields,
): Client {
  // Consent only ever arrives as an explicit imported value; a phone or
  // email on the row never implies opt-in (defaults stay "unknown").
  // Plan cap enforced at the data layer so every path (manual add, CSV
  // import, public join) honours it — not only the routes that remember.
  const owner = getDb().prepare("SELECT plan FROM users WHERE id = ?").get(userId) as Row | undefined;
  const cap = Math.min(MAX_CLIENTS_PER_SALON, entitlementsFor(String(owner?.plan ?? "free")).maxClients);
  if (countClients(userId) >= cap) {
    throw new Error("client_limit_reached");
  }
  const sms = cleanConsent(fields.consentSms);
  const emailConsent = cleanConsent(fields.consentEmail);
  const info = getDb()
    .prepare(
      `INSERT INTO clients (user_id, name, phone, email, service, last_visit, cycle_days, created_at,
         consent_status, consent_source, consent_at, consent_sms, consent_email, consent_sms_at, consent_email_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(
      userId, fields.name, fields.phone, fields.email ?? "", fields.service,
      fields.lastVisit, fields.cycleDays, new Date().toISOString(),
      overallConsentStatus(sms, emailConsent),
      (fields.consentSource ?? "").slice(0, 60),
      fields.consentSmsAt || fields.consentEmailAt || "",
      sms, emailConsent, fields.consentSmsAt ?? "", fields.consentEmailAt ?? "",
    );
  const row = getDb().prepare(`${CLIENT_SELECT} WHERE clients.id = ?`).get(Number(info.lastInsertRowid)) as Row;
  const client = mapClient(row);
  for (const [channel, value] of [["sms", sms], ["email", emailConsent]] as const) {
    if (value !== "unknown") {
      recordConsentEvent({
        userId, clientId: client.id,
        domain: channel === "sms" ? "customer_sms" : "customer_email",
        action: value === "opted_out" ? "revoked" : value === "confirmed" ? "confirmed" : "granted",
        channel, source: (fields.consentSource ?? "csv_import").slice(0, 60),
        detail: "import",
      });
    }
  }
  return client;
}

/**
 * Consent merge for a duplicate import row matched to a stored client.
 * Opt-out always wins both ways (see mergeImportedConsent); absence never
 * downgrades. Also fills a missing email/phone from the file. Returns
 * true when anything changed. Ledger events record every change.
 */
export function applyImportedConsent(
  userId: number,
  clientId: number,
  imported: ClientConsentFields & { email?: string; phone?: string },
): boolean {
  const current = getClient(userId, clientId);
  if (!current) return false;
  const sms = mergeImportedConsent(current.consentSms, cleanConsent(imported.consentSms));
  const emailConsent = mergeImportedConsent(current.consentEmail, cleanConsent(imported.consentEmail));
  const email = current.email || imported.email || "";
  const phone = current.phone || imported.phone || "";
  const smsAt = sms !== current.consentSms && imported.consentSmsAt ? imported.consentSmsAt : current.consentSmsAt;
  const emailAt = emailConsent !== current.consentEmail && imported.consentEmailAt ? imported.consentEmailAt : current.consentEmailAt;
  const source = sms !== current.consentSms || emailConsent !== current.consentEmail
    ? (imported.consentSource ?? "csv_import").slice(0, 60)
    : current.consentSource;
  const changed =
    sms !== current.consentSms || emailConsent !== current.consentEmail ||
    email !== current.email || phone !== current.phone;
  if (!changed) return false;
  getDb()
    .prepare(
      `UPDATE clients SET consent_status = ?, consent_sms = ?, consent_email = ?,
         consent_sms_at = ?, consent_email_at = ?, consent_source = ?, email = ?, phone = ?
       WHERE id = ? AND user_id = ?`,
    )
    .run(overallConsentStatus(sms, emailConsent), sms, emailConsent, smsAt, emailAt, source, email, phone, clientId, userId);
  for (const [channel, before, after] of [
    ["sms", current.consentSms, sms],
    ["email", current.consentEmail, emailConsent],
  ] as const) {
    if (before !== after) {
      recordConsentEvent({
        userId, clientId,
        domain: channel === "sms" ? "customer_sms" : "customer_email",
        action: after === "opted_out" ? "revoked" : after === "confirmed" ? "confirmed" : "granted",
        channel, source, detail: "import_merge",
      });
    }
  }
  return true;
}

export function getClient(userId: number, id: number): Client | null {
  const row = getDb()
    .prepare(`${CLIENT_SELECT} WHERE clients.id = ? AND clients.user_id = ?`)
    .get(id, userId) as Row | undefined;
  return row ? mapClient(row) : null;
}

export function updateClient(
  userId: number,
  id: number,
  fields: Partial<{ lastVisit: string; lastContactedAt: string; service: string; cycleDays: number; followUpSentAt: string }>,
): Client | null {
  const current = getClient(userId, id);
  if (!current) return null;
  getDb()
    .prepare(
      "UPDATE clients SET last_visit = ?, last_contacted_at = ?, service = ?, cycle_days = ?, follow_up_sent_at = ? WHERE id = ? AND user_id = ?",
    )
    .run(
      fields.lastVisit ?? current.lastVisit,
      fields.lastContactedAt ?? current.lastContactedAt,
      fields.service ?? current.service,
      fields.cycleDays ?? current.cycleDays,
      fields.followUpSentAt ?? current.followUpSentAt,
      id,
      userId,
    );
  return getClient(userId, id);
}

/**
 * Một chạm "Đã đặt lịch": dời ngày khách về hôm nay VÀ ghi kết quả tiền
 * theo nhóm cứu lịch tại thời điểm bấm (trước khi dời ngày), trong cùng
 * transaction. Bấm lại khi ngày đã là hôm nay không ghi thêm (chống đúp).
 * Số này là chủ tự ghi — nằm trong clientsReturned, không cộng đôi.
 */
export function markClientBooked(
  userId: number,
  id: number,
  now: Date = new Date(),
  localToday?: string,
  source?: "cancellation" | "first_visit",
): { client: Client; bucket: RescueBucket | null; recorded: boolean } | null {
  const db = getDb();
  db.exec("BEGIN IMMEDIATE");
  try {
    const current = getClient(userId, id);
    if (!current) { db.exec("ROLLBACK"); return null; }
    // The salon's local calendar day (client-sent, validated by the route
    // to ±1 day), never UTC: a Chicago evening booking is still "today"
    // locally even though UTC has rolled over, so it cannot double-count.
    const today = localToday && /^\d{4}-\d{2}-\d{2}$/.test(localToday)
      ? localToday
      : todayIso(now);
    const bucket = rescueBucketFor(current, new Date(`${today}T12:00:00Z`));
    let recorded = current.lastVisit !== today;
    if (recorded) {
      recorded = recordOutcome(
        userId,
        "client_returned",
        source === "cancellation"
          ? "cancellation_fill"
          : source === "first_visit"
            ? "first_visit_return"
            : bucket ? `rescue:${bucket}` : "rebook",
      );
    }
    const client = updateClient(userId, id, { lastVisit: today, lastContactedAt: "", followUpSentAt: "" });
    db.exec("COMMIT");
    return client ? { client, bucket, recorded } : null;
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}

/**
 * Chủ đã gửi tin xin review cho khách này: ghi mốc để cooldown
 * REVIEW_ASK_COOLDOWN_DAYS chặn xin lại. Trong cooldown thì không ghi
 * đè (recorded=false) — bấm đúp không kéo dài cooldown, xin sớm không
 * lách được luật. Consent kênh được kiểm ở tầng soạn tin/eligibility;
 * đây chỉ là sổ mốc thời gian của chủ.
 */
export function markReviewAsked(
  userId: number,
  id: number,
  now: Date = new Date(),
): { client: Client; recorded: boolean } | null {
  const current = getClient(userId, id);
  if (!current) return null;
  const asked = current.reviewAskedAt ? Date.parse(current.reviewAskedAt) : NaN;
  if (
    Number.isFinite(asked) &&
    now.getTime() - asked >= 0 &&
    now.getTime() - asked < REVIEW_ASK_COOLDOWN_DAYS * 86400000
  ) {
    return { client: current, recorded: false };
  }
  getDb()
    .prepare("UPDATE clients SET review_asked_at = ? WHERE id = ? AND user_id = ?")
    .run(now.toISOString(), id, userId);
  const client = getClient(userId, id);
  return client ? { client, recorded: true } : null;
}

/**
 * Chủ đã gửi tin nhắc lại duy nhất của chu kỳ này: ghi mốc follow-up +
 * mốc liên hệ. Đã gửi trong chu kỳ hiện tại (sau lần đến gần nhất) thì
 * không ghi đè (recorded=false) — bấm đúp không mở lại cửa nhắc lần ba.
 * Khách đặt lịch/đến lại thì markClientBooked xoá mốc, chu kỳ mới tính lại.
 */
export function markFollowUpSent(
  userId: number,
  id: number,
  now: Date = new Date(),
): { client: Client; recorded: boolean } | null {
  const current = getClient(userId, id);
  if (!current) return null;
  const sent = current.followUpSentAt ? Date.parse(current.followUpSentAt) : NaN;
  const visit = Date.parse(`${current.lastVisit}T12:00:00`);
  if (Number.isFinite(sent) && Number.isFinite(visit) && sent > visit) {
    return { client: current, recorded: false };
  }
  const client = updateClient(userId, id, {
    lastContactedAt: now.toISOString(),
    followUpSentAt: now.toISOString(),
  });
  return client ? { client, recorded: true } : null;
}

export function deleteClient(userId: number, id: number): boolean {
  const info = getDb()
    .prepare("DELETE FROM clients WHERE id = ? AND user_id = ?")
    .run(id, userId);
  return Number(info.changes) > 0;
}

// ---------- Lead Rescue (khách hỏi giá/DM/gọi rồi im lặng) ----------
//
// Lead là người CHƯA phải khách: chưa consent marketing, chỉ liên hệ
// trước trong một kênh. Vì vậy lead không bao giờ vào danh sách
// rebook/campaign; chủ chỉ trả lời tay trong đúng kênh gốc, tối đa
// LEAD_MAX_TOUCHES lần rồi dừng. Mọi truy vấn đều kèm user_id
// (ownership), trần lead đang mở theo gói chặn lạm dụng free, và
// opt-out thắng mọi đường: lead đã opt-out (hoặc contact khớp khách
// đã opt-out kênh đó) không bao giờ được xếp hàng nhắc lại.

export type { Lead, LeadChannel, LeadStatus };

function mapLead(row: Row): Lead {
  const channel = String(row.channel);
  const status = String(row.status);
  return {
    id: Number(row.id),
    name: String(row.name),
    channel: isLeadChannel(channel) ? channel : "other",
    contact: String(row.contact ?? ""),
    service: String(row.service ?? ""),
    priceText: String(row.price_text ?? ""),
    openTimes: String(row.open_times ?? ""),
    status: (["open", "booked", "closed", "opted_out"].includes(status)
      ? status
      : "closed") as LeadStatus,
    touches: Math.min(LEAD_MAX_TOUCHES, Math.max(0, Number(row.touches ?? 0))),
    askedDate: String(row.asked_date),
    nextDueDate: String(row.next_due_date ?? ""),
    lastTouchedDate: String(row.last_touched_date ?? ""),
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

const LEAD_SELECT =
  "SELECT id, user_id, name, channel, contact, service, price_text, open_times, status, touches, asked_date, next_due_date, last_touched_date, created_at, updated_at FROM leads";

export function listLeads(userId: number): Lead[] {
  const rows = getDb()
    .prepare(`${LEAD_SELECT} WHERE user_id = ? ORDER BY id ASC`)
    .all(userId) as Row[];
  return rows.map(mapLead);
}

export function getLead(userId: number, id: number): Lead | null {
  const row = getDb()
    .prepare(`${LEAD_SELECT} WHERE id = ? AND user_id = ?`)
    .get(id, userId) as Row | undefined;
  return row ? mapLead(row) : null;
}

export function countOpenLeads(userId: number): number {
  const row = getDb()
    .prepare("SELECT COUNT(*) n FROM leads WHERE user_id = ? AND status = 'open'")
    .get(userId) as Row;
  return Number(row.n);
}

/** Trần tổng số dòng lead mọi trạng thái — chống phình lưu trữ free. */
export function leadTotalCap(plan: string): number {
  return entitlementsFor(plan).maxOpenLeads * 10;
}

export type CreateLeadResult =
  | { ok: true; lead: Lead; duplicate: boolean }
  | { ok: false; error: "lead_limit_reached" | "lead_opted_out" };

/**
 * Contact này có khớp một khách đã opt-out không? Số điện thoại khớp
 * consent_sms, email khớp consent_email. Khớp thì lead sinh ra đã ở
 * trạng thái opted_out — không nhắc người đã nói STOP ở kênh khác.
 */
function contactOptedOut(userId: number, contact: string): boolean {
  const phone = normalizeUsPhone(contact);
  const email = normalizeEmail(contact);
  if (!phone && !email) return false;
  const row = getDb()
    .prepare(
      `SELECT id FROM clients WHERE user_id = ? AND (
         (? != '' AND phone = ? AND consent_sms = 'opted_out') OR
         (? != '' AND email = ? COLLATE NOCASE AND consent_email = 'opted_out')
       ) LIMIT 1`,
    )
    .get(userId, phone, phone, email, email) as Row | undefined;
  return Boolean(row);
}

export function createLead(
  userId: number,
  fields: {
    name: string;
    channel: LeadChannel;
    contact?: string;
    service?: string;
    priceText?: string;
    openTimes?: string;
    askedDate: string;
    today: string;
  },
): CreateLeadResult {
  const db = getDb();
  const dedupeKey = leadDedupeKey({
    name: fields.name,
    channel: fields.channel,
    contact: fields.contact ?? "",
    service: fields.service ?? "",
  });
  db.exec("BEGIN IMMEDIATE");
  try {
    // Chống trùng trong cùng transaction: hai lần bấm thêm không tạo
    // hai lead; lead đang mở trùng khoá thì trả lead cũ.
    const existing = db
      .prepare(
        `${LEAD_SELECT} WHERE user_id = ? AND dedupe_key = ? AND status IN ('open', 'opted_out') ORDER BY id DESC LIMIT 1`,
      )
      .get(userId, dedupeKey) as Row | undefined;
    if (existing) {
      const lead = mapLead(existing);
      db.exec("COMMIT");
      if (lead.status === "opted_out") return { ok: false, error: "lead_opted_out" };
      return { ok: true, lead, duplicate: true };
    }
    const owner = db.prepare("SELECT plan FROM users WHERE id = ?").get(userId) as
      | Row
      | undefined;
    const plan = String(owner?.plan ?? "free");
    const total = db
      .prepare("SELECT COUNT(*) n FROM leads WHERE user_id = ?")
      .get(userId) as Row;
    if (
      countOpenLeads(userId) >= entitlementsFor(plan).maxOpenLeads ||
      Number(total.n) >= leadTotalCap(plan)
    ) {
      db.exec("ROLLBACK");
      return { ok: false, error: "lead_limit_reached" };
    }
    const optedOut = contactOptedOut(userId, fields.contact ?? "");
    const now = new Date().toISOString();
    // Hỏi hôm nay/hôm qua đều đến hạn ngay: trả lời nhanh là cả điểm.
    const nextDue = optedOut ? "" : fields.askedDate <= fields.today ? fields.today : fields.askedDate;
    const info = db
      .prepare(
        `INSERT INTO leads (user_id, name, channel, contact, service, price_text,
           open_times, status, touches, asked_date, next_due_date, dedupe_key,
           created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?, ?, ?, ?)`,
      )
      .run(
        userId,
        fields.name,
        fields.channel,
        fields.contact ?? "",
        fields.service ?? "",
        fields.priceText ?? "",
        fields.openTimes ?? "",
        optedOut ? "opted_out" : "open",
        fields.askedDate,
        nextDue,
        dedupeKey,
        now,
        now,
      );
    const lead = getLead(userId, Number(info.lastInsertRowid));
    db.exec("COMMIT");
    if (!lead) throw new Error("lead_create_failed");
    return { ok: true, lead, duplicate: false };
  } catch (error) {
    try { db.exec("ROLLBACK"); } catch { /* already committed */ }
    throw error;
  }
}

export type LeadActionResult =
  | { ok: true; lead: Lead; recorded: boolean }
  | { ok: false; error: "not_found" | "lead_not_open" | "lead_exhausted" };

/**
 * Chủ đã gửi tin nhắc (tay, trong kênh gốc). Server là nơi giữ luật:
 * lead đóng/đã đặt/opt-out thì từ chối; đủ 3 lần thì từ chối và đóng
 * lead; bấm đúp cùng ngày không tính thêm lần (nhịp tối thiểu 1 ngày
 * nên lần gửi thứ hai trong ngày chỉ có thể là bấm nhầm/spam).
 */
export function markLeadSent(
  userId: number,
  id: number,
  today: string,
): LeadActionResult {
  const db = getDb();
  db.exec("BEGIN IMMEDIATE");
  try {
    const lead = getLead(userId, id);
    if (!lead) { db.exec("ROLLBACK"); return { ok: false, error: "not_found" }; }
    if (lead.status !== "open") { db.exec("ROLLBACK"); return { ok: false, error: "lead_not_open" }; }
    if (lead.touches >= LEAD_MAX_TOUCHES) {
      db.prepare("UPDATE leads SET status = 'closed', next_due_date = '', updated_at = ? WHERE id = ? AND user_id = ?")
        .run(new Date().toISOString(), id, userId);
      db.exec("COMMIT");
      return { ok: false, error: "lead_exhausted" };
    }
    if (lead.lastTouchedDate === today && lead.touches > 0) {
      db.exec("COMMIT");
      return { ok: true, lead, recorded: false };
    }
    const touches = lead.touches + 1;
    const exhausted = touches >= LEAD_MAX_TOUCHES;
    db.prepare(
      `UPDATE leads SET touches = ?, last_touched_date = ?, next_due_date = ?,
         status = ?, updated_at = ? WHERE id = ? AND user_id = ?`,
    ).run(
      touches,
      today,
      leadNextDueDate(touches, today),
      exhausted ? "closed" : "open",
      new Date().toISOString(),
      id,
      userId,
    );
    const updated = getLead(userId, id);
    db.exec("COMMIT");
    return updated
      ? { ok: true, lead: updated, recorded: true }
      : { ok: false, error: "not_found" };
  } catch (error) {
    try { db.exec("ROLLBACK"); } catch { /* ignore */ }
    throw error;
  }
}

/**
 * Lead đã đặt lịch: đóng lead + ghi kết quả tiền `lead_rescue` trong
 * cùng transaction. Đã đặt rồi bấm lại không ghi thêm (không cộng
 * đôi); số này nằm trong clientsReturned của MoneyReport.
 */
export function markLeadBooked(userId: number, id: number): LeadActionResult {
  const db = getDb();
  db.exec("BEGIN IMMEDIATE");
  try {
    const lead = getLead(userId, id);
    if (!lead) { db.exec("ROLLBACK"); return { ok: false, error: "not_found" }; }
    if (lead.status === "booked") {
      db.exec("COMMIT");
      return { ok: true, lead, recorded: false };
    }
    if (lead.status === "opted_out") {
      db.exec("ROLLBACK");
      return { ok: false, error: "lead_not_open" };
    }
    const recorded = recordOutcome(userId, "client_returned", "lead_rescue");
    db.prepare(
      "UPDATE leads SET status = 'booked', next_due_date = '', updated_at = ? WHERE id = ? AND user_id = ?",
    ).run(new Date().toISOString(), id, userId);
    const updated = getLead(userId, id);
    db.exec("COMMIT");
    return updated
      ? { ok: true, lead: updated, recorded }
      : { ok: false, error: "not_found" };
  } catch (error) {
    try { db.exec("ROLLBACK"); } catch { /* ignore */ }
    throw error;
  }
}

/** Đóng lead (không còn nhu cầu) hoặc ghi opt-out/STOP. Opt-out là vĩnh viễn. */
export function closeLead(
  userId: number,
  id: number,
  status: "closed" | "opted_out",
): LeadActionResult {
  const lead = getLead(userId, id);
  if (!lead) return { ok: false, error: "not_found" };
  if (lead.status === "booked") return { ok: false, error: "lead_not_open" };
  // Đã opt-out thì không hạ xuống closed (mở lại đường nhắc).
  const next = lead.status === "opted_out" ? "opted_out" : status;
  getDb()
    .prepare(
      "UPDATE leads SET status = ?, next_due_date = '', updated_at = ? WHERE id = ? AND user_id = ?",
    )
    .run(next, new Date().toISOString(), id, userId);
  const updated = getLead(userId, id);
  return updated
    ? { ok: true, lead: updated, recorded: lead.status !== next }
    : { ok: false, error: "not_found" };
}

/** Mở lại lead đã đóng (chưa đủ 3 lần, chưa opt-out): đến hạn hôm nay. */
export function reopenLead(
  userId: number,
  id: number,
  today: string,
): LeadActionResult {
  const lead = getLead(userId, id);
  if (!lead) return { ok: false, error: "not_found" };
  if (lead.status !== "closed") return { ok: false, error: "lead_not_open" };
  if (lead.touches >= LEAD_MAX_TOUCHES) return { ok: false, error: "lead_exhausted" };
  const owner = getDb().prepare("SELECT plan FROM users WHERE id = ?").get(userId) as
    | Row
    | undefined;
  if (countOpenLeads(userId) >= entitlementsFor(String(owner?.plan ?? "free")).maxOpenLeads) {
    return { ok: false, error: "lead_not_open" };
  }
  getDb()
    .prepare(
      "UPDATE leads SET status = 'open', next_due_date = ?, updated_at = ? WHERE id = ? AND user_id = ?",
    )
    .run(today, new Date().toISOString(), id, userId);
  const updated = getLead(userId, id);
  return updated
    ? { ok: true, lead: updated, recorded: true }
    : { ok: false, error: "not_found" };
}

export function deleteLead(userId: number, id: number): boolean {
  const info = getDb()
    .prepare("DELETE FROM leads WHERE id = ? AND user_id = ?")
    .run(id, userId);
  return Number(info.changes) > 0;
}


// ---------- Consent ledger (append-only, domain-separated) ----------

export type ConsentDomain =
  | "owner_connect"
  | "owner_scheduled"
  | "owner_autonomous"
  | "customer_email"
  | "customer_sms"
  | "customer_push"
  | "customer_location";

export interface ConsentEvent {
  id: number;
  userId: number;
  clientId: number | null;
  domain: ConsentDomain;
  action: string;
  channel: string;
  subject: string;
  source: string;
  detail: string;
  createdAt: string;
}

/**
 * Append-only consent ledger. Domains are strictly separate: granting
 * owner_connect never implies owner_autonomous, customer_email never
 * implies customer_sms. Rows are never updated or deleted by app code;
 * revocation is a new event. No tokens/secrets in subject/detail.
 */
export function recordConsentEvent(input: {
  userId: number;
  clientId?: number | null;
  domain: ConsentDomain;
  action: "granted" | "confirmed" | "revoked" | "selected" | "declined";
  channel?: string;
  subject?: string;
  source?: string;
  detail?: string;
}): void {
  getDb()
    .prepare(
      `INSERT INTO consent_events
         (user_id, client_id, domain, action, channel, subject, source, detail, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(
      input.userId,
      input.clientId ?? null,
      input.domain,
      input.action,
      (input.channel ?? "").slice(0, 40),
      (input.subject ?? "").slice(0, 120),
      (input.source ?? "").slice(0, 60),
      (input.detail ?? "").slice(0, 200),
      new Date().toISOString(),
    );
}

export function listConsentEvents(
  userId: number,
  domain?: ConsentDomain,
  limit = 100,
): ConsentEvent[] {
  const rows = (
    domain
      ? getDb()
          .prepare(
            "SELECT * FROM consent_events WHERE user_id = ? AND domain = ? ORDER BY id DESC LIMIT ?",
          )
          .all(userId, domain, Math.min(500, Math.max(1, limit)))
      : getDb()
          .prepare(
            "SELECT * FROM consent_events WHERE user_id = ? ORDER BY id DESC LIMIT ?",
          )
          .all(userId, Math.min(500, Math.max(1, limit)))
  ) as Row[];
  return rows.map((row) => ({
    id: Number(row.id),
    userId: Number(row.user_id),
    clientId: row.client_id == null ? null : Number(row.client_id),
    domain: String(row.domain) as ConsentDomain,
    action: String(row.action),
    channel: String(row.channel),
    subject: String(row.subject),
    source: String(row.source),
    detail: String(row.detail),
    createdAt: String(row.created_at),
  }));
}

/** Latest ledger action for a domain ("" when never recorded). */
export function latestConsentAction(
  userId: number,
  domain: ConsentDomain,
): string {
  const row = getDb()
    .prepare(
      "SELECT action FROM consent_events WHERE user_id = ? AND domain = ? ORDER BY id DESC LIMIT 1",
    )
    .get(userId, domain) as Row | undefined;
  return row ? String(row.action) : "";
}

// ---------- Client consent join offer ----------

export interface JoinOffer {
  userId: number;
  salonName: string;
  city: string;
  slug: string;
  discountPercent: number;
  enabled: boolean;
  // One-tap salon hub fields (owner-entered profile facts only).
  bookingLink: string;
  reviewLink: string;
  services: string;
  priceList: string;
  hours: string;
}

function mapJoinOffer(row: Row): JoinOffer {
  return {
    userId: Number(row.user_id),
    salonName: String(row.salon_name),
    city: String(row.city),
    slug: String(row.join_slug ?? ""),
    discountPercent: clampDiscountPercent(Number(row.join_discount_percent ?? 10)),
    enabled: Number(row.join_enabled ?? 0) === 1,
    bookingLink: String(row.booking_link ?? ""),
    reviewLink: String(row.review_link ?? ""),
    services: String(row.services ?? ""),
    priceList: String(row.price_list ?? ""),
    hours: String(row.hours ?? ""),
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


// ---------- Loyalty points card ----------

function mapLoyaltySettings(row: Row | undefined): LoyaltySettings {
  if (!row) return { ...DEFAULT_LOYALTY };
  const days = String(row.loyalty_double_days ?? "2,3,4")
    .split(",")
    .map((d) => Number(d.trim()))
    .filter((d) => Number.isInteger(d) && d >= 0 && d <= 6);
  const clamp = (value: unknown, min: number, max: number, fallback: number) => {
    const n = Number(value);
    return Number.isInteger(n) && n >= min && n <= max ? n : fallback;
  };
  return {
    enabled: Number(row.loyalty_enabled ?? 0) === 1,
    pointsPerVisit: clamp(row.loyalty_points_per_visit, 1, 10, DEFAULT_LOYALTY.pointsPerVisit),
    rewardThreshold: clamp(row.loyalty_reward_threshold, 2, 50, DEFAULT_LOYALTY.rewardThreshold),
    rewardPerk: String(row.loyalty_reward_perk ?? "").trim() || DEFAULT_LOYALTY.rewardPerk,
    doubleDays: [...new Set(days)].sort((a, b) => a - b),
    doubleUntilHour: clamp(row.loyalty_double_until_hour, 0, 23, DEFAULT_LOYALTY.doubleUntilHour),
  };
}

export function getLoyaltySettings(userId: number): LoyaltySettings {
  ensureProfile(userId);
  const row = getDb()
    .prepare("SELECT * FROM profiles WHERE user_id = ?")
    .get(userId) as Row | undefined;
  return mapLoyaltySettings(row);
}

/** Writes already-validated settings (see validateLoyaltySettings). */
export function updateLoyaltySettings(
  userId: number,
  settings: LoyaltySettings,
): LoyaltySettings {
  ensureProfile(userId);
  getDb()
    .prepare(
      `UPDATE profiles SET loyalty_enabled = ?, loyalty_points_per_visit = ?,
         loyalty_reward_threshold = ?, loyalty_reward_perk = ?,
         loyalty_double_days = ?, loyalty_double_until_hour = ?, updated_at = ?
       WHERE user_id = ?`,
    )
    .run(
      settings.enabled ? 1 : 0,
      settings.pointsPerVisit,
      settings.rewardThreshold,
      settings.rewardPerk,
      settings.doubleDays.join(","),
      settings.doubleUntilHour,
      new Date().toISOString(),
      userId,
    );
  return getLoyaltySettings(userId);
}

function hashCardToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

function isCardTokenShape(token: string): boolean {
  return /^[A-Za-z0-9_-]{20,64}$/.test(token);
}

/**
 * Mint (or rotate) a client's points-card link. Only the SHA-256 hash is
 * stored; the raw token is returned once for the owner to hand over.
 * Rotating kills the previous link immediately.
 */
export function mintLoyaltyCardToken(userId: number, clientId: number): string | null {
  const token = randomBytes(24).toString("base64url");
  const info = getDb()
    .prepare("UPDATE clients SET loyalty_card_token_hash = ? WHERE id = ? AND user_id = ?")
    .run(hashCardToken(token), clientId, userId);
  return Number(info.changes) > 0 ? token : null;
}

export function loyaltyBalance(userId: number, clientId: number): number {
  const row = getDb()
    .prepare(
      "SELECT COALESCE(SUM(points), 0) AS balance FROM loyalty_events WHERE user_id = ? AND client_id = ?",
    )
    .get(userId, clientId) as Row;
  return Number(row.balance ?? 0);
}

export type LoyaltyAwardResult =
  | {
      ok: true;
      balance: number;
      pointsAwarded: number;
      doubled: boolean;
      /** True when this exact tap was already recorded (double-submit). */
      already: boolean;
      /** True when the client already earned today (daily cap). */
      capped: boolean;
      settings: LoyaltySettings;
    }
  | { ok: false; error: "not_found" | "loyalty_disabled"; settings?: LoyaltySettings };

/**
 * One owner tap = one visit's points. Anti-farm, all inside one
 * IMMEDIATE transaction:
 * - client must belong to the signed-in owner (cross-user = not found);
 * - event_key idempotency: a double-submit/retry never double-awards;
 * - one earn per client per salon-local day (daily cap = one doubled
 *   visit at most), so a stolen owner session cannot mint unbounded
 *   points for one client in a day;
 * - double points only inside the owner's slow window.
 * Clients can never call this: the route requires an owner session.
 */
export function awardLoyaltyPoints(
  userId: number,
  clientId: number,
  input: { eventKey: string; localDate: string; localHour: number },
): LoyaltyAwardResult {
  return withImmediateTransaction(() => {
    const client = getClient(userId, clientId);
    if (!client) return { ok: false, error: "not_found" } as const;
    const settings = getLoyaltySettings(userId);
    if (!settings.enabled) return { ok: false, error: "loyalty_disabled", settings } as const;
    const db = getDb();
    const eventKey = (input.eventKey || "").slice(0, 80) || `auto:${randomBytes(12).toString("hex")}`;
    const balance = loyaltyBalance(userId, clientId);
    const prior = db
      .prepare("SELECT points, source FROM loyalty_events WHERE user_id = ? AND client_id = ? AND event_key = ? AND kind = 'earn'")
      .get(userId, clientId, eventKey) as Row | undefined;
    if (prior) {
      return {
        ok: true, balance, pointsAwarded: Number(prior.points),
        doubled: String(prior.source).includes("double"), already: true, capped: false, settings,
      } as const;
    }
    const earnedToday = db
      .prepare(
        `SELECT COUNT(*) AS n FROM loyalty_events
         WHERE user_id = ? AND client_id = ? AND kind = 'earn' AND local_date = ?`,
      )
      .get(userId, clientId, input.localDate) as Row;
    if (Number(earnedToday.n) > 0) {
      return {
        ok: true, balance, pointsAwarded: 0, doubled: false,
        already: false, capped: true, settings,
      } as const;
    }
    const { points, doubled } = pointsForVisit(settings, input.localDate, input.localHour);
    db.prepare(
      `INSERT INTO loyalty_events
         (user_id, client_id, kind, points, balance_after, event_key, source, local_date, created_at)
       VALUES (?, ?, 'earn', ?, ?, ?, ?, ?, ?)`,
    ).run(
      userId, clientId, points, balance + points, eventKey,
      doubled ? "owner_tap_double" : "owner_tap",
      input.localDate, new Date().toISOString(),
    );
    return {
      ok: true, balance: balance + points, pointsAwarded: points,
      doubled, already: false, capped: false, settings,
    } as const;
  });
}

export type LoyaltyRedeemResult =
  | {
      ok: true;
      balance: number;
      pointsRedeemed: number;
      already: boolean;
      settings: LoyaltySettings;
    }
  | {
      ok: false;
      error: "not_found" | "insufficient_points";
      balance?: number;
      settings?: LoyaltySettings;
    };

/**
 * Redeem the reward perk: deducts exactly the threshold in the same
 * transaction that checks the balance, so the ledger can never go
 * negative and a double-tap with a fresh key fails on insufficient
 * points instead of redeeming twice. Works even if loyalty was since
 * switched off — earned points are always honoured.
 */
export function redeemLoyaltyPoints(
  userId: number,
  clientId: number,
  input: { eventKey: string; localDate: string },
): LoyaltyRedeemResult {
  return withImmediateTransaction(() => {
    const client = getClient(userId, clientId);
    if (!client) return { ok: false, error: "not_found" } as const;
    const settings = getLoyaltySettings(userId);
    const db = getDb();
    const eventKey = (input.eventKey || "").slice(0, 80) || `auto:${randomBytes(12).toString("hex")}`;
    const balance = loyaltyBalance(userId, clientId);
    const prior = db
      .prepare("SELECT points FROM loyalty_events WHERE user_id = ? AND client_id = ? AND event_key = ? AND kind = 'redeem'")
      .get(userId, clientId, eventKey) as Row | undefined;
    if (prior) {
      return {
        ok: true, balance, pointsRedeemed: Math.abs(Number(prior.points)),
        already: true, settings,
      } as const;
    }
    if (balance < settings.rewardThreshold) {
      return { ok: false, error: "insufficient_points", balance, settings } as const;
    }
    db.prepare(
      `INSERT INTO loyalty_events
         (user_id, client_id, kind, points, balance_after, event_key, source, local_date, created_at)
       VALUES (?, ?, 'redeem', ?, ?, ?, 'owner_redeem', ?, ?)`,
    ).run(
      userId, clientId, -settings.rewardThreshold,
      balance - settings.rewardThreshold, eventKey,
      input.localDate, new Date().toISOString(),
    );
    return {
      ok: true, balance: balance - settings.rewardThreshold,
      pointsRedeemed: settings.rewardThreshold, already: false, settings,
    } as const;
  });
}

export interface LoyaltyCard {
  clientId: number;
  userId: number;
  clientName: string;
  salonName: string;
  city: string;
  bookingLink: string;
  balance: number;
  settings: LoyaltySettings;
  events: { kind: string; points: number; balanceAfter: number; localDate: string; createdAt: string }[];
  pushOptIn: boolean;
  locationOptIn: boolean;
}

function latestClientConsentAction(
  userId: number,
  clientId: number,
  domain: ConsentDomain,
): string {
  const row = getDb()
    .prepare(
      `SELECT action FROM consent_events
       WHERE user_id = ? AND client_id = ? AND domain = ? ORDER BY id DESC LIMIT 1`,
    )
    .get(userId, clientId, domain) as Row | undefined;
  return row ? String(row.action) : "";
}

/**
 * Public points-card lookup by raw token (hashed before query). Shows
 * only first-name-level card data — never phone/email/consent detail.
 * A guessed token is a 256-bit search; wrong shape never hits the DB.
 */
export function getLoyaltyCardByToken(token: string): LoyaltyCard | null {
  if (!isCardTokenShape(token)) return null;
  const db = getDb();
  const row = db
    .prepare(
      `SELECT c.id AS client_id, c.user_id, c.name, p.salon_name, p.city,
              p.booking_link, p.loyalty_enabled, p.loyalty_points_per_visit,
              p.loyalty_reward_threshold, p.loyalty_reward_perk,
              p.loyalty_double_days, p.loyalty_double_until_hour
       FROM clients c JOIN profiles p ON p.user_id = c.user_id
       WHERE c.loyalty_card_token_hash = ?`,
    )
    .get(hashCardToken(token)) as Row | undefined;
  if (!row) return null;
  const userId = Number(row.user_id);
  const clientId = Number(row.client_id);
  const events = db
    .prepare(
      `SELECT kind, points, balance_after, local_date, created_at
       FROM loyalty_events WHERE user_id = ? AND client_id = ?
       ORDER BY id DESC LIMIT 10`,
    )
    .all(userId, clientId) as Row[];
  return {
    clientId,
    userId,
    clientName: String(row.name),
    salonName: String(row.salon_name),
    city: String(row.city),
    bookingLink: String(row.booking_link ?? ""),
    balance: loyaltyBalance(userId, clientId),
    settings: mapLoyaltySettings(row),
    events: events.map((e) => ({
      kind: String(e.kind),
      points: Number(e.points),
      balanceAfter: Number(e.balance_after),
      localDate: String(e.local_date),
      createdAt: String(e.created_at),
    })),
    pushOptIn: latestClientConsentAction(userId, clientId, "customer_push") === "granted",
    locationOptIn: latestClientConsentAction(userId, clientId, "customer_location") === "granted",
  };
}

/**
 * Push / nearby-perk opt-in from the points card. This records consent
 * (or revocation) in the append-only ledger ONLY: no push subscription
 * is stored because no VAPID/provider is configured yet, and no
 * location is collected or tracked. Separate domains: push consent
 * never implies location consent, and neither implies SMS/email.
 */
export function recordCardOptIn(
  token: string,
  input: { push?: boolean; locationPerks?: boolean },
): { pushOptIn: boolean; locationOptIn: boolean } | null {
  if (!isCardTokenShape(token)) return null;
  return withImmediateTransaction(() => {
    const card = getLoyaltyCardByToken(token);
    if (!card) return null;
    const apply = (
      domain: ConsentDomain,
      channel: string,
      wanted: boolean | undefined,
      current: boolean,
      detail: string,
    ) => {
      if (wanted === undefined || wanted === current) return current;
      recordConsentEvent({
        userId: card.userId,
        clientId: card.clientId,
        domain,
        action: wanted ? "granted" : "revoked",
        channel,
        source: "loyalty_card",
        detail,
      });
      return wanted;
    };
    const pushOptIn = apply(
      "customer_push", "push", input.push, card.pushOptIn,
      "interest_only_push_not_configured",
    );
    const locationOptIn = apply(
      "customer_location", "location", input.locationPerks, card.locationOptIn,
      "interest_only_no_location_collected",
    );
    return { pushOptIn, locationOptIn };
  });
}

export interface ConsentSignupResult {
  status: "confirmed" | "pending" | "pending_sms" | "already";
  discountCode: string;
  confirmToken: string;
  unsubscribeToken: string;
  /** Points-card token, only ever for a brand-new client row. */
  cardToken: string;
  clientId: number;
}

/**
 * Record a public join signup. Dedupes by phone/email within the salon,
 * stores source + consent timestamp, and either confirms immediately
 * (phone-only, or email when no email channel is configured) or parks the
 * client as pending until the double-opt-in link is clicked.
 */
function recordConsentSignupInner(input: {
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
  // Only the ticked channel is stored: a phone typed but not consented
  // (or vice versa) is dropped, never kept "just in case".
  if (!input.smsConsent) input = { ...input, phone: "" };
  if (!input.emailConsent) input = { ...input, email: "" };
  if (!input.phone && !input.email) {
    return { status: "already", discountCode: "", confirmToken: "", unsubscribeToken: "", cardToken: "", clientId: 0 };
  }
  const byPhone = input.phone
    ? (db.prepare("SELECT * FROM clients WHERE user_id = ? AND phone = ? ORDER BY id ASC LIMIT 1")
        .get(input.salonUserId, input.phone) as Row | undefined)
    : undefined;
  let byEmail = input.email
    ? (db.prepare("SELECT * FROM clients WHERE user_id = ? AND email = ? COLLATE NOCASE ORDER BY id ASC LIMIT 1")
        .get(input.salonUserId, input.email) as Row | undefined)
    : undefined;
  if (input.email && !byEmail) {
    // Alias minting: a+1@ / a+2@ / Gmail dots are one inbox, one code.
    const domain = input.email.split("@")[1] ?? "";
    // Alias families span domains (Proton/Yahoo): search the whole family
    // or a pm.me signup would mint a second code for a proton.me client.
    const family = ["proton.me", "protonmail.com", "pm.me"].includes(domain)
      ? ["proton.me", "protonmail.com", "pm.me"]
      : ["yahoo.com", "ymail.com"].includes(domain)
        ? ["yahoo.com", "ymail.com"]
        : [domain];
    const candidates = family.flatMap((d) =>
      db.prepare("SELECT * FROM clients WHERE user_id=? AND email LIKE ? ORDER BY id ASC LIMIT 1000").all(input.salonUserId, `%@${d}`) as Row[],
    );
    byEmail = candidates.find((r)=>trialEmailHash(String(r.email))===trialEmailHash(input.email));
  }
  // Phone and email are unverified identifiers at this public endpoint.
  // If they point at different people, never merge/overwrite either row
  // and never disclose an existing code/token to the submitter.
  if (byPhone && byEmail && Number(byPhone.id) !== Number(byEmail.id)) {
    return {
      status: "already", discountCode: "", confirmToken: "",
      unsubscribeToken: "", cardToken: "", clientId: Number(byPhone.id),
    };
  }
  const existing = byPhone ?? byEmail;
  const salon = db.prepare("SELECT plan FROM users WHERE id = ?").get(input.salonUserId) as Row | undefined;
  const joinCap = Math.min(MAX_CLIENTS_PER_SALON, entitlementsFor(String(salon?.plan ?? "free")).maxClients);
  if (!existing && countClients(input.salonUserId) >= joinCap) {
    return { status:"already", discountCode:"", confirmToken:"", unsubscribeToken:"", cardToken:"", clientId:0 };
  }
  const identityConflict =
    Boolean(existing) &&
    ((input.phone && String(existing?.phone ?? "") && String(existing?.phone) !== input.phone) ||
      (input.email && String(existing?.email ?? "") &&
        String(existing?.email).toLowerCase() !== input.email.toLowerCase()));
  if (identityConflict && existing) {
    return {
      status: "already", discountCode: "", confirmToken: "",
      unsubscribeToken: "", cardToken: "", clientId: Number(existing.id),
    };
  }
  // Adding a NEW contact to an existing record requires the matched
  // channel to already be confirmed. Otherwise anyone who knows a
  // client's phone could attach their own email, confirm it, and take
  // over the record (and its discount code).
  if (existing) {
    const addsPhone = Boolean(input.phone && !String(existing.phone ?? ""));
    const addsEmail = Boolean(input.email && !String(existing.email ?? ""));
    const matchedConfirmed =
      (byPhone && String(existing.consent_sms ?? "") === "confirmed") ||
      (byEmail && String(existing.consent_email ?? "") === "confirmed");
    if ((addsPhone || addsEmail) && !matchedConfirmed) {
      return {
        status: "already", discountCode: "", confirmToken: "",
        unsubscribeToken: "", cardToken: "", clientId: Number(existing.id),
      };
    }
  }
  // Channel-split consent (Klaviyo/Attentive standard): SMS and email are
  // separate permissions, each with its own timestamp + ledger event.
  // SMS stays pending until a provider double opt-in (reply YES) exists;
  // email confirms via link when a channel is configured.
  const prevSms = String(existing?.consent_sms ?? "unknown");
  const prevEmail = String(existing?.consent_email ?? "unknown");
  const wantsSms = Boolean(input.phone && input.smsConsent);
  const wantsEmail = Boolean(input.email && input.emailConsent);
  const smsStatus = !wantsSms
    ? prevSms
    : prevSms === "confirmed"
      ? "confirmed"
      : prevSms === "opted_out"
        ? "opted_out"
        : "pending";
  const emailStatus = !wantsEmail
    ? prevEmail
    : prevEmail === "confirmed"
      ? "confirmed"
      : prevEmail === "opted_out"
        ? "opted_out"
        : "pending";
  const status =
    smsStatus === "confirmed" || emailStatus === "confirmed"
      ? "confirmed"
      : smsStatus === "pending" || emailStatus === "pending"
        ? "pending"
        : smsStatus === "opted_out" || emailStatus === "opted_out"
          ? "opted_out"
          : String(existing?.consent_status ?? "pending");
  // A NEW channel consent (or re-consent after opt-out) is recorded even
  // when the other channel was already confirmed — no early return.
  const smsChanged = wantsSms && prevSms !== smsStatus;
  const emailChanged = wantsEmail && prevEmail !== emailStatus;
  const needsConfirmEmail =
    wantsEmail && (emailStatus === "pending" || emailStatus === "opted_out");
  if (
    existing &&
    String(existing.consent_status) === "confirmed" &&
    !smsChanged &&
    !emailChanged &&
    !needsConfirmEmail
  ) {
    return {
      status: "already",
      discountCode: "",
      confirmToken: "",
      unsubscribeToken: "", cardToken: "",
      clientId: Number(existing.id),
    };
  }
  const recentConfirm =
    Boolean(existing?.confirm_token_hash) &&
    String(existing?.confirm_expires_at ?? "") > now &&
    Date.now() - Date.parse(String(existing?.consent_at ?? "")) < 15 * 60_000;
  const confirmToken =
    needsConfirmEmail && !recentConfirm
      ? randomBytes(24).toString("base64url")
      : "";
  const legacyUnsubscribeToken = String(existing?.unsubscribe_token ?? "");
  const unsubscribeToken = existing
    ? legacyUnsubscribeToken
    : randomBytes(24).toString("base64url");
  const unsubscribeHash = unsubscribeToken
    ? createHash("sha256").update(unsubscribeToken).digest("hex")
    : String(existing?.unsubscribe_token_hash ?? "");
  const discountCode =
    String(existing?.discount_code ?? "") ||
    discountCodeFor(input.discountPercent, randomBytes(4).toString("hex"));
  // Points card: minted only for a brand-new row when loyalty is on.
  // An existing client's card link is NEVER re-disclosed to an
  // unverified public submitter who merely knows their phone/email —
  // the owner can rotate and hand over a fresh link in person, and
  // email confirmation rotates the token to the verified inbox.
  const cardToken =
    !existing && getLoyaltySettings(input.salonUserId).enabled
      ? randomBytes(24).toString("base64url")
      : "";
  const smsAt = smsChanged ? now : String(existing?.consent_sms_at ?? "");
  const emailAt = emailChanged ? now : String(existing?.consent_email_at ?? "");
  const fields = [
    String(existing?.name ?? "") && String(existing?.name) !== "Guest"
      ? String(existing?.name)
      : input.name || String(existing?.name ?? "") || "Guest",
    String(existing?.phone ?? "") || input.phone,
    String(existing?.email ?? "") || input.email,
    status,
    input.source.slice(0, 60),
    now,
    status === "confirmed" ? now : String(existing?.consent_confirmed_at ?? ""),
    discountCode,
    confirmToken
      ? createHash("sha256").update(confirmToken).digest("hex")
      : String(existing?.confirm_token_hash ?? ""),
    confirmToken
      ? new Date(Date.now() + 48 * 3600_000).toISOString()
      : String(existing?.confirm_expires_at ?? ""),
    "",
    smsStatus,
    emailStatus,
    smsAt,
    emailAt,
    unsubscribeHash,
  ];
  let clientId: number;
  if (existing) {
    db.prepare(
      `UPDATE clients SET name = ?, phone = ?, email = ?, consent_status = ?,
         consent_source = ?, consent_at = ?, consent_confirmed_at = ?,
         discount_code = ?, confirm_token_hash = ?, confirm_expires_at = ?,
         unsubscribe_token = ?, consent_sms = ?, consent_email = ?,
         consent_sms_at = ?, consent_email_at = ?, unsubscribe_token_hash = ?
       WHERE id = ?`,
    ).run(...fields, Number(existing.id));
    clientId = Number(existing.id);
  } else {
    const info = db
      .prepare(
        `INSERT INTO clients (user_id, name, phone, email, service, last_visit,
           cycle_days, created_at, consent_status, consent_source, consent_at,
           consent_confirmed_at, discount_code, confirm_token_hash,
           confirm_expires_at, unsubscribe_token, consent_sms, consent_email,
           consent_sms_at, consent_email_at, unsubscribe_token_hash,
           loyalty_card_token_hash)
         VALUES (?, ?, ?, ?, '', ?, 21, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .run(
        input.salonUserId,
        fields[0], fields[1], fields[2],
        now.slice(0, 10), now,
        fields[3], fields[4], fields[5], fields[6], fields[7], fields[8],
        fields[9], fields[10], fields[11], fields[12], fields[13], fields[14],
        fields[15], cardToken ? hashCardToken(cardToken) : "",
      );
    clientId = Number(info.lastInsertRowid);
  }
  if (smsChanged) {
    recordConsentEvent({
      userId: input.salonUserId, clientId, domain: "customer_sms",
      action: smsStatus === "confirmed" ? "confirmed" : "granted",
      channel: "sms", source: input.source, detail: smsStatus,
    });
  }
  if (emailChanged) {
    recordConsentEvent({
      userId: input.salonUserId, clientId, domain: "customer_email",
      action: emailStatus === "confirmed" ? "confirmed" : "granted",
      channel: "email", source: input.source, detail: emailStatus,
    });
  }
  return {
    status:
      status === "confirmed"
        ? "confirmed"
        : emailStatus === "pending"
          ? "pending"
          : "pending_sms",
    discountCode: existing ? "" : discountCode,
    confirmToken,
    unsubscribeToken: existing ? "" : unsubscribeToken,
    cardToken,
    clientId,
  };
}

function confirmConsentByTokenInner(
  token: string,
): { discountCode: string; discountPercent: number; salonName: string; cardToken: string } | null {
  if (!token || token.length > 200) return null;
  const hash = createHash("sha256").update(token).digest("hex");
  const db = getDb();
  const row = db
    .prepare(
      `SELECT c.*, p.salon_name, p.join_discount_percent, p.loyalty_enabled FROM clients c
       JOIN profiles p ON p.user_id = c.user_id
       WHERE c.confirm_token_hash = ? AND c.consent_email IN ('pending', 'opted_out')`,
    )
    .get(hash) as Row | undefined;
  if (!row || String(row.confirm_expires_at) < new Date().toISOString()) return null;
  const now = new Date().toISOString();
  // CAS on the token hash: a double-click/scanner race confirms once.
  const info = db.prepare(
    `UPDATE clients SET consent_status = 'confirmed', consent_email = 'confirmed',
       consent_email_at = ?, consent_confirmed_at = ?,
       confirm_token_hash = '', confirm_expires_at = ''
     WHERE id = ? AND confirm_token_hash = ? AND consent_email IN ('pending', 'opted_out')`,
  ).run(now, now, Number(row.id), hash);
  if (Number(info.changes) === 0) return null;
  recordConsentEvent({
    userId: Number(row.user_id), clientId: Number(row.id),
    domain: "customer_email", action: "confirmed", channel: "email",
    source: "double_opt_in",
  });
  // Verified inbox owns the points card: rotate the token so any link
  // handed out before confirmation (possibly to someone who typed this
  // email) dies here, and only the confirmer receives the live link.
  const cardToken = Number(row.loyalty_enabled ?? 0) === 1
    ? mintLoyaltyCardToken(Number(row.user_id), Number(row.id)) ?? ""
    : "";
  return {
    discountCode: String(row.discount_code ?? ""),
    discountPercent: clampDiscountPercent(Number(row.join_discount_percent ?? 10)),
    salonName: String(row.salon_name),
    cardToken,
  };
}

export type UnsubscribeChannel = "email" | "sms" | "all";

/**
 * Unsubscribe one channel (or all). Lookup is by SHA-256 hash of the
 * token (legacy plaintext column kept only as a fallback for rows minted
 * before hashing, and backfilled on first use). The other channel's
 * consent is untouched; overall status only opts out when no channel
 * remains confirmed/pending.
 */
function unsubscribeByTokenInner(
  token: string,
  channel: UnsubscribeChannel = "all",
): boolean {
  if (!token || token.length > 200) return false;
  const db = getDb();
  const hash = createHash("sha256").update(token).digest("hex");
  const row = db
    .prepare(
      "SELECT * FROM clients WHERE unsubscribe_token_hash = ? OR unsubscribe_token = ? ORDER BY id ASC LIMIT 1",
    )
    .get(hash, token) as Row | undefined;
  if (!row) return false;
  const now = new Date().toISOString();
  const sms =
    channel === "email" ? String(row.consent_sms ?? "unknown") : "opted_out";
  const email =
    channel === "sms" ? String(row.consent_email ?? "unknown") : "opted_out";
  const status =
    sms === "confirmed" || email === "confirmed"
      ? "confirmed"
      : sms === "pending" || email === "pending"
        ? "pending"
        : "opted_out";
  db.prepare(
    `UPDATE clients SET consent_status = ?, consent_sms = ?, consent_email = ?,
       consent_sms_at = CASE WHEN ? != 'email' THEN ? ELSE consent_sms_at END,
       consent_email_at = CASE WHEN ? != 'sms' THEN ? ELSE consent_email_at END,
       confirm_token_hash = CASE WHEN ? != 'sms' THEN '' ELSE confirm_token_hash END,
       unsubscribe_token_hash = ?, unsubscribe_token = ''
     WHERE id = ?`,
  ).run(status, sms, email, channel, now, channel, now, channel, hash, Number(row.id));
  if (channel !== "email") {
    recordConsentEvent({
      userId: Number(row.user_id), clientId: Number(row.id),
      domain: "customer_sms", action: "revoked", channel: "sms",
      source: "unsubscribe_link",
    });
  }
  if (channel !== "sms") {
    recordConsentEvent({
      userId: Number(row.user_id), clientId: Number(row.id),
      domain: "customer_email", action: "revoked", channel: "email",
      source: "unsubscribe_link",
    });
  }
  return true;
}

/** Consent state + ledger event commit atomically. */
export function recordConsentSignup(
  input: Parameters<typeof recordConsentSignupInner>[0],
): ConsentSignupResult {
  return withImmediateTransaction(() => recordConsentSignupInner(input));
}
export function confirmConsentByToken(
  token: string,
): ReturnType<typeof confirmConsentByTokenInner> {
  return withImmediateTransaction(() => confirmConsentByTokenInner(token));
}
export function unsubscribeByToken(
  token: string,
  channel: UnsubscribeChannel = "all",
): boolean {
  return withImmediateTransaction(() => unsubscribeByTokenInner(token, channel));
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
    .prepare(
      `SELECT COUNT(DISTINCT invited.canonical_email_hash) n
       FROM users invited
       JOIN users owner ON owner.id = ?
       WHERE invited.referred_by = ? AND invited.is_guest = 0
         AND invited.canonical_email_hash != owner.canonical_email_hash`,
    )
    .get(userId, userId) as Row;
  return Number(row.n);
}

/**
 * Extra monthly generations earned through referrals. A referred salon only
 * counts once it is on a PAID plan (aged free alt accounts must not farm a
 * permanent bonus) and its email is verified — mirroring
 * aiRequiresVerification, the
 * check is skipped when email sending is not configured, otherwise nobody
 * could ever earn the bonus. Guests never earn or grant it.
 */
export function referralBonus(userId: number): number {
  const db = getDb();
  const requireVerified = Boolean(
    process.env.RESEND_API_KEY && process.env.EMAIL_FROM,
  );
  const verified = requireVerified ? "AND email_verified_at != ''" : "";
  // One bonus per distinct inbox: plus-tag/Gmail-dot aliases of the owner
  // or of an earlier account never farm extra generations.
  const referrals = db
    .prepare(
      `SELECT COUNT(DISTINCT invited.canonical_email_hash) n
       FROM users invited
       JOIN users owner ON owner.id = ?
       WHERE invited.referred_by = ? AND invited.is_guest = 0
         AND invited.canonical_email_hash != owner.canonical_email_hash
         AND NOT EXISTS (SELECT 1 FROM referral_history rh WHERE rh.email_hash=invited.canonical_email_hash)
         AND invited.plan IN ('starter','pro')
         ${verified.replaceAll("email_verified_at", "invited.email_verified_at")}
         AND NOT EXISTS (
           SELECT 1 FROM users earlier
           WHERE earlier.canonical_email_hash = invited.canonical_email_hash
             AND earlier.is_guest = 0 AND earlier.id < invited.id
         )`,
    )
    .get(userId, userId) as Row;
  const self = db
    .prepare(
      `SELECT COUNT(*) n FROM users me
       JOIN users referrer ON referrer.id = me.referred_by
       WHERE me.id = ? AND me.is_guest = 0 AND referrer.is_guest = 0
         AND me.canonical_email_hash != referrer.canonical_email_hash
         AND NOT EXISTS (SELECT 1 FROM referral_history rh WHERE rh.email_hash=me.canonical_email_hash)
         AND me.plan IN ('starter','pro')
         ${requireVerified ? "AND me.email_verified_at != ''" : ""}
         AND NOT EXISTS (
           SELECT 1 FROM users earlier
           WHERE earlier.canonical_email_hash = me.canonical_email_hash
             AND earlier.is_guest = 0 AND earlier.id < me.id
         )`,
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
  const status = String(row.status);
  return {
    id: Number(row.id),
    provider: String(row.provider) === "google" ? "google" : "meta",
    channel: String(row.channel) as PublishChannel,
    externalId: String(row.external_id),
    displayName: String(row.display_name),
    scopes: String(row.scopes),
    status:
      status === "revoked" || status === "error" || status === "pending_selection"
        ? (status as ConnectedAccount["status"])
        : "connected",
    grantId: String(row.grant_id ?? ""),
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
    selectionExpiresAt: String(row.selection_expires_at ?? ""),
  };
}

export interface ConnectedAccountInput {
  provider: PublishProvider;
  channel: PublishChannel;
  externalId: string;
  displayName: string;
  tokenEncrypted: string;
  tokenFp: string;
  grantId: string;
  scopes: string;
}

/**
 * Store a discovered channel. A channel the owner already connected stays
 * connected (token refresh); a NEW channel lands as pending_selection and
 * cannot publish until the owner explicitly picks it on the selection
 * screen. Reconnecting never silently re-adds a channel they removed.
 */
export function upsertConnectedAccount(
  userId: number,
  input: ConnectedAccountInput & { selectionExpiresAt?: string },
): ConnectedAccount {
  const now = new Date().toISOString();
  const existing = getDb()
    .prepare(
      "SELECT * FROM connected_accounts WHERE user_id = ? AND channel = ? AND external_id = ?",
    )
    .get(userId, input.channel, input.externalId) as Row | undefined;
  const wasConnected = existing && String(existing.status) === "connected";
  getDb()
    .prepare(
      `INSERT INTO connected_accounts
         (user_id, provider, channel, external_id, display_name, token_encrypted,
          token_fp, grant_id, scopes, status, selection_expires_at, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(user_id, channel, external_id) DO UPDATE SET
         provider = excluded.provider,
         display_name = excluded.display_name,
         token_encrypted = excluded.token_encrypted,
         token_fp = excluded.token_fp,
         grant_id = excluded.grant_id,
         scopes = excluded.scopes,
         status = CASE WHEN connected_accounts.status = 'connected'
                       THEN 'connected' ELSE 'pending_selection' END,
         selection_expires_at = CASE WHEN connected_accounts.status = 'connected'
                       THEN '' ELSE excluded.selection_expires_at END,
         updated_at = excluded.updated_at`,
    )
    .run(
      userId,
      input.provider,
      input.channel,
      input.externalId,
      input.displayName,
      input.tokenEncrypted,
      input.tokenFp,
      input.grantId,
      input.scopes,
      wasConnected ? "connected" : "pending_selection",
      wasConnected ? "" : (input.selectionExpiresAt ?? ""),
      now,
      now,
    );
  const row = getDb()
    .prepare(
      "SELECT * FROM connected_accounts WHERE user_id = ? AND channel = ? AND external_id = ?",
    )
    .get(userId, input.channel, input.externalId) as Row;
  return mapConnectedAccount(row);
}

export function listConnectedAccounts(userId: number): ConnectedAccount[] {
  // Expired pending selections are deleted, never silently connected.
  getDb()
    .prepare(
      `DELETE FROM connected_accounts
       WHERE user_id = ? AND status = 'pending_selection'
         AND selection_expires_at != '' AND selection_expires_at <= ?`,
    )
    .run(userId, new Date().toISOString());
  const rows = getDb()
    .prepare("SELECT * FROM connected_accounts WHERE user_id = ? ORDER BY id ASC")
    .all(userId) as Row[];
  return rows.map(mapConnectedAccount);
}

/** Internal only: returns the encrypted token for the publish runner. */
export function getConnectedAccountSecret(
  userId: number,
  accountId: number,
): { account: ConnectedAccount; tokenEncrypted: string; tokenFp: string } | null {
  const row = getDb()
    .prepare("SELECT * FROM connected_accounts WHERE id = ? AND user_id = ?")
    .get(accountId, userId) as Row | undefined;
  if (!row) return null;
  return {
    account: mapConnectedAccount(row),
    tokenEncrypted: String(row.token_encrypted),
    tokenFp: String(row.token_fp ?? ""),
  };
}

/**
 * Confirm the owner's channel selection after OAuth: chosen pending
 * channels become connected; unchosen pending channels of the same grant
 * are deleted (their tokens are not kept). Returns connected ids.
 */
export function confirmChannelSelection(
  userId: number,
  grantId: string,
  selectedIds: number[],
): number[] {
  const db = getDb();
  const now = new Date().toISOString();
  return withImmediateTransaction(() => {
    const pending = db
      .prepare(
        `SELECT id FROM connected_accounts
         WHERE user_id = ? AND grant_id = ? AND status = 'pending_selection'
           AND (selection_expires_at = '' OR selection_expires_at > ?)`,
      )
      .all(userId, grantId, now) as Row[];
    const pendingIds = pending.map((r) => Number(r.id));
    const chosen = pendingIds.filter((id) => selectedIds.includes(id));
    for (const id of chosen) {
      db.prepare(
        `UPDATE connected_accounts
         SET status = 'connected', selection_expires_at = '', updated_at = ?
         WHERE id = ? AND user_id = ? AND status = 'pending_selection'`,
      ).run(now, id, userId);
    }
    for (const id of pendingIds) {
      if (!chosen.includes(id)) {
        db.prepare("DELETE FROM connected_accounts WHERE id = ? AND user_id = ?")
          .run(id, userId);
      }
    }
    // Expired pending rows of this grant go too.
    db.prepare(
      `DELETE FROM connected_accounts WHERE user_id = ? AND grant_id = ?
         AND status = 'pending_selection'`,
    ).run(userId, grantId);
    if (chosen.length) recordFunnelEvent(userId, "channel_connected");
    return chosen;
  });
}

/** Cancel a pending selection: delete every pending channel of the grant. */
export function cancelChannelSelection(userId: number, grantId: string): number {
  const info = getDb()
    .prepare(
      `DELETE FROM connected_accounts WHERE user_id = ? AND grant_id = ?
         AND status = 'pending_selection'`,
    )
    .run(userId, grantId);
  return Number(info.changes);
}

export function deleteConnectedAccount(userId: number, accountId: number): boolean {
  const info = getDb()
    .prepare("DELETE FROM connected_accounts WHERE id = ? AND user_id = ?")
    .run(accountId, userId);
  return Number(info.changes) > 0;
}

/** Channels of the same OAuth grant (exact grant_id match). */
export function listGrantAccounts(
  userId: number,
  grantId: string,
): ConnectedAccount[] {
  if (!grantId) return [];
  const rows = getDb()
    .prepare(
      "SELECT * FROM connected_accounts WHERE user_id = ? AND grant_id = ? ORDER BY id ASC",
    )
    .all(userId, grantId) as Row[];
  return rows.map(mapConnectedAccount);
}

/**
 * Channels sharing the exact provider token, by HMAC fingerprint (not
 * ciphertext, whose IV differs per row). Legacy rows without a
 * fingerprint fall back to ciphertext equality.
 */
export function listAccountIdsSharingToken(userId: number, accountId: number): number[] {
  const rows = getDb().prepare(
    `SELECT id FROM connected_accounts WHERE user_id = ? AND (
       (token_fp != '' AND token_fp = (
         SELECT token_fp FROM connected_accounts WHERE user_id = ? AND id = ?))
       OR (token_fp = '' AND token_encrypted = (
         SELECT token_encrypted FROM connected_accounts WHERE user_id = ? AND id = ?))
     )`,
  ).all(userId, userId, accountId, userId, accountId) as Row[];
  return rows.map((r) => Number(r.id));
}

/** True while any of these accounts has a job mid-publish (lease held). */
export function hasPublishingJobForAccounts(
  userId: number,
  accountIds: number[],
): boolean {
  if (!accountIds.length) return false;
  const marks = accountIds.map(() => "?").join(",");
  const row = getDb()
    .prepare(
      `SELECT id FROM publish_jobs WHERE user_id = ? AND account_id IN (${marks})
         AND status = 'publishing' LIMIT 1`,
    )
    .get(userId, ...accountIds) as Row | undefined;
  return Boolean(row);
}

/** Remove disconnected ids from automation defaults (never widen scope). */
export function pruneAutomationAccountIds(
  userId: number,
  removedIds: number[],
): void {
  if (!removedIds.length) return;
  const rule = getAutomationRule(userId);
  const kept = rule.defaultAccountIds.filter((id) => !removedIds.includes(id));
  if (kept.length === rule.defaultAccountIds.length) return;
  getDb()
    .prepare(
      "UPDATE automation_rules SET default_account_ids = ?, updated_at = ? WHERE user_id = ?",
    )
    .run(JSON.stringify(kept), new Date().toISOString(), userId);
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
    providerCreationId: String(row.provider_creation_id ?? ""),
    publishPhase: String(row.publish_phase ?? "") as PublishJob["publishPhase"],
    leaseExpiresAt: String(row.lease_expires_at ?? ""),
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
  if (input.mediaId) {
    const when = input.scheduledAt ? Date.parse(input.scheduledAt) : Date.now();
    const keepUntil = new Date((Number.isFinite(when)?when:Date.now()) + 48*3600_000).toISOString();
    getDb().prepare("UPDATE publish_media SET expires_at=? WHERE id=? AND user_id=? AND expires_at<?").run(keepUntil,input.mediaId,userId,keepUntil);
  }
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

export type PublishJobPatch = Partial<{
  status: PublishJobStatus;
  externalPostId: string;
  error: string;
  publishedAt: string;
  attempts: number;
  scheduledAt: string;
  providerCreationId: string;
  publishPhase: string;
  leaseToken: string;
  leaseExpiresAt: string;
}>;

function jobPatchSets(patch: PublishJobPatch): { sets: string[]; values: unknown[] } {
  const sets: string[] = ["updated_at = ?"];
  const values: unknown[] = [new Date().toISOString()];
  const columns: [keyof PublishJobPatch, string][] = [
    ["status", "status"], ["externalPostId", "external_post_id"],
    ["error", "error"], ["publishedAt", "published_at"],
    ["attempts", "attempts"], ["scheduledAt", "scheduled_at"],
    ["providerCreationId", "provider_creation_id"],
    ["publishPhase", "publish_phase"], ["leaseToken", "lease_token"],
    ["leaseExpiresAt", "lease_expires_at"],
  ];
  for (const [key, column] of columns) {
    if (patch[key] !== undefined) { sets.push(`${column} = ?`); values.push(patch[key]); }
  }
  return { sets, values };
}

/** Unconditional update: owner-initiated transitions use the CAS helpers. */
export function updatePublishJob(jobId: number, patch: PublishJobPatch): void {
  const { sets, values } = jobPatchSets(patch);
  values.push(jobId);
  getDb().prepare(`UPDATE publish_jobs SET ${sets.join(", ")} WHERE id = ?`).run(...(values as never[]));
}

/**
 * Runner write fenced by lease: only the lease holder may mutate a
 * publishing job. A stale runner whose lease was reclaimed writes
 * nothing and gets false.
 */
export function updatePublishJobWithLease(
  jobId: number,
  leaseToken: string,
  patch: PublishJobPatch,
): boolean {
  if (!leaseToken) return false;
  const { sets, values } = jobPatchSets(patch);
  values.push(jobId, leaseToken);
  const info = getDb()
    .prepare(
      `UPDATE publish_jobs SET ${sets.join(", ")}
       WHERE id = ? AND status = 'publishing' AND lease_token = ?`,
    )
    .run(...(values as never[]));
  return Number(info.changes) > 0;
}

/** Extend the lease (heartbeat while polling); false when fenced out. */
export function heartbeatPublishJob(
  jobId: number,
  leaseToken: string,
  leaseExpiresAt: string,
): boolean {
  const info = getDb()
    .prepare(
      `UPDATE publish_jobs SET lease_expires_at = ?, updated_at = ?
       WHERE id = ? AND status = 'publishing' AND lease_token = ?`,
    )
    .run(leaseExpiresAt, new Date().toISOString(), jobId, leaseToken);
  return Number(info.changes) > 0;
}

/**
 * Atomically claim a due approved job under a lease, incrementing
 * attempts in the same UPDATE. Due time and the attempts cap are part
 * of the CAS, so a stale listing can never claim early or past the cap.
 * Returns the claimed job (attempts already incremented) or null.
 */
export function claimPublishJob(
  jobId: number,
  leaseToken: string,
  leaseExpiresAt: string,
  nowIso: string,
  maxAttempts: number,
): PublishJob | null {
  const info = getDb()
    .prepare(
      `UPDATE publish_jobs
       SET status = 'publishing', lease_token = ?, lease_expires_at = ?,
           publish_phase = CASE WHEN publish_phase = '' THEN 'claimed'
                                ELSE publish_phase END,
           attempts = attempts + 1, updated_at = ?
       WHERE id = ? AND status = 'approved' AND attempts < ?
         AND (scheduled_at = '' OR scheduled_at <= ?)`,
    )
    .run(leaseToken, leaseExpiresAt, nowIso, jobId, maxAttempts, nowIso);
  if (Number(info.changes) === 0) return null;
  const row = getDb()
    .prepare("SELECT * FROM publish_jobs WHERE id = ?")
    .get(jobId) as Row;
  return mapPublishJob(row);
}

/**
 * Owner transition CAS: approve/retry only from the expected states,
 * clearing any stale lease. False when another action won the race.
 */
export function transitionPublishJob(
  userId: number,
  jobId: number,
  fromStatuses: PublishJobStatus[],
  patch: PublishJobPatch,
): boolean {
  if (!fromStatuses.length) return false;
  const { sets, values } = jobPatchSets({
    leaseToken: "", leaseExpiresAt: "", ...patch,
  });
  const marks = fromStatuses.map(() => "?").join(",");
  values.push(jobId, userId, ...fromStatuses);
  const info = getDb()
    .prepare(
      `UPDATE publish_jobs SET ${sets.join(", ")}
       WHERE id = ? AND user_id = ? AND status IN (${marks})`,
    )
    .run(...(values as never[]));
  return Number(info.changes) > 0;
}


// Uploaded publish photos: stored as blobs, served only via signed expiring
// URLs for the provider to fetch, deleted after a successful post.
export const PUBLISH_MEDIA_MAX_COUNT = 50;
export const PUBLISH_MEDIA_MAX_BYTES = 100 * 1024 * 1024;

export function createPublishMedia(userId: number, id: string, mime: string, data: Buffer): boolean {
  const now = new Date();
  return withImmediateTransaction(() => {
    // Expired, unattached photos never count against the owner.
    getDb().prepare(
      `DELETE FROM publish_media
       WHERE user_id = ? AND expires_at <= ?
         AND NOT EXISTS (SELECT 1 FROM publish_jobs
           WHERE publish_jobs.media_id = publish_media.id
             AND publish_jobs.status IN ('pending_approval','approved','publishing','failed','uncertain'))`,
    ).run(userId, now.toISOString());
    const usage = getDb().prepare(
      "SELECT COUNT(*) n, COALESCE(SUM(size),0) bytes FROM publish_media WHERE user_id = ?",
    ).get(userId) as Row;
    if (
      Number(usage.n) >= PUBLISH_MEDIA_MAX_COUNT ||
      Number(usage.bytes) + data.length > PUBLISH_MEDIA_MAX_BYTES
    ) return false;
    getDb().prepare(
      "INSERT INTO publish_media (id, user_id, mime, size, data, created_at, expires_at) VALUES (?, ?, ?, ?, ?, ?, ?)",
    ).run(id, userId, mime, data.length, data, now.toISOString(), new Date(now.getTime() + 7 * 24 * 3600_000).toISOString());
    return true;
  });
}
export function getPublishMedia(id: string): { userId: number; mime: string; data: Buffer; expiresAt: string } | null {
  const row = getDb().prepare("SELECT * FROM publish_media WHERE id = ?").get(id) as Row | undefined;
  if (!row) return null;
  return { userId: Number(row.user_id), mime: String(row.mime), data: Buffer.from(row.data as Uint8Array), expiresAt: String(row.expires_at) };
}
export function deletePublishMedia(id: string): void {
  if (!id) return;
  // Shared media: never delete a photo another live/retryable job needs.
  getDb().prepare(
    `DELETE FROM publish_media WHERE id = ?
     AND NOT EXISTS (SELECT 1 FROM publish_jobs
       WHERE publish_jobs.media_id = publish_media.id
         AND publish_jobs.status IN ('pending_approval','approved','publishing','failed','uncertain'))`,
  ).run(id);
}

export function cancelPublishJobsForAccounts(userId: number, accountIds: number[]): number {
  if (!accountIds.length) return 0;
  const marks = accountIds.map(() => "?").join(",");
  const info = getDb().prepare(
    `UPDATE publish_jobs SET status = 'cancelled', lease_token = '', lease_expires_at = ''
     WHERE user_id = ? AND account_id IN (${marks})
       AND status IN ('pending_approval','approved','failed')`,
  ).run(userId, ...accountIds);
  return Number(info.changes);
}
export function cleanupExpiredPublishMedia(nowIso: string): number {
  // Never delete a photo an active/failed job still needs (retry included).
  // Uncertain jobs keep their media too: the owner may still retry them.
  const info = getDb().prepare(
    `DELETE FROM publish_media WHERE expires_at <= ?
     AND NOT EXISTS (SELECT 1 FROM publish_jobs
       WHERE publish_jobs.media_id = publish_media.id
         AND publish_jobs.status IN ('pending_approval','approved','publishing','failed','uncertain'))`,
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
           AND publish_jobs.status IN ('pending_approval','approved','publishing','failed','uncertain'))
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

/**
 * Reclaim jobs whose lease expired (runner died mid-post). They become
 * uncertain — the post may already be live — and the lease is cleared so
 * the dead runner is fenced out. Jobs with a live lease are untouched.
 * Legacy rows without a lease fall back to the updated_at cutoff.
 */
export function reclaimStuckPublishJobs(nowIso: string): number {
  const info = getDb().prepare(
    `UPDATE publish_jobs
     SET status = 'uncertain', lease_token = '', lease_expires_at = '',
         error = 'The runner stopped mid-post; the post may already be live. Check the channel before retrying.',
         updated_at = ?
     WHERE status = 'publishing'
       AND ((lease_expires_at != '' AND lease_expires_at <= ?)
            OR (lease_expires_at = '' AND updated_at <= ?))`,
  ).run(nowIso, nowIso, new Date(Date.parse(nowIso) - 15 * 60_000).toISOString());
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
/** Approve exactly the pending jobs the owner previewed — never jobs that
 * arrived after the preview. Returns how many actually moved. */
export function approvePendingJobs(userId: number, jobIds: number[]): number {
  const ids = [...new Set(jobIds.filter((id) => Number.isInteger(id) && id > 0))].slice(0, 200);
  if (!ids.length) return 0;
  const placeholders = ids.map(() => "?").join(",");
  const info = getDb().prepare(
    `UPDATE publish_jobs SET status='approved', lease_token='', lease_expires_at='', error='', attempts=0, updated_at=? WHERE user_id=? AND status='pending_approval' AND id IN (${placeholders})`,
  ).run(new Date().toISOString(), userId, ...ids);
  if (Number(info.changes) > 0) recordFunnelEvent(userId, "publish_approved");
  return Number(info.changes);
}
export function hasPublishJobFor(userId: number, contentItemId: number, accountId: number): boolean {
  const row = getDb().prepare("SELECT id FROM publish_jobs WHERE user_id=? AND content_item_id=? AND account_id=? AND status IN ('pending_approval','approved','publishing','published','uncertain')")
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
export function markConfirmSent(jobId: number): boolean {
  const info = getDb()
    .prepare(
      "UPDATE publish_jobs SET confirm_sent_at = ? WHERE id = ? AND status = 'pending_approval' AND confirm_sent_at = ''",
    )
    .run(new Date().toISOString(), jobId);
  return Number(info.changes) > 0;
}

export function getDbJobOwner(jobId: number): number | null {
  const row = getDb().prepare("SELECT user_id FROM publish_jobs WHERE id = ?").get(jobId) as Row | undefined;
  return row ? Number(row.user_id) : null;
}

/** Remove a dedup row for a retryable webhook outcome (config/identity). */
export function deleteStripeEvent(eventId: string): void {
  if (!eventId) return;
  getDb().prepare("DELETE FROM stripe_events WHERE event_id = ?").run(eventId);
}
