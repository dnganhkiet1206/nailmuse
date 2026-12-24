export interface PlanInfo {
  id: string;
  name: string;
  price: number;
  limit: number;
  blurb: string;
  features: string[];
  featuresVi: string[];
  popular?: boolean;
}

export const PLANS: PlanInfo[] = [
  {
    id: "free",
    name: "Free",
    price: 0,
    limit: 7,
    blurb: "Try Polisha AI with a few weeks of content on us.",
    features: [
      "7 generations a month (calendar, campaign, reply, photo caption, booster)",
      "All content types + saved library, copy-and-post anywhere",
      "Join page with QR + client consent, loyalty points card",
      "Rebook reminders & fill-my-chair rescue (copy-and-send)",
      "Lead Rescue for price/DM inquiries — up to 25 open leads",
      "Up to 100 clients",
    ],
    featuresVi: [
      "7 lượt tạo mỗi tháng (lịch, chiến dịch, trả lời review, caption ảnh, booster)",
      "Mọi loại nội dung + thư viện đã lưu, copy đăng ở đâu cũng được",
      "Trang join kèm QR + đồng ý của khách, thẻ điểm loyalty",
      "Nhắc khách quay lại & cứu ghế trống (copy rồi gửi)",
      "Lead Rescue cho khách hỏi giá/DM — tối đa 25 lead đang mở",
      "Tối đa 100 khách",
    ],
  },
  {
    id: "starter",
    name: "Starter",
    price: 19,
    limit: 30,
    blurb: "For a salon posting every week.",
    features: [
      "30 generations a month — a fresh week of posts, plus campaigns",
      "Everything in Free",
      "Direct publishing to 1 channel (Facebook, Instagram or Google) with your approval",
      "Auto-weekly drafts queued for your approval",
      "Tracking links + money report (see what filled chairs)",
      "Client import (CSV) and up to 1,000 clients",
      "Lead Rescue up to 200 open leads",
    ],
    featuresVi: [
      "30 lượt tạo mỗi tháng — một tuần bài mới, cộng thêm chiến dịch",
      "Mọi thứ trong Free",
      "Đăng trực tiếp 1 kênh (Facebook, Instagram hoặc Google) khi bạn duyệt",
      "Bản nháp tuần tự động xếp hàng chờ bạn duyệt",
      "Link theo dõi + báo cáo tiền (thấy gì lấp được ghế)",
      "Nhập khách từ CSV, tối đa 1.000 khách",
      "Lead Rescue tối đa 200 lead đang mở",
    ],
    popular: true,
  },
  {
    id: "pro",
    name: "Pro",
    price: 39,
    limit: 200,
    blurb: "For busy salons filling the calendar every week.",
    features: [
      "200 generations a month for daily posting",
      "Everything in Starter",
      "Direct publishing to all 3 channels (Facebook + Instagram + Google)",
      "Auto-approve automation you set once (still cancellable)",
      "Up to 10,000 clients",
      "Lead Rescue up to 1,000 open leads",
    ],
    featuresVi: [
      "200 lượt tạo mỗi tháng để đăng mỗi ngày",
      "Mọi thứ trong Starter",
      "Đăng trực tiếp cả 3 kênh (Facebook + Instagram + Google)",
      "Tự động hoá tự duyệt bạn đặt một lần (vẫn huỷ được)",
      "Tối đa 10.000 khách",
      "Lead Rescue tối đa 1.000 lead đang mở",
    ],
  },
];

const LIMITS: Record<string, number> = {
  free: 7,
  starter: 30,
  pro: 200,
  demo: 20,
};

export function monthlyLimit(plan: string): number {
  return LIMITS[plan] ?? LIMITS.free;
}

/** Give-get referral: both salons earn extra monthly generations. */
export const REFERRAL_BONUS_PER_SALON = 5;
export const REFERRAL_BONUS_CAP = 20;

