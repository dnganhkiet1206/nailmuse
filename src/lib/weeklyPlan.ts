/**
 * Smart weekly plan: một tuần có CHỦ ĐÍCH phối hợp, không phải 7 caption rời.
 *
 * Planner thuần túy nhận tín hiệu THẬT của tiệm (khách đến hạn, khách lâu
 * chưa quay lại, có link review/offer thật hay không, mùa sắp tới) và xếp
 * 7 ngày theo một mạch: khoe tay nghề → lấp ghế ngày vắng → kéo khách cũ →
 * xin review sau cuối tuần đông → nhắc offer thật (chỉ khi có) → chốt đặt
 * lịch cuối tuần. Thiếu dữ kiện (không offer/link review) thì thay bằng
 * showcase/education — không bao giờ bịa offer, giờ trống hay review.
 * Dùng cho: panel dashboard (EN/VI) + notes phối hợp cho autoWeekly AI.
 */

import {
  DUE_SOON_WINDOW_DAYS,
  LAPSED_AFTER_DAYS,
  daysUntilDue,
  isContactable,
  type BriefClient,
} from "./growthBrief.ts";

export type WeeklyIntent =
  | "showcase"
  | "fill_chairs"
  | "winback"
  | "rebook"
  | "review"
  | "education"
  | "offer"
  | "weekend_booking";

export interface WeeklyPlanInput {
  /** Ngày bắt đầu YYYY-MM-DD (thường là ngày mai). */
  startDateKey: string;
  /** Khách đến hạn/sắp đến hạn có đồng ý liên hệ (số thật từ DB). */
  dueContactable: number;
  /** Khách quá hạn lâu chưa quay lại, có đồng ý liên hệ. */
  lapsedContactable: number;
  hasReviewLink: boolean;
  /** Offer thật chủ đã lưu trong brand memory (rỗng = không có). */
  hasOffer: boolean;
  hasBookingLink: boolean;
  /** Mùa/lễ sắp tới trong ~3 tuần, vd "Valentine's Day". */
  seasonName?: string;
}

export interface WeeklyPlanDay {
  dateKey: string;
  /** 0=CN … 6=T7 theo ngày lịch của dateKey. */
  weekday: number;
  intent: WeeklyIntent;
  /** Lý do xếp ngày này — mã để UI dịch EN/VI, kèm số thật nếu có. */
  reason: string;
  /** Số thật đứng sau lý do (0 = không có số, đừng hiện số). */
  reasonCount: number;
  /** CTA nên dùng; "none" khi thiếu link — không bịa link. */
  cta: "book" | "review" | "message" | "none";
}

export interface WeeklyPlan {
  /** Chủ đề mạch tuần (mã UI dịch). */
  theme: "fill_and_return" | "showcase_and_reviews" | "seasonal" | "steady_growth";
  days: WeeklyPlanDay[];
}

