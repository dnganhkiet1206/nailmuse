import { perkMarginWarning } from "./januaryRescue.ts";

/**
 * Loyalty points card — lý do quay lại khi tiệm nào cũng đẹp.
 *
 * Nguyên tắc không thương lượng:
 * - Điểm chỉ do CHỦ tiệm đã đăng nhập cộng/đổi; khách không tự cộng.
 * - Perk mặc định là perk chi phí thấp (accent nail), KHÔNG giảm %:
 *   giảm % thì chủ chịu toàn bộ phần giảm, thợ ăn giá gốc (marginGuard).
 *   Chủ vẫn chọn được giảm % nhưng phải xác nhận với số biên thật.
 * - Ngày vắng nhân đôi điểm thay giảm giá: mặc định Tue–Thu trước 12h.
 * - Không lấy tiền khách trước: không cọc, không gift card, không
 *   membership/gói trả trước. Điểm là quà của tiệm, không phải tiền.
 * - Push/location: chỉ ghi opt-in riêng vào consent ledger. Chưa có
 *   VAPID/provider nên push CHƯA bật và vị trí KHÔNG được thu thập hay
 *   theo dõi — UI phải nói thật điều đó (xem docs/LOYALTY.md).
 */

export interface LoyaltySettings {
  enabled: boolean;
  pointsPerVisit: number;
  rewardThreshold: number;
  rewardPerk: string;
  /** JS weekday numbers (0=Sun … 6=Sat) when points double. */
  doubleDays: number[];
  /** Double only before this salon-local hour (12 = before noon). */
  doubleUntilHour: number;
}

export const DEFAULT_LOYALTY: LoyaltySettings = {
  enabled: false,
  pointsPerVisit: 1,
  rewardThreshold: 8,
  rewardPerk: "Free accent nail with your next set",
  doubleDays: [2, 3, 4], // Tue–Thu, the repeat slow window
  doubleUntilHour: 12,
};

export const LOYALTY_LIMITS = {
  pointsPerVisit: { min: 1, max: 10 },
  rewardThreshold: { min: 2, max: 50 },
  doubleUntilHour: { min: 0, max: 23 },
  perkMaxLength: 80,
} as const;

/** Push is not wired to any provider yet — never claim otherwise. */
export const PUSH_CONFIGURED = false;
/** No location is collected or tracked; opt-in records interest only. */
export const LOCATION_COLLECTED = false;

const DAY_NAMES_EN = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const DAY_NAMES_VI = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];

export function doubleDaysLabel(days: number[], locale: "en" | "vi" = "en"): string {
  const names = locale === "vi" ? DAY_NAMES_VI : DAY_NAMES_EN;
  const sorted = [...new Set(days)].filter((d) => d >= 0 && d <= 6).sort((a, b) => a - b);
  // Consecutive runs collapse: Tue–Thu, not Tue–Wed–Thu.
  const parts: string[] = [];
  for (let i = 0; i < sorted.length;) {
    let j = i;
    while (j + 1 < sorted.length && sorted[j + 1] === sorted[j] + 1) j += 1;
    parts.push(j - i >= 2 ? `${names[sorted[i]]}–${names[sorted[j]]}` : sorted.slice(i, j + 1).map((d) => names[d]).join(", "));
    i = j + 1;
  }
  return parts.join(", ");
}

function cleanPerk(value: string): string {
  return (value ?? "").replace(/\s+/g, " ").trim().slice(0, LOYALTY_LIMITS.perkMaxLength);
}

/**
 * Perks that take client money upfront are refused outright — loyalty is
 * a reason to return, never a prepaid product sold to salon clients.
 */
const PREPAID_PERK_RE =
  /gift\s*card|deposit|prepay|prepaid|pay\s+(?:upfront|in\s+advance)|membership\s*(?:\$|fee|plan)|trả\s*trước|đặt\s*cọc|thẻ\s*quà/i;

export type LoyaltyValidation =
  | { ok: true; settings: LoyaltySettings; marginWarning: ReturnType<typeof perkMarginWarning> }
  | { ok: false; error: string; message: string; marginWarning?: ReturnType<typeof perkMarginWarning> };