export function referralBonusFor(input: {
  /** Referred salons that count (non-guest, verified when email is on). */
  eligibleReferrals: number;
  /** This salon joined through another salon's invite and counts. */
  wasReferred: boolean;
}): number {
  const earned = Math.min(
    REFERRAL_BONUS_CAP,
    Math.max(0, Math.trunc(input.eligibleReferrals)) *
      REFERRAL_BONUS_PER_SALON,
  );
  // The advertised cap is the total bonus, including the join bonus.
  return Math.min(
    REFERRAL_BONUS_CAP,
    earned + (input.wasReferred ? REFERRAL_BONUS_PER_SALON : 0),
  );
}

export function planName(plan: string): string {
  if (plan === "demo") return "Demo";
  return PLANS.find((p) => p.id === plan)?.name ?? "Free";
}

export function monthKey(date: Date = new Date()): string {
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`;
}

// ---------- Feature entitlements (enforced server-side) ----------
//
// Free keeps the core money work doable (content, copy-and-post, join QR,
// loyalty, rebook/rescue). Paid tiers unlock automation, direct
// publishing, measurement and scale — never basic access to your own data
// (export/delete stay free on every plan). Demo previews everything for
// 24 hours so owners can see the paid workflow before paying.

export type PlanFeature =
  | "direct_publishing"
  | "auto_weekly"
  | "auto_approve"
  | "tracking_links"
  | "money_report"
  | "client_import";

export interface Entitlements {
  features: ReadonlySet<PlanFeature>;
  /** Connected publishing channels allowed (facebook/instagram/google). */
  publishChannels: number;
  maxClients: number;
  /** Lead Rescue: lead đang mở tối đa (chống lạm dụng free, xem leadRescue). */
  maxOpenLeads: number;
}

const ENTITLEMENTS: Record<string, Entitlements> = {
  free: { features: new Set(), publishChannels: 0, maxClients: 100, maxOpenLeads: 25 },
  starter: {
    features: new Set<PlanFeature>([
      "direct_publishing", "auto_weekly", "tracking_links",
      "money_report", "client_import",
    ]),
    publishChannels: 1,
    maxClients: 1000,
    maxOpenLeads: 200,
  },
  pro: {
    features: new Set<PlanFeature>([
      "direct_publishing", "auto_weekly", "auto_approve",
      "tracking_links", "money_report", "client_import",
    ]),
    publishChannels: 3,
    maxClients: 10000,
    maxOpenLeads: 1000,
  },
  demo: {
    features: new Set<PlanFeature>([
      "direct_publishing", "auto_weekly", "auto_approve",
      "tracking_links", "money_report", "client_import",
    ]),
    publishChannels: 3,
    maxClients: 10000,
    maxOpenLeads: 200,
  },
};

export function entitlementsFor(plan: string): Entitlements {
  return ENTITLEMENTS[plan] ?? ENTITLEMENTS.free;
}

export function planHasFeature(plan: string, feature: PlanFeature): boolean {
  return entitlementsFor(plan).features.has(feature);
}

export function requiredPlanFor(feature: PlanFeature): "starter" | "pro" {
  return feature === "auto_approve" ? "pro" : "starter";
}

const FEATURE_LABELS: Record<PlanFeature, string> = {
  direct_publishing: "Direct publishing",
  auto_weekly: "Auto-weekly drafts",
  auto_approve: "Auto-approve automation",
  tracking_links: "Tracking links",
  money_report: "Money report",
  client_import: "Client import",
};

/** Standard 403 body for a gated feature, with a one-tap upgrade path. */
export function planRequiredBody(feature: PlanFeature) {
  const requiredPlan = requiredPlanFor(feature);
  return {
    error: "plan_required",
    feature,
    requiredPlan,
    upgradeUrl: "/app/settings#plan",
    message: `${FEATURE_LABELS[feature]} is on the ${planName(requiredPlan)} plan. Upgrade in Settings → Plan & billing — your current work stays exactly as it is.`,
  };
}