function addDays(dateKey: string, days: number): string {
  const d = new Date(`${dateKey}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

function weekdayOf(dateKey: string): number {
  return new Date(`${dateKey}T00:00:00Z`).getUTCDay();
}

/**
 * Mạch tuần theo thứ trong tuần (không theo thứ tự mảng): T2 khoe mẫu mới,
 * T3–T4 lấp ghế ngày vắng giữa tuần, T5 kéo khách cũ trước cuối tuần,
 * T6 chốt đặt lịch cuối tuần, T7 showcase, CN xin review (sau ngày đông)
 * hoặc education. Tín hiệu thật đổi trọng tâm: nhiều khách quá hạn thì
 * T3 thành winback; không có link review thì CN là education; có offer
 * thật thì T4 nhắc offer thay một ngày lấp ghế.
 */
export function buildWeeklyPlan(input: WeeklyPlanInput): WeeklyPlan {
  const due = Math.max(0, Math.trunc(input.dueContactable) || 0);
  const lapsed = Math.max(0, Math.trunc(input.lapsedContactable) || 0);
  const bookCta = input.hasBookingLink ? "book" : "none";

  const byWeekday = new Map<number, Omit<WeeklyPlanDay, "dateKey" | "weekday">>();
  byWeekday.set(1, { intent: "showcase", reason: "monday_showcase", reasonCount: 0, cta: bookCta });
  byWeekday.set(2, lapsed >= 5
    ? { intent: "winback", reason: "lapsed_clients", reasonCount: lapsed, cta: "message" }
    : { intent: "fill_chairs", reason: "quiet_weekday", reasonCount: 0, cta: bookCta });
  byWeekday.set(3, input.hasOffer
    ? { intent: "offer", reason: "real_offer", reasonCount: 0, cta: bookCta }
    : { intent: "fill_chairs", reason: "quiet_weekday", reasonCount: 0, cta: bookCta });
  byWeekday.set(4, due > 0
    ? { intent: "rebook", reason: "due_clients", reasonCount: due, cta: "message" }
    : lapsed > 0
      ? { intent: "winback", reason: "lapsed_clients", reasonCount: lapsed, cta: "message" }
      : { intent: "education", reason: "trust_education", reasonCount: 0, cta: bookCta });
  byWeekday.set(5, { intent: "weekend_booking", reason: "weekend_ahead", reasonCount: 0, cta: bookCta });
  byWeekday.set(6, { intent: "showcase", reason: "saturday_showcase", reasonCount: 0, cta: bookCta });
  byWeekday.set(0, input.hasReviewLink
    ? { intent: "review", reason: "after_busy_weekend", reasonCount: 0, cta: "review" }
    : { intent: "education", reason: "trust_education", reasonCount: 0, cta: bookCta });

  const days: WeeklyPlanDay[] = Array.from({ length: 7 }, (_, i) => {
    const dateKey = addDays(input.startDateKey, i);
    const weekday = weekdayOf(dateKey);
    return { dateKey, weekday, ...byWeekday.get(weekday)! };
  });

  const theme: WeeklyPlan["theme"] = input.seasonName
    ? "seasonal"
    : due + lapsed >= 5
      ? "fill_and_return"
      : input.hasReviewLink
        ? "showcase_and_reviews"
        : "steady_growth";
  return { theme, days };
}

const INTENT_EN: Record<WeeklyIntent, string> = {
  showcase: "showcase fresh work (photo-led, no invented price)",
  fill_chairs: "fill quiet weekday chairs (invite booking, never invent open times or scarcity)",
  winback: "win back lapsed regulars warmly (no guilt, no invented discount)",
  rebook: "remind due regulars it is time for their next set (never guess weeks since last visit)",
  review: "ask recent clients for an honest Google review (no incentive, no 5-star ask)",
  education: "teach one nail-care tip that builds trust",
  offer: "feature the owner's real saved offer with its exact terms",
  weekend_booking: "invite weekend bookings before chairs fill (no fake scarcity)",
};

/**
 * Notes phối hợp đưa vào generateCalendar (autoWeekly): AI viết 7 bài theo
 * đúng mạch ngày, thay vì 7 caption rời nhau. Chỉ chứa intent + luật trung
 * thực; không chứa dữ kiện bịa (số khách không đưa vào caption).
 */
export function weeklyPlanNotes(plan: WeeklyPlan, seasonName?: string): string {
  const lines = plan.days.map(
    (d, i) => `Day ${i + 1} (${d.dateKey}): ${INTENT_EN[d.intent]}.`,
  );
  return [
    "COORDINATED WEEKLY PLAN — write the 7 posts as one connected week, each day serving its intent below, building on earlier days instead of repeating the same angle:",
    ...lines,
    seasonName
      ? `Seasonal thread: ${seasonName} is coming up — weave it in only where it fits naturally, never invent dates, prices or offers for it.`
      : "",
    "Never invent prices, discounts, open times, scarcity or reviews; use only the salon profile facts. Never propose a % discount the owner did not enter (never over 10% off): techs are paid on the full price and the owner absorbs the whole discount, so prefer a low-cost perk.",
  ].filter(Boolean).join("\n");
}

/** Tín hiệu thật từ danh sách khách: chỉ đếm người đã đồng ý liên hệ. */
export function weeklySignals(
  clients: BriefClient[],
  todayIso: string,
): { dueContactable: number; lapsedContactable: number } {
  let dueContactable = 0;
  let lapsedContactable = 0;
  for (const client of clients) {
    if (!isContactable(client)) continue;
    const d = daysUntilDue(client, todayIso);
    if (d <= -LAPSED_AFTER_DAYS) lapsedContactable += 1;
    else if (d <= DUE_SOON_WINDOW_DAYS) dueContactable += 1;
  }
  return { dueContactable, lapsedContactable };
}