/**
 * Server-side validation for owner loyalty settings. A %-off perk is
 * allowed only with explicit margin confirmation: the owner absorbs the
 * whole discount while techs are paid on the full price. The warning
 * math uses the owner's average ticket (or $50) at the tightest common
 * split (62/38) so the number shown is never rosier than reality.
 */
export function validateLoyaltySettings(
  input: Partial<LoyaltySettings> & { confirmMarginRisk?: boolean },
  current: LoyaltySettings,
  avgTicketCents = 0,
): LoyaltyValidation {
  const pointsPerVisit = input.pointsPerVisit ?? current.pointsPerVisit;
  const rewardThreshold = input.rewardThreshold ?? current.rewardThreshold;
  const doubleUntilHour = input.doubleUntilHour ?? current.doubleUntilHour;
  const rewardPerk = cleanPerk(input.rewardPerk ?? current.rewardPerk);
  const doubleDaysRaw = input.doubleDays ?? current.doubleDays;

  if (
    !Number.isInteger(pointsPerVisit) ||
    pointsPerVisit < LOYALTY_LIMITS.pointsPerVisit.min ||
    pointsPerVisit > LOYALTY_LIMITS.pointsPerVisit.max
  ) {
    return { ok: false, error: "invalid_points_per_visit", message: "Points per visit must be 1–10." };
  }
  if (
    !Number.isInteger(rewardThreshold) ||
    rewardThreshold < LOYALTY_LIMITS.rewardThreshold.min ||
    rewardThreshold > LOYALTY_LIMITS.rewardThreshold.max
  ) {
    return { ok: false, error: "invalid_threshold", message: "Reward threshold must be 2–50 points." };
  }
  if (
    !Number.isInteger(doubleUntilHour) ||
    doubleUntilHour < LOYALTY_LIMITS.doubleUntilHour.min ||
    doubleUntilHour > LOYALTY_LIMITS.doubleUntilHour.max
  ) {
    return { ok: false, error: "invalid_double_hour", message: "Double-points end hour must be 0–23." };
  }
  if (!Array.isArray(doubleDaysRaw) || doubleDaysRaw.some((d) => !Number.isInteger(d) || d < 0 || d > 6)) {
    return { ok: false, error: "invalid_double_days", message: "Double-points days must be weekdays 0–6." };
  }
  if (rewardPerk.length < 3) {
    return { ok: false, error: "invalid_perk", message: "Describe the reward perk (e.g. free accent nail)." };
  }
  if (PREPAID_PERK_RE.test(rewardPerk)) {
    return {
      ok: false,
      error: "prepaid_perk_not_allowed",
      message: "Loyalty rewards cannot be a gift card, deposit or prepaid package — clients never pay upfront. Use a low-cost perk instead.",
    };
  }

  const ticket = avgTicketCents > 0 ? avgTicketCents / 100 : 50;
  const marginWarning = perkMarginWarning(rewardPerk, ticket, 62);
  if (marginWarning && input.confirmMarginRisk !== true) {
    return {
      ok: false,
      error: "margin_confirmation_required",
      message: `A ${marginWarning.discountPercent}% discount comes entirely out of your share — your tech is paid on the full price, so you would keep about $${marginWarning.ownerKeeps.toFixed(2)} (${marginWarning.ownerKeepsPercent}% of the ticket) before rent and supplies. Confirm to save it anyway, or use a low-cost perk.`,
      marginWarning,
    };
  }

  return {
    ok: true,
    marginWarning,
    settings: {
      enabled: typeof input.enabled === "boolean" ? input.enabled : current.enabled,
      pointsPerVisit,
      rewardThreshold,
      rewardPerk,
      doubleDays: [...new Set(doubleDaysRaw)].sort((a, b) => a - b),
      doubleUntilHour,
    },
  };
}

/** Weekday (0=Sun) of an ISO calendar date, timezone-free. */
export function weekdayOfIsoDate(isoDate: string): number {
  return new Date(`${isoDate}T12:00:00Z`).getUTCDay();
}

