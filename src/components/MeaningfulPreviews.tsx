import {
  CalendarIcon,
  CheckIcon,
  ClockIcon,
  SendIcon,
  SparklesIcon,
  StarIcon,
} from "@/components/icons";

/**
 * Meaningful previews instead of repeated stock photos.
 *
 * Rule (owner feedback 24/12/2026): never repeat the same image across
 * screens, and every visual must show the actual result or next step of
 * that screen — a week board where a week is created, a text bubble where
 * a client is texted, a template where the profile is filled. All samples
 * are labelled as samples; nothing here pretends to be real salon data.
 * Pure JSX/CSS: zero image weight, crisp at every width.
 */

const WEEK_ROWS = [
  { day: "Mon", dayVi: "T2", format: "Reel", hook: "Your sign to book that fresh set", hookVi: "Dấu hiệu bạn nên đặt bộ móng mới" },
  { day: "Tue", dayVi: "T3", format: "Carousel", hook: "Before vs. after: the reset", hookVi: "Trước và sau: làm mới đôi tay" },
  { day: "Wed", dayVi: "T4", format: "Text", hook: "Quiet chairs 12–3pm, perk inside", hookVi: "Ghế vắng 12–3 giờ, có perk nhỏ" },
  { day: "Thu", dayVi: "T5", format: "Post", hook: "Chrome, but make it everyday", hookVi: "Chrome nhẹ nhàng cho mỗi ngày" },
  { day: "Fri", dayVi: "T6", format: "Story", hook: "Weekend chairs are going", hookVi: "Ghế cuối tuần sắp hết" },
  { day: "Sat", dayVi: "T7", format: "Reel", hook: "Pedicure season, done right", hookVi: "Mùa pedicure làm cho đúng" },
  { day: "Sun", dayVi: "CN", format: "Review", hook: "Ask happy clients, kindly", hookVi: "Xin review nhẹ nhàng, đúng lúc" },
] as const;

