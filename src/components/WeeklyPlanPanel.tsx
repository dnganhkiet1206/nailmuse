import Link from "next/link";
import type { WeeklyIntent, WeeklyPlan } from "@/lib/weeklyPlan";

const INTENT: Record<WeeklyIntent, { en: string; vi: string }> = {
  showcase: { en: "Showcase fresh work", vi: "Khoe mẫu mới" },
  fill_chairs: { en: "Fill quiet weekday chairs", vi: "Lấp ghế ngày vắng" },
  winback: { en: "Win back lapsed regulars", vi: "Kéo khách cũ quay lại" },
  rebook: { en: "Remind due regulars", vi: "Nhắc khách đến hạn" },
  review: { en: "Ask for honest Google reviews", vi: "Xin review Google thật" },
  education: { en: "Nail-care tip that builds trust", vi: "Mẹo chăm móng tạo tin tưởng" },
  offer: { en: "Feature your real offer", vi: "Nhắc offer thật của tiệm" },
  weekend_booking: { en: "Invite weekend bookings", vi: "Mời đặt lịch cuối tuần" },
};

const THEME: Record<WeeklyPlan["theme"], { en: string; vi: string }> = {
  fill_and_return: { en: "Fill chairs & bring regulars back", vi: "Lấp ghế & kéo khách cũ" },
  showcase_and_reviews: { en: "Showcase work & grow reviews", vi: "Khoe tay nghề & tăng review" },
  seasonal: { en: "Seasonal week", vi: "Tuần theo mùa lễ" },
  steady_growth: { en: "Steady growth week", vi: "Tuần tăng trưởng đều" },
};

function reasonText(reason: string, count: number, vi: boolean): string {
  switch (reason) {
    case "lapsed_clients":
      return vi
        ? `${count} khách lâu chưa quay lại đã đồng ý nhận tin`
        : `${count} lapsed clients agreed to hear from you`;
    case "due_clients":
      return vi
        ? `${count} khách sắp đến hạn đã đồng ý nhận tin`
        : `${count} clients due soon agreed to hear from you`;
    case "quiet_weekday":
      return vi ? "Ngày giữa tuần thường vắng ghế" : "Midweek chairs are usually quiet";
    case "real_offer":
      return vi ? "Offer thật bạn đã lưu" : "The real offer you saved";
    case "after_busy_weekend":
      return vi ? "Sau cuối tuần đông khách" : "Right after a busy weekend";
    case "weekend_ahead":
      return vi ? "Trước cuối tuần" : "Ahead of the weekend";
    case "monday_showcase":
      return vi ? "Mở tuần bằng mẫu mới" : "Open the week with fresh work";
    case "saturday_showcase":
      return vi ? "Ngày đông khách, dễ có ảnh đẹp" : "Busy day, easy fresh photos";
    default:
      return vi ? "Xây tin tưởng với khách mới" : "Builds trust with new clients";
  }
}

/**
 * Smart weekly plan: 7 ngày một mạch chủ đích từ tín hiệu thật của tiệm.
 * Chỉ hiển thị kế hoạch — tạo bài vẫn qua nút bấm của chủ / automation đã
 * cấp quyền + email duyệt mặc định.
 */
export default function WeeklyPlanPanel({
  plan,
  locale,
  seasonName,
}: {
  plan: WeeklyPlan;
  locale: string;
  seasonName?: string;
}) {
  const vi = locale === "vi";
  const dayName = (dateKey: string) =>
    new Date(`${dateKey}T00:00:00Z`).toLocaleDateString(vi ? "vi-VN" : "en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
      timeZone: "UTC",
    });
  return (
    <section
      aria-label={vi ? "Kế hoạch tuần thông minh" : "Smart weekly plan"}
      className="card space-y-4"
    >
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold tracking-tight">
            {vi ? "Kế hoạch tuần này" : "This week's plan"}
          </h2>
          <p className="mt-0.5 text-sm text-muted">
            {vi ? THEME[plan.theme].vi : THEME[plan.theme].en}
            {seasonName ? ` · ${seasonName}` : ""} —{" "}
            {vi
              ? "7 ngày một mạch, xếp từ dữ liệu thật của tiệm."
              : "one connected week, arranged from your salon's real data."}
          </p>
        </div>
        <Link
          href={`/app/create?plan=${plan.theme}`}
          className="btn-primary inline-flex min-h-12 items-center px-5 transition duration-150 active:scale-[0.98]"
        >
          {vi ? "Viết bài theo kế hoạch" : "Write posts from this plan"}
        </Link>
      </div>
      <ol className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        {plan.days.map((day) => (
          <li key={day.dateKey} className="rounded-2xl border border-line p-3.5">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted">
              {dayName(day.dateKey)}
            </p>
            <p className="mt-1 font-semibold leading-snug">
              {vi ? INTENT[day.intent].vi : INTENT[day.intent].en}
            </p>
            <p className="mt-1 text-xs text-muted">
              {reasonText(day.reason, day.reasonCount, vi)}
            </p>
          </li>
        ))}
        <li className="rounded-2xl border border-dashed border-line p-3.5 text-xs text-muted">
          {vi
            ? "Không offer/link review thật thì Polisha không bịa — ngày đó chuyển thành khoe mẫu hoặc mẹo chăm móng."
            : "No real offer or review link? Polisha never invents one — that day becomes a showcase or care tip instead."}
        </li>
      </ol>
    </section>
  );
}
