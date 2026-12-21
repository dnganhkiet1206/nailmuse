import Link from "next/link";
import { redirect } from "next/navigation";
import CopyButton from "@/components/CopyButton";
import {
  ArrowRightIcon,
  CalendarIcon,
  CheckIcon,
} from "@/components/icons";
import { isAiConfigured } from "@/lib/ai";
import { getCurrentUser } from "@/lib/auth";
import { countContentByKind, getProfile, getUsage, listClients, listContent, effectiveMonthlyLimit } from "@/lib/db";
import { todayIso } from "@/lib/dates";
import { captionWithTags, contentToText } from "@/lib/format";
import { monthKey, planName } from "@/lib/plans";
import { hasSalonCore } from "@/lib/profile";
import { getRequestLocale } from "@/lib/locale.server";
import { getOverviewDictionary } from "@/lib/messages/overview";
import { getMetaDictionary } from "@/lib/messages/meta";
import { nextSeasons } from "@/lib/seasons";

export async function generateMetadata() {
  const locale = await getRequestLocale();
  return { title: getMetaDictionary(locale).overview };
}

const DAY_ORDER = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const profile = getProfile(user.id);
  const items = listContent(user.id, { limit: 60 });
  const counts = countContentByKind(user.id);
  const used = getUsage(user.id, monthKey());
  const limit = effectiveMonthlyLimit(user.id, user.plan);
  const aiOn = isAiConfigured();

  const locale = await getRequestLocale();
  const t = getOverviewDictionary(locale);
  const todayName = new Date().toLocaleDateString(
    locale === "vi" ? "vi-VN" : "en-US",
    { weekday: "long" },
  );

  // The working list: posts not yet used, ordered by weekday, then campaigns.
  const readyPosts = items
    .filter((i) => i.kind === "post" && i.status !== "used")
    .sort((a, b) => {
      const da = DAY_ORDER.findIndex((d) => a.dayLabel?.includes(d));
      const db = DAY_ORDER.findIndex((d) => b.dayLabel?.includes(d));
      return (da === -1 ? 99 : da) - (db === -1 ? 99 : db);
    })
    .slice(0, 7);
  const readyCampaigns = items
    .filter((i) => i.kind === "campaign" && i.status !== "used")
    .slice(0, 2);
  const readyReplies = items
    .filter((i) => i.kind === "reply" && i.status !== "used")
    .slice(0, 2);

  const steps = [
    {
      done: hasSalonCore(profile),
      label: t.steps.profile,
      href: "/app/settings",
    },
    {
      done: counts.posts + counts.campaigns > 0,
      label: t.steps.firstWeek,
      href: "/app/create",
    },
    {
      done: counts.used > 0,
      label: t.steps.markUsed,
      href: "/app/library",
    },
  ];
  const nextStep = steps.find((s) => !s.done);

  // One next best action from real data only — never invented metrics.
  const horizon = new Date(`${todayIso()}T12:00:00`);
  horizon.setDate(horizon.getDate() + 3);
  const horizonIso = horizon.toISOString().slice(0, 10);
  const dueClients = listClients(user.id).filter((c) => {
    const due = new Date(`${c.lastVisit}T12:00:00`);
    due.setDate(due.getDate() + c.cycleDays);
    return due.toISOString().slice(0, 10) <= horizonIso;
  }).length;
  const vi = locale === "vi";
  const nextAction =
    dueClients > 0
      ? {
          title: vi
            ? `${dueClients} khách đến hạn làm lại móng`
            : `${dueClients} client${dueClients === 1 ? " is" : "s are"} due for a fill`,
          body: vi
            ? "Chuẩn bị tin nhắn nhắc trước khi khách đặt chỗ khác."
            : "Prepare their reminders before they book somewhere else.",
          href: "/app/rebook",
          cta: vi ? "Chuẩn bị tin nhắn" : "Prepare reminders",
        }
      : readyPosts.length > 0
        ? {
            title: vi ? "Đăng bài đã sẵn sàng hôm nay" : "Post today's ready caption",
            body: vi
              ? `${readyPosts.length} bài đang chờ bên dưới — copy một bài và đăng.`
              : `${readyPosts.length} post${readyPosts.length === 1 ? "" : "s"} waiting below — copy one and post it.`,
            href: "#ready-to-post",
            cta: vi ? "Copy bài bên dưới" : "Copy a post below",
          }
        : {
            title: vi ? "Viết bài cho tuần này" : "Create my week",
            body: vi
              ? "Một chạm, cả tuần caption sẵn sàng copy."
              : "One click, a week of captions ready to copy.",
            href: "/app/create",
            cta: vi ? "Tạo tuần của tôi" : "Create my week",
          };
  const doneCount = steps.filter((s) => s.done).length;
  const today = new Date(`${todayIso()}T00:00:00`);
  const upcoming = nextSeasons(today, 1)[0];
  const daysToSeason = Math.round(
    (upcoming.date.getTime() - today.getTime()) / 86400000,
  );

  return (
    <div className="space-y-8">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="page-title">
            {profile.salonName
              ? t.greetingWithSalon(profile.salonName)
              : t.welcome}
          </h1>
          <p className="mt-1.5 text-sm text-muted">
            {t.todayPrefix(todayName)}
            {readyPosts.length > 0
              ? t.readyPosts(readyPosts.length)
              : t.nothingWaiting}
          </p>
        </div>
        <p className="meta-line">
          {t.planUsage(planName(user.plan), used, limit)}
        </p>
      </header>

      <section
        aria-label={vi ? "Việc quan trọng nhất" : "Next best action"}
        className="flex flex-col gap-3 rounded-2xl bg-plum p-5 text-white sm:flex-row sm:items-center sm:justify-between"
      >
        <div>
          <p className="text-sm font-semibold text-blush">
            {vi ? "Việc quan trọng nhất" : "Next best action"}
          </p>
          <h2 className="mt-1 font-display text-2xl font-semibold tracking-tight">
            {nextAction.title}
          </h2>
          <p className="mt-1 text-sm text-blush/90">{nextAction.body}</p>
        </div>
        <Link
          href={nextAction.href}
          className="inline-flex min-h-14 w-full shrink-0 items-center justify-center gap-2 rounded-2xl bg-white px-6 py-3 text-base font-bold text-plum transition duration-150 hover:bg-blush active:scale-[0.98] sm:w-auto"
        >
          {nextAction.cta}
          <ArrowRightIcon className="h-4 w-4" />
        </Link>
      </section>

      {nextStep && (
        <section
          aria-label={t.gettingStarted(doneCount)}
          className="rounded-xl border border-rose/30 bg-blush/50 p-4 sm:p-5"
        >
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-sm font-semibold text-plum">
              {t.gettingStarted(doneCount)}
            </h2>
            <div
              aria-hidden="true"
              className="h-1.5 w-24 overflow-hidden rounded-full bg-white/70"
            >
              <div
                className="h-full rounded-full bg-rose"
                style={{ width: `${(doneCount / steps.length) * 100}%` }}
              />
            </div>
          </div>
          <ol className="mt-3 space-y-2">
            {steps.map((step, index) => (
              <li
                key={step.href}
                className="flex items-center gap-2.5 text-sm"
              >
                <span
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold ${
                    step.done
                      ? "bg-plum text-white"
                      : step === nextStep
                        ? "bg-white text-plum ring-1 ring-rose/40"
                        : "bg-white/70 text-muted"
                  }`}
                >
                  {step.done ? (
                    <CheckIcon className="h-3 w-3" />
                  ) : (
                    index + 1
                  )}
                </span>
                {step === nextStep ? (
                  <Link
                    href={step.href}
                    className="inline-flex items-center gap-1 font-semibold text-plum underline-offset-2 hover:underline"
                  >
                    {step.label}
                    <ArrowRightIcon className="h-3.5 w-3.5" />
                  </Link>
                ) : (
                  <span className={step.done ? "text-muted" : "text-plum"}>
                    {step.label}
                    {step.done && (
                      <span className="sr-only"> — {t.stepDone}</span>
                    )}
                  </span>
                )}
              </li>
            ))}
          </ol>
        </section>
      )}

      <section id="ready-to-post" aria-label={t.readyToPost} className="scroll-mt-24">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold tracking-tight">{t.readyToPost}</h2>
          <div className="flex items-center gap-3">
            {readyPosts.length > 1 && (
              <CopyButton
                text={readyPosts
                  .map((i) => captionWithTags(i.body, i.hashtags))
                  .join("\n\n---\n\n")}
                label={vi ? "Copy tất cả" : "Copy all"}
                className="btn-secondary btn-sm"
              />
            )}
            <Link
              href="/app/library"
              className="inline-flex items-center gap-1 text-sm font-semibold text-rose-dark hover:underline"
            >
              {t.openLibrary}
              <ArrowRightIcon className="h-4 w-4" />
            </Link>
          </div>
        </div>

        {readyPosts.length === 0 &&
        readyCampaigns.length === 0 &&
        readyReplies.length === 0 ? (
          <div className="card mt-4 flex flex-col items-start gap-3 py-8">
            <p className="font-semibold">{t.blank.title}</p>
            <p className="max-w-md text-sm text-muted">{t.blank.body}</p>
            <Link href="/app/create" className="btn-primary">
              <CalendarIcon className="h-4 w-4" />
              {t.blank.cta}
            </Link>
          </div>
        ) : (
          <ul className="mt-4 divide-y divide-line rounded-xl border border-line bg-white">
            {readyPosts.map((item) => (
              <li
                key={item.id}
                className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center"
              >
                <div className="min-w-0 flex-1">
                  <p className="meta-line">
                    {[item.dayLabel, item.platform, item.format, item.bestTime]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                  <p className="mt-1 truncate font-semibold">{item.hook}</p>
                  <p className="mt-0.5 line-clamp-1 text-sm text-muted">
                    {item.body}
                  </p>
                </div>
                <CopyButton
                  text={captionWithTags(item.body, item.hashtags)}
                  label={t.copyCaption}
                  className="btn-primary min-h-12 w-full shrink-0 sm:w-auto sm:self-center"
                />
              </li>
            ))}
            {readyCampaigns.map((item) => (
              <li
                key={item.id}
                className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center"
              >
                <div className="min-w-0 flex-1">
                  <p className="meta-line">
                    {[item.channel, item.title || t.campaignFallback]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                  <p className="mt-1 truncate font-semibold">{item.hook}</p>
                  <p className="mt-0.5 line-clamp-1 text-sm text-muted">
                    {item.body}
                  </p>
                </div>
                <CopyButton
                  text={contentToText(item)}
                  label={t.copyMessage}
                  className="btn-secondary btn-sm shrink-0 self-start sm:self-center"
                />
              </li>
            ))}
            {readyReplies.map((item) => (
              <li
                key={item.id}
                className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center"
              >
                <div className="min-w-0 flex-1">
                  <p className="meta-line">
                    {[item.title, item.platform].filter(Boolean).join(" · ")}
                  </p>
                  <p className="mt-1 truncate font-semibold">{item.hook}</p>
                  <p className="mt-0.5 line-clamp-1 text-sm text-muted">
                    {item.body}
                  </p>
                </div>
                <CopyButton
                  text={item.body}
                  label={t.copyReply}
                  className="btn-secondary btn-sm shrink-0 self-start sm:self-center"
                />
              </li>
            ))}
          </ul>
        )}
      </section>

      {daysToSeason <= 35 && (
        <Link
          href="/app/create?mode=seasonal"
          className="flex min-h-14 items-center justify-between gap-3 rounded-2xl border border-rose/40 bg-blush/60 px-5 py-3 font-bold text-plum transition hover:border-rose active:scale-[0.99]"
        >
          <span>
            {vi
              ? `${upcoming.name} còn ${Math.max(daysToSeason, 0)} ngày — lên bài theo mùa ngay`
              : `${upcoming.name} is ${Math.max(daysToSeason, 0)} days away — plan seasonal posts now`}
          </span>
          <ArrowRightIcon className="h-4 w-4 shrink-0" />
        </Link>
      )}

      <nav
        aria-label={vi ? "Hành động nhanh" : "Quick actions"}
        className="grid grid-cols-2 gap-3 lg:grid-cols-3"
      >
        {[
          { href: "/app/create", en: "Create my week", vi: "Tạo tuần của tôi" },
          { href: "/app/campaigns", en: "Fill an open chair", vi: "Lấp ghế trống" },
          { href: "/app/rebook", en: "Bring clients back", vi: "Nhắc khách quay lại" },
          { href: "/app/create?mode=photo", en: "Photo to post", vi: "Ảnh thành bài" },
          { href: "/app/reviews?mode=kit", en: "Get Google reviews", vi: "Xin review Google" },
          { href: "/app/campaigns?type=gift_card", en: "Sell gift cards", vi: "Bán thẻ quà tặng" },
          { href: "/app/campaigns?type=first_visit_followup", en: "Keep first-time clients", vi: "Giữ khách lần đầu" },
          { href: "/app/campaigns?type=membership_package", en: "Sell packages", vi: "Bán gói dịch vụ" },
          { href: "/app/campaigns?type=price_increase", en: "Announce new prices", vi: "Thông báo giá mới" },
        ].map((a) => (
          <Link
            key={a.en}
            href={a.href}
            className="group flex min-h-24 flex-col items-start justify-between gap-3 rounded-3xl border border-line bg-white p-4 text-left font-display text-lg font-semibold text-ink shadow-[0_12px_28px_-18px_rgba(22,13,18,0.35)] transition duration-200 ease-[var(--ease-out)] hover:-translate-y-0.5 hover:border-gold active:scale-[0.98]"
          >
            {vi ? a.vi : a.en}
            <ArrowRightIcon className="h-3.5 w-3.5" />
          </Link>
        ))}
      </nav>

      <p className="text-xs text-muted">
        {t.footer(
          counts.posts + counts.campaigns + counts.replies,
          counts.used,
          !aiOn,
        )}
      </p>
    </div>
  );
}