/** Landing / create-week: the actual output — seven different jobs. */
export function WeekBoardPreview({ vi }: { vi: boolean }) {
  return (
    <div
      className="w-full min-w-0 rounded-2xl border border-gold/40 bg-plum p-4 text-white sm:p-5"
      role="img"
      aria-label={
        vi
          ? "Mẫu kết quả: một tuần gồm bảy nội dung khác nhau, từ Reel thứ Hai tới xin review Chủ Nhật"
          : "Sample result: one week of seven different posts, from a Monday Reel to a Sunday review ask"
      }
    >
      <div className="flex items-center justify-between gap-3" aria-hidden="true">
        <p className="inline-flex items-center gap-2 text-sm font-semibold">
          <CalendarIcon className="h-4 w-4 text-gold" />
          {vi ? "Một tuần của tiệm bạn" : "Your salon's week"}
        </p>
        <span className="rounded-full bg-gold px-2.5 py-0.5 text-[11px] font-bold text-plum">
          {vi ? "Mẫu" : "Sample"}
        </span>
      </div>
      <ul className="mt-3 space-y-1.5" aria-hidden="true">
        {WEEK_ROWS.map((row) => (
          <li
            key={row.day}
            className="flex items-center gap-2 rounded-xl bg-white/10 px-3 py-2 sm:gap-3"
          >
            <span className="w-7 shrink-0 text-xs font-bold text-gold sm:w-8">
              {vi ? row.dayVi : row.day}
            </span>
            <span className="w-14 shrink-0 rounded-full bg-white/15 px-1.5 py-0.5 text-center text-[11px] font-semibold sm:w-16 sm:px-2">
              {row.format}
            </span>
            <span className="min-w-0 text-[13px] leading-snug text-white/90">
              {vi ? row.hookVi : row.hook}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Auth panel: what happens after signup, step by step — no stock photo. */
export function AuthFlowPreview({ vi }: { vi: boolean }) {
  const steps = [
    {
      icon: SparklesIcon,
      title: vi ? "Chọn mẫu tiệm có sẵn" : "Pick a ready salon template",
      body: vi ? "Dịch vụ, giá, khách mục tiêu điền sẵn để sửa" : "Services, prices and clients pre-filled to tweak",
    },
    {
      icon: CalendarIcon,
      title: vi ? "Nhận 7 bài cho tuần này" : "Get 7 posts for this week",
      body: vi ? "Đúng giọng tiệm, copy là đăng" : "In your salon's voice, copy and post",
    },
    {
      icon: SendIcon,
      title: vi ? "Nhắn khách đến kỳ" : "Text clients who are due",
      body: vi ? "Hai giờ trống thật, chỉ khách đã đồng ý" : "Two real open times, consented clients only",
    },
  ];
  return (
    <ol className="space-y-3" aria-label={vi ? "Sau khi đăng ký bạn sẽ làm ba bước này" : "After signup you will do these three steps"}>
      {steps.map((step, i) => (
        <li
          key={step.title}
          className="flex items-start gap-3 rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gold font-bold text-plum">
            {i + 1}
          </span>
          <span className="min-w-0">
            <span className="flex items-center gap-2 font-semibold">
              <step.icon className="h-4 w-4 shrink-0 text-gold" />
              {step.title}
            </span>
            <span className="mt-0.5 block text-sm text-white/75">{step.body}</span>
          </span>
        </li>
      ))}
    </ol>
  );
}

export type NextStepKind = "profile" | "week" | "text" | "post";

/**
 * Dashboard next-step card: the preview matches the one action on screen,
 * so the owner sees the result before tapping.
 */
export function NextStepPreview({
  vi,
  kind,
  hook,
  body,
}: {
  vi: boolean;
  kind: NextStepKind;
  hook?: string;
  body?: string;
}) {
  const label = vi ? "Mẫu kết quả" : "Sample result";
  if (kind === "profile") {
    const chips = vi
      ? ["Gel manicure $45", "Pedicure $50", "Gel-X $65", "Khách văn phòng"]
      : ["Gel manicure $45", "Pedicure $50", "Gel-X $65", "Office clients"];
    return (
      <div className="rounded-2xl bg-black/45 p-4 backdrop-blur-sm">
        <p className="text-[11px] font-bold uppercase tracking-widest text-gold">{label}</p>
        <p className="mt-2 text-sm text-white/85">
          {vi
            ? "Mẫu điền sẵn — bạn chỉ sửa giá và dịch vụ của tiệm mình:"
            : "Pre-filled template — you only tweak your own prices and services:"}
        </p>
        <ul className="mt-3 flex flex-wrap gap-2" aria-hidden="true">
          {chips.map((chip) => (
            <li key={chip} className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 text-xs font-semibold text-white">
              <CheckIcon className="h-3 w-3 text-gold" />
              {chip}
            </li>
          ))}
        </ul>
      </div>
    );
  }
  if (kind === "week") {
    return <WeekBoardPreview vi={vi} />;
  }
  if (kind === "text") {
    return (
      <div className="rounded-2xl bg-black/45 p-4 backdrop-blur-sm">
        <p className="text-[11px] font-bold uppercase tracking-widest text-gold">{label}</p>
        <div className="mt-3 max-w-[92%] rounded-2xl rounded-bl-md bg-white p-3.5 text-ink shadow">
          <p className="text-sm leading-relaxed">
            {vi
              ? "Hi Anna, bộ gel của bạn đến kỳ rồi. Tuần này tiệm còn ghế thứ Ba 1 giờ hoặc thứ Tư 12:30 — bạn chọn giờ nào?"
              : "Hi Anna, your gel set is due for a refresh. We have Tuesday 1pm or Wednesday 12:30pm open — which works for you?"}
          </p>
          <p className="mt-2 inline-flex items-center gap-1.5 text-[11px] font-semibold text-rose-dark">
            <ClockIcon className="h-3 w-3" />
            {vi ? "Chỉ gửi khách đã đồng ý" : "Sent only to consented clients"}
          </p>
        </div>
      </div>
    );
  }
  return (
    <div className="rounded-2xl bg-black/45 p-4 backdrop-blur-sm">
      <p className="text-[11px] font-bold uppercase tracking-widest text-gold">
        {hook ? (vi ? "Bài sẵn sàng đăng" : "Ready to publish") : label}
      </p>
      <p className="mt-2 font-display text-lg font-semibold leading-snug">
        {hook ??
          (vi
            ? "Ghế trống 2–5 giờ chiều nay? Gel-X mới, giá thật của tiệm bạn."
            : "Open chairs today 2–5pm? Fresh Gel-X at your salon's real price.")}
      </p>
      <p className="mt-1.5 line-clamp-3 text-sm text-white/85">
        {body ??
          (vi
            ? "Bài viết sẵn kèm giờ trống và nút đặt lịch — copy là đăng."
            : "A ready caption with open times and a booking call-to-action — copy and post.")}
      </p>
      <p className="mt-3 inline-flex items-center gap-1.5 text-[11px] font-semibold text-gold">
        <StarIcon className="h-3 w-3" />
        {vi ? "Đăng xong, xin review đúng lúc khách vui" : "After posting, ask for a review while she is happy"}
      </p>
    </div>
  );
}

/**
 * Create-week header: three different formats the week will contain,
 * each drawn as what it actually is — never the same photo three times.
 */
export function FormatPreviews({ vi }: { vi: boolean }) {
  const cards = [
    {
      format: "Reel",
      label: vi ? "Ghế trống chiều nay" : "Open chairs today",
      visual: (
        <span className="flex h-14 items-center justify-center bg-plum" aria-hidden="true">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gold">
            <span className="ml-0.5 h-0 w-0 border-y-[5px] border-l-[8px] border-y-transparent border-l-plum" />
          </span>
        </span>
      ),
    },
    {
      format: "Carousel",
      label: vi ? "Trước và sau bộ Gel-X" : "Gel-X before and after",
      visual: (
        <span className="relative flex h-14 items-center justify-center bg-plum" aria-hidden="true">
          <span className="absolute h-9 w-9 translate-x-2.5 rotate-6 rounded-lg bg-white/25" />
          <span className="absolute h-9 w-9 -translate-x-2.5 -rotate-6 rounded-lg bg-gold/70" />
          <span className="relative z-10 h-9 w-9 rounded-lg border border-plum/30 bg-white text-center text-[10px] font-bold leading-9 text-plum shadow">
            1/5
          </span>
        </span>
      ),
    },
    {
      format: vi ? "Tin nhắn" : "Text",
      label: vi ? "Khách quen quay lại" : "Regulars, come back",
      visual: (
        <span className="flex h-14 items-center justify-center bg-plum px-3" aria-hidden="true">
          <span className="w-full rounded-xl rounded-bl-sm bg-white px-2.5 py-1.5 text-[10px] font-semibold leading-tight text-ink">
            {vi ? "T3 1 giờ còn ghế…" : "Tue 1pm open…"}
          </span>
        </span>
      ),
    },
  ];
  return (
    <div className="grid grid-cols-3 gap-2 sm:w-72" aria-hidden="true">
      {cards.map((card) => (
        <div key={card.format} className="overflow-hidden rounded-2xl border border-line bg-white text-ink">
          {card.visual}
          <p className="p-2 text-[11px] font-semibold leading-tight">
            <span className="block text-[10px] font-bold uppercase tracking-wide text-rose-dark">
              {card.format}
            </span>
            {card.label}
          </p>
        </div>
      ))}
    </div>
  );
}
