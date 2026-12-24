import { generateCalendar } from "./ai.ts";
import { joinOfferLine } from "./consent.ts";
import {
  claimWeeklyGeneration,
  createPublishJob,
  effectiveMonthlyLimit,
  extendPublishMediaExpiry,
  getAutomationRule,
  getOrCreateJoinOffer,
  getProfile,
  getUsage,
  getUserById,
  hasPublishJobFor,
  insertContentBatchWithUsage,
  listAllClients,
  listAutomationUserIds,
  listAvailablePublishMedia,
  latestConsentAction,
  listConnectedAccounts,
  listContent,
  recordWeeklyResult,
  type AutomationRule,
} from "./db.ts";
import { aiRequiresVerification, sendEmail } from "./email.ts";
import type { Platform } from "./options.ts";
import { monthKey, planHasFeature } from "./plans.ts";
import { sendAlert } from "./ops.ts";
import { nextSeasons } from "./seasons.ts";
import { siteUrl } from "./site.ts";
import { buildWeeklyPlan, weeklyPlanNotes, weeklySignals } from "./weeklyPlan.ts";
import type { ConnectedAccount } from "./publishing.ts";
import type { ContentItem, NewContent } from "./types";

/**
 * Auto-generate next week's posts for owners who explicitly turned
 * automation on and consented. Guardrails, in order:
 * - only when automation is enabled + consentAt recorded + at least one
 *   selected channel is still connected (checked again at run time);
 * - one batch per rolling 7 days (atomic claim, see claimWeeklyGeneration);
 * - the plan's monthly generation quota is respected exactly like a manual
 *   calendar generation (same usage counter, same atomic insert);
 * - jobs land in pending_approval and the owner gets the usual email
 *   confirmation before posting — unless they separately enabled
 *   autoApprove, in which case jobs are approved by that rule;
 * - Instagram only queues when a photo from the salon's media library can
 *   be attached; otherwise IG is skipped and the skip is recorded in the
 *   automation status Settings shows (never a silent failure).
 */

export const WEEKLY_DAYS = 7;
const GENERATING_STALE_MS = 60 * 60_000;
const FAILURE_COOLDOWN_MS = 6 * 60 * 60_000;

export function automationTimeZone(rule: Pick<AutomationRule, "timeZone">): string {
  return rule.timeZone || "America/Chicago";
}

/** YYYY-MM-DD for `now` in the salon timezone. */
export function zonedDateKey(now: Date, timeZone: string): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const get = (k: string) => parts.find((x) => x.type === k)?.value ?? "01";
  return `${get("year")}-${get("month")}-${get("day")}`;
}