/**
 * Points for one visit at a salon-local date/hour. Double only inside
 * the owner's slow window (default Tue–Thu before noon) — filling
 * empty chairs with points instead of discounts the owner absorbs.
 */
export function pointsForVisit(
  settings: LoyaltySettings,
  localDate: string,
  localHour: number,
): { points: number; doubled: boolean } {
  const doubled =
    settings.enabled &&
    settings.doubleDays.includes(weekdayOfIsoDate(localDate)) &&
    Number.isInteger(localHour) &&
    localHour >= 0 &&
    localHour < settings.doubleUntilHour;
  return { points: settings.pointsPerVisit * (doubled ? 2 : 1), doubled };
}

/** Hard daily earn cap per client: one (possibly doubled) visit. */
export function dailyEarnCap(settings: LoyaltySettings): number {
  return settings.pointsPerVisit * 2;
}

export interface LoyaltyProgress {
  balance: number;
  threshold: number;
  /** Points still needed; 0 when the perk is ready to redeem. */
  remaining: number;
  canRedeem: boolean;
  /** 0–100 for the progress bar (capped; extra points stay banked). */
  percent: number;
}

export function loyaltyProgress(balance: number, threshold: number): LoyaltyProgress {
  const safeBalance = Math.max(0, Math.trunc(balance) || 0);
  const safeThreshold = Math.max(1, Math.trunc(threshold) || 1);
  return {
    balance: safeBalance,
    threshold: safeThreshold,
    remaining: Math.max(0, safeThreshold - safeBalance),
    canRedeem: safeBalance >= safeThreshold,
    percent: Math.min(100, Math.round((safeBalance / safeThreshold) * 100)),
  };
}

/**
 * Visits still needed to reach the perk at the normal earn rate.
 * Clients think in visits ("2 more visits"), not points — the stamp
 * card and every reminder speak in visits. 0 when redeemable.
 */
export function visitsToPerk(balance: number, settings: LoyaltySettings): number {
  const progress = loyaltyProgress(balance, settings.rewardThreshold);
  if (progress.canRedeem) return 0;
  const perVisit = Math.max(1, Math.trunc(settings.pointsPerVisit) || 1);
  return Math.ceil(progress.remaining / perVisit);
}

export interface StampProgress {
  /** Stamp slots on the card (one per normal visit to the perk). */
  total: number;
  /** Filled stamps; double-points visits can fill two at once. */
  filled: number;
}

/**
 * Stamp-card view of the balance: one stamp per visit, the way clients
 * already understand paper cards. Capped so a huge threshold never
 * renders an unreadable wall of dots (the count text stays exact).
 */
export function stampProgress(balance: number, settings: LoyaltySettings): StampProgress {
  const perVisit = Math.max(1, Math.trunc(settings.pointsPerVisit) || 1);
  const total = Math.min(12, Math.max(1, Math.ceil(settings.rewardThreshold / perVisit)));
  const filled = Math.min(
    total,
    Math.floor(Math.max(0, Math.trunc(balance) || 0) / perVisit),
  );
  return { total, filled };
}

/**
 * The reason-to-return line for rescue/slow-day messages. Only ever
 * appended to messages for clients who consented on that channel (the
 * rescue/slow-day selection already enforces consent + 7-day cap).
 * Empty when the client has no points — never invent a balance.
 */
export function loyaltyReasonLine(
  balance: number,
  settings: LoyaltySettings,
): string {
  if (!settings.enabled || balance <= 0) return "";
  const perk = cleanPerk(settings.rewardPerk);
  const progress = loyaltyProgress(balance, settings.rewardThreshold);
  if (progress.canRedeem) {
    return `Your ${progress.balance} points already cover your reward: ${perk.charAt(0).toLowerCase()}${perk.slice(1)}.`;
  }
  const visits = visitsToPerk(balance, settings);
  return `You have ${progress.balance} point${progress.balance === 1 ? "" : "s"} — just ${visits} more visit${visits === 1 ? "" : "s"} for ${perk.charAt(0).toLowerCase()}${perk.slice(1)}.`;
}