export function addDaysKey(dateKey: string, days: number): string {
  const date = new Date(`${dateKey}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

function daysBetweenKeys(fromKey: string, toKey: string): number {
  const from = Date.parse(`${fromKey}T00:00:00Z`);
  const to = Date.parse(`${toKey}T00:00:00Z`);
  if (Number.isNaN(from) || Number.isNaN(to)) return Number.POSITIVE_INFINITY;
  return Math.round((to - from) / 86_400_000);
}

/** The auto week starts tomorrow in the salon timezone (like queue-week). */
export function weeklyStartKey(now: Date, timeZone: string): string {
  return addDaysKey(zonedDateKey(now, timeZone), 1);
}

/** UTC instant for `hour`:00 in the salon timezone on `dateKey` there. */
export function zonedHourUtc(dateKey: string, hour: number, timeZone: string): Date {
  const [year, month, day] = dateKey.split("-").map(Number);
  const base = Date.UTC(year, month - 1, day, hour, 0, 0);
  // Offset of the zone at that date: format base in zone, diff vs UTC.
  const zoned = new Date(new Date(base).toLocaleString("en-US", { timeZone }));
  const offset = zoned.getTime() - base;
  return new Date(base - offset);
}

export type WeeklyDueReason =
  | "due"
  | "disabled"
  | "no_consent"
  | "already_done"
  | "generating"
  | "cooldown";

export function weeklyDue(
  rule: AutomationRule,
  now: Date,
): { due: boolean; reason: WeeklyDueReason; startKey: string } {
  const startKey = weeklyStartKey(now, automationTimeZone(rule));
  if (!rule.enabled) return { due: false, reason: "disabled", startKey };
  if (!rule.consentAt) return { due: false, reason: "no_consent", startKey };
  if (rule.lastWeeklyKey && daysBetweenKeys(rule.lastWeeklyKey, startKey) < WEEKLY_DAYS) {
    // A claim whose runner died may be reclaimed after an hour; a finished
    // week is never regenerated inside its 7-day window.
    const stale =
      rule.lastWeeklyStatus === "generating" &&
      now.getTime() - Date.parse(rule.lastWeeklyAt || "") > GENERATING_STALE_MS;
    if (!stale) {
      return {
        due: false,
        reason: rule.lastWeeklyStatus === "generating" ? "generating" : "already_done",
        startKey,
      };
    }
    return { due: true, reason: "due", startKey };
  }
  if (
    rule.lastWeeklyStatus === "generation_failed" &&
    now.getTime() - Date.parse(rule.lastWeeklyAt || "") < FAILURE_COOLDOWN_MS
  ) {
    return { due: false, reason: "cooldown", startKey };
  }
  return { due: true, reason: "due", startKey };
}

/**
 * Channels automation may post to. Only channels the owner explicitly
 * selected; an empty selection means none (never "all, incl. future").
 * Only connected accounts the owner actually has are ever returned.
 */
export function selectAutomationAccounts(
  accounts: ConnectedAccount[],
  defaultAccountIds: number[],
  overrideAccountIds?: number[] | null,
): ConnectedAccount[] {
  const connected = accounts.filter((a) => a.status === "connected");
  const wanted = overrideAccountIds ?? defaultAccountIds;
  const ids = new Set(wanted);
  return connected.filter((a) => ids.has(a.id));
}

const CHANNEL_PLATFORM: Record<ConnectedAccount["channel"], Platform> = {
  facebook_page: "Facebook",
  instagram: "Instagram",
  google_business: "Google Business Profile",
};

export function platformsForAccounts(accounts: ConnectedAccount[]): Platform[] {
  return [...new Set(accounts.map((a) => CHANNEL_PLATFORM[a.channel]))];
}

export interface QueueAssignment {
  postIndex: number;
  account: ConnectedAccount;
  mediaId: string;
}

/**
 * Pair each day's post with each selected channel. Instagram consumes one
 * library photo per post; when photos run out those IG posts are skipped
 * and counted, other channels are unaffected.
 */
export function assignWeeklyQueue(
  combos: { postIndex: number; account: ConnectedAccount }[],
  mediaIds: string[],
): { assignments: QueueAssignment[]; igSkipped: number } {
  const photos = [...mediaIds];
  const assignments: QueueAssignment[] = [];
  let igSkipped = 0;
  for (const { postIndex, account } of combos) {
    if (account.channel === "instagram") {
      const mediaId = photos.shift();
      if (!mediaId) {
        igSkipped += 1;
        continue;
      }
      assignments.push({ postIndex, account, mediaId });
    } else {
      assignments.push({ postIndex, account, mediaId: "" });
    }
  }
  return { assignments, igSkipped };
}

/**
 * Pick the manual Queue-my-week batch: newest unused public posts only.
 * SMS/email/DM campaigns, review replies, already-used posts and TikTok-only
 * posts never enter a Facebook/Instagram/Google queue. Newest seven win,
 * returned oldest-first so Day 1 is the earliest of that batch.
 */
export function selectQueueWeekPosts<T extends Pick<ContentItem, "id" | "kind" | "platform" | "status" | "createdAt">>(
  items: T[],
): T[] {
  return items
    .filter((item) => item.kind === "post" && item.status !== "used" && item.platform !== "TikTok")
    .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt) || b.id - a.id)
    .slice(0, WEEKLY_DAYS)
    .reverse();
}

export interface QueueWeekResult {
  queued: number;
  igSkipped: number;
  captionSkipped: number;
  autoApproved: boolean;
}

const CAPTION_LIMIT: Record<ConnectedAccount["channel"], number> = {
  facebook_page: 5000,
  instagram: 2200,
  google_business: 1500,
};

/**
 * Queue saved posts onto the selected channels, one per day starting
 * tomorrow at the rule's hour. Shared by the manual 1-tap queue-week and
 * the cron auto-generation so both respect channel choice, Instagram
 * photos, and the approval gate identically.
 */
export function queuePostsForAccounts(
  userId: number,
  posts: Pick<ContentItem, "id" | "hook" | "body" | "hashtags" | "cta">[],
  accounts: ConnectedAccount[],
  rule: AutomationRule,
  now: Date,
): QueueWeekResult {
  const timeZone = automationTimeZone(rule);
  const startKey = weeklyStartKey(now, timeZone);
  // Drop combos already queued first so a scarce IG photo is not spent on
  // a post that is already in the queue.
  const combos = posts.flatMap((post, postIndex) =>
    accounts
      .filter((account) => !hasPublishJobFor(userId, post.id, account.id))
      .map((account) => ({ postIndex, account })),
  );
  const mediaIds = listAvailablePublishMedia(userId, now.toISOString())
    .filter((m) => m.mime === "image/jpeg")
    .map((m) => m.id);
  const { assignments, igSkipped } = assignWeeklyQueue(combos, mediaIds);
  const owner = getUserById(userId);
  const autoApproved =
    rule.enabled && Boolean(rule.consentAt) && rule.autoApprove &&
    // Rechecked at queue time: a Pro->Starter downgrade ends auto-approve
    // even though the saved rule still says on.
    Boolean(owner && planHasFeature(owner.plan, "auto_approve")) &&
    latestConsentAction(userId, "owner_autonomous") === "granted";
  // Attach the salon's consent-capture offer to auto posts when enabled, so
  // every published post can collect opted-in clients (Shopify-style loop).
  const joinOffer = getOrCreateJoinOffer(userId);
  const joinLine = joinOffer.enabled
    ? joinOfferLine(
        joinOffer.discountPercent,
        `${siteUrl()}/join/${joinOffer.slug}?src=post`,
      )
    : "";
  let queued = 0;
  let captionSkipped = 0;
  for (const { postIndex, account, mediaId } of assignments) {
    const post = posts[postIndex];
    const body = [post.hook, post.body, post.cta, post.hashtags.join(" "), joinLine]
      .filter(Boolean)
      .join("\n\n");
    // Never queue a caption the channel will reject or silently truncate.
    if (body.length > CAPTION_LIMIT[account.channel]) {
      captionSkipped += 1;
      continue;
    }
    const when = zonedHourUtc(addDaysKey(startKey, postIndex), rule.hour, timeZone);
    createPublishJob(userId, {
      contentItemId: post.id,
      accountId: account.id,
      channel: account.channel,
      body,
      mediaUrl: "",
      mediaId,
      scheduledAt: when.toISOString(),
      status: autoApproved ? "approved" : "pending_approval",
    });
    if (mediaId) {
      extendPublishMediaExpiry(
        mediaId,
        new Date(when.getTime() + 48 * 60 * 60_000).toISOString(),
      );
    }
    queued += 1;
  }
  return { queued, igSkipped, captionSkipped, autoApproved };
}

export interface WeeklyRunResult {
  userId: number;
  status: string;
  queued: number;
  igSkipped: number;
}

async function emailWeeklySummary(
  userId: number,
  result: QueueWeekResult & { startKey: string },
): Promise<void> {
  const owner = getUserById(userId);
  if (!owner?.email) return;
  const base = process.env.NEXT_PUBLIC_APP_URL?.trim() ?? "";
  const lines = [
    `Polisha AI đã tự sinh lịch bài tuần mới (bắt đầu ${result.startKey}) và xếp ${result.queued} bài.`,
    `Your new week of posts is ready (starting ${result.startKey}): ${result.queued} posts queued.`,
    "",
    result.autoApproved
      ? "Bạn đã bật tự đăng không cần hỏi, nên các bài này sẽ tự đăng đúng giờ. Xem/huỷ bất cứ lúc nào trong Cài đặt."
      : "Mặc định an toàn: bài đang chờ bạn duyệt — web sẽ gửi email xác nhận trước giờ đăng, không phản hồi thì không đăng.",
  ];
  if (result.igSkipped > 0) {
    lines.push(
      "",
      `Instagram: bỏ qua ${result.igSkipped} bài vì thư viện ảnh chưa có đủ ảnh. Tải thêm ảnh trong Cài đặt → Tự động hoá để tuần sau Instagram được xếp lịch.`,
      `Instagram: ${result.igSkipped} post(s) skipped — not enough photos in your media library. Add photos in Settings → Automation.`,
    );
  }
  if (base) lines.push("", `${base}/app/settings`);
  await sendEmail({
    to: owner.email,
    subject: "Polisha AI: lịch bài tuần mới đã sẵn sàng / Your new week is ready",
    text: lines.join("\n"),
  }).catch(() => false);
}

/** Generate + queue one owner's week when due. Safe to call every minute. */
export async function generateWeeklyForUser(
  userId: number,
  now: Date = new Date(),
): Promise<WeeklyRunResult> {
  const skip = (status: string): WeeklyRunResult => ({
    userId,
    status,
    queued: 0,
    igSkipped: 0,
  });
  const user = getUserById(userId);
  if (!user || user.isGuest) return skip("guest");
  if (!planHasFeature(user.plan, "auto_weekly")) return skip("plan_required");
  const rule = getAutomationRule(userId);
  const { due, reason, startKey } = weeklyDue(rule, now);
  if (!due) return skip(reason);

  const accounts = selectAutomationAccounts(
    listConnectedAccounts(userId),
    rule.defaultAccountIds,
  );
  const nowIso = now.toISOString();
  if (!accounts.length) {
    // Cheap to re-check next run once the owner reconnects a channel;
    // only write when the visible status actually changes.
    if (rule.lastWeeklyStatus !== "no_channel") {
      recordWeeklyResult(userId, {
        key: rule.lastWeeklyKey,
        status: "no_channel",
        queued: 0,
        igSkipped: 0,
        at: nowIso,
      });
    }
    return skip("no_channel");
  }

  // Instagram-only selection with an empty photo library: do not burn a
  // generation on posts that cannot queue. Visible status, retries as
  // soon as the owner adds a photo.
  if (
    accounts.every((a) => a.channel === "instagram") &&
    listAvailablePublishMedia(userId, nowIso, 1).length === 0
  ) {
    if (rule.lastWeeklyStatus !== "instagram_needs_photo") {
      recordWeeklyResult(userId, {
        key: rule.lastWeeklyKey,
        status: "instagram_needs_photo",
        queued: 0,
        igSkipped: WEEKLY_DAYS,
        at: nowIso,
      });
    }
    return { userId, status: "instagram_needs_photo", queued: 0, igSkipped: WEEKLY_DAYS };
  }

  const month = monthKey(now);
  const limit = effectiveMonthlyLimit(userId, user.plan);
  if (getUsage(userId, month) >= limit) {
    if (rule.lastWeeklyStatus !== "quota_reached") {
      recordWeeklyResult(userId, {
        key: rule.lastWeeklyKey,
        status: "quota_reached",
        queued: 0,
        igSkipped: 0,
        at: nowIso,
      });
    }
    return skip("quota_reached");
  }

  if (!claimWeeklyGeneration(userId, startKey, rule, nowIso)) {
    return skip("generating");
  }

  try {
    const profile = getProfile(userId);
    const recent = listContent(userId, { limit: 12 });
    // Smart weekly plan: 7 bài một mạch chủ đích từ tín hiệu thật (khách
    // đến hạn/quá hạn đã đồng ý, offer/link review thật, mùa sắp tới),
    // không phải 7 caption rời. Vẫn pending_approval + email duyệt mặc định.
    const season = nextSeasons(now, 1)[0];
    const seasonDays = Math.round((season.date.getTime() - now.getTime()) / 86400000);
    const seasonName = seasonDays <= 21 ? season.name : undefined;
    const plan = buildWeeklyPlan({
      startDateKey: startKey,
      ...weeklySignals(listAllClients(userId), zonedDateKey(now, automationTimeZone(rule))),
      hasReviewLink: Boolean(profile.reviewLink.trim()),
      hasOffer: Boolean(profile.offer.trim()),
      hasBookingLink: Boolean(profile.bookingLink.trim()),
      seasonName,
    });
    const result = await generateCalendar(
      profile,
      {
        goal: "more_bookings",
        platforms: platformsForAccounts(accounts),
        days: WEEKLY_DAYS,
        notes: weeklyPlanNotes(plan, seasonName),
        startDate: startKey,
      },
      { allowAi: !aiRequiresVerification(user.emailVerified), recent },
    );
    const items: NewContent[] = result.posts.map((post) => ({
      kind: "post",
      title: "",
      platform: post.platform,
      format: post.format,
      dayLabel: post.day,
      hook: post.hook,
      body: post.caption,
      hashtags: post.hashtags,
      visualIdea: post.visualIdea,
      cta: post.cta,
      bestTime: post.bestTime,
      tips: [],
      goal: "more_bookings",
      channel: "",
      source: result.source,
    }));
    const saved = insertContentBatchWithUsage(userId, items, month, limit);
    if (!saved) {
      recordWeeklyResult(userId, {
        key: "",
        status: "quota_reached",
        queued: 0,
        igSkipped: 0,
        at: new Date().toISOString(),
      });
      return skip("quota_reached");
    }
    // Re-read the rule: the owner may have toggled autoApprove or the
    // channel selection while generation was running.
    const freshRule = getAutomationRule(userId);
    const freshAccounts = selectAutomationAccounts(
      listConnectedAccounts(userId),
      freshRule.defaultAccountIds,
    );
    if (!freshRule.enabled || !freshRule.consentAt || !freshAccounts.length) {
      // Owner turned automation off / disconnected mid-generation: the
      // drafts stay in the library, nothing is queued, week stays claimed.
      recordWeeklyResult(userId, {
        key: startKey,
        status: "no_channel",
        queued: 0,
        igSkipped: 0,
        at: new Date().toISOString(),
      });
      return skip("no_channel");
    }
    const queuedResult = queuePostsForAccounts(
      userId,
      saved,
      freshAccounts,
      freshRule,
      now,
    );
    recordWeeklyResult(userId, {
      key: startKey,
      status: "queued",
      queued: queuedResult.queued,
      igSkipped: queuedResult.igSkipped,
      at: new Date().toISOString(),
    });
    await emailWeeklySummary(userId, { ...queuedResult, startKey });
    return {
      userId,
      status: "queued",
      queued: queuedResult.queued,
      igSkipped: queuedResult.igSkipped,
    };
  } catch {
    // Alert vận hành (env-gated, cooldown 15') — không chứa dữ liệu khách.
    await sendAlert(
      "auto_weekly_generation_failed",
      "Auto weekly generation failed for one salon; owner status recorded as generation_failed.",
    ).catch(() => undefined);
    recordWeeklyResult(userId, {
      key: "",
      status: "generation_failed",
      queued: 0,
      igSkipped: 0,
      at: new Date().toISOString(),
    });
    return skip("generation_failed");
  }
}

export interface WeeklyCronSummary {
  checked: number;
  generated: number;
  queued: number;
  igSkipped: number;
  quotaReached: number;
  noChannel: number;
}

/** Cron step: auto-generate due weeks, bounded per run. */
export async function processAutoWeekly(now: Date = new Date()): Promise<WeeklyCronSummary> {
  const summary: WeeklyCronSummary = {
    checked: 0,
    generated: 0,
    queued: 0,
    igSkipped: 0,
    quotaReached: 0,
    noChannel: 0,
  };
  for (const userId of listAutomationUserIds(50)) {
    if (summary.generated >= 5) break;
    summary.checked += 1;
    const result = await generateWeeklyForUser(userId, now).catch(
      (): WeeklyRunResult => ({ userId, status: "generation_failed", queued: 0, igSkipped: 0 }),
    );
    if (result.status === "queued") {
      summary.generated += 1;
      summary.queued += result.queued;
      summary.igSkipped += result.igSkipped;
    } else if (result.status === "quota_reached") {
      summary.quotaReached += 1;
    } else if (result.status === "no_channel") {
      summary.noChannel += 1;
    }
  }
  return summary;
}
