import Link from "next/link";
import { redirect } from "next/navigation";
import CopyButton from "@/components/CopyButton";
import DailyGrowthBrief from "@/components/DailyGrowthBrief";
import MoneyReport from "@/components/MoneyReport";
import WeeklyPlanPanel from "@/components/WeeklyPlanPanel";
import ReadyPostActions from "@/components/ReadyPostActions";
import WeekQueueActions from "@/components/WeekQueueActions";
import {
  ArrowRightIcon,
  CalendarIcon,
  CheckIcon,
} from "@/components/icons";
import { isAiConfigured } from "@/lib/ai";
import { getCurrentUser } from "@/lib/auth";
import { countContentByKind, getAvgTicketCents, getProfile, getUsage, listAllClients, listContent, listPublishJobs, effectiveMonthlyLimit, moneyReport } from "@/lib/db";
import { dashboardPublishState } from "@/lib/publishing";
import { buildGrowthBrief, isContactable } from "@/lib/growthBrief";
import { addDaysIso, todayIso } from "@/lib/dates";
import { captionWithTags, contentToText } from "@/lib/format";
import { monthKey, planHasFeature, planName } from "@/lib/plans";
import { hasSalonCore } from "@/lib/profile";
import { getRequestLocale } from "@/lib/locale.server";
import { getOverviewDictionary } from "@/lib/messages/overview";
import { getMetaDictionary } from "@/lib/messages/meta";
import { nextSeasons } from "@/lib/seasons";
import { buildWeeklyPlan, weeklySignals } from "@/lib/weeklyPlan";
import { rescueSummary } from "@/lib/januaryRescue";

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
  // Publish-in-place state per ready post: uncertain/inflight/published
  // posts show their honest state instead of a duplicate Post button.
  const jobsByContent = new Map<number, string[]>();
  for (const job of listPublishJobs(user.id, 200)) {
    if (job.contentItemId == null) continue;
    const list = jobsByContent.get(job.contentItemId) ?? [];
    list.push(job.status);
    jobsByContent.set(job.contentItemId, list);
  }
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
      href: "/app/welcome",
    },
    {
      done: counts.posts + counts.campaigns > 0,
      label: t.steps.firstWeek,
      href: "/app/welcome",
    },
    {
      done: counts.used > 0,
      label: t.steps.markUsed,
      href: "/app/library",
    },
  ];
  const nextStep = steps.find((s) => !s.done);

  const vi = locale === "vi";
  const doneCount = steps.filter((s) => s.done).length;
  const today = new Date(`${todayIso()}T00:00:00`);
  const upcoming = nextSeasons(today, 1)[0];
  const daysToSeason = Math.round(
    (upcoming.date.getTime() - today.getTime()) / 86400000,
  );

  // Daily Growth Brief: one opportunity from real salon data only.
  const allClients = listAllClients(user.id);
  const brief = buildGrowthBrief({
    todayIso: todayIso(),
    clients: allClients,
    readyPosts: readyPosts.length,
    totalContent: counts.posts + counts.campaigns + counts.replies,
    hasReviewLink: Boolean(profile.reviewLink.trim()),
    confirmedConsentClients: allClients.filter(isContactable).length,
    season: { name: upcoming.name, daysAway: daysToSeason },
    avgTicketCents: getAvgTicketCents(user.id),
  });

  // Smart weekly plan from real signals (consented due/lapsed clients,
  // real offer/review link, upcoming season) — starts tomorrow.
  const weeklyPlan = buildWeeklyPlan({
    // Calendar math on the local ISO day; +86400000ms then toISOString()
    // drifts a day across timezones/DST.
    startDateKey: addDaysIso(todayIso(), 1),
    ...weeklySignals(allClients, todayIso()),
    hasReviewLink: Boolean(profile.reviewLink.trim()),
    hasOffer: Boolean(profile.offer.trim()),
    hasBookingLink: Boolean(profile.bookingLink.trim()),
    seasonName: daysToSeason <= 21 ? upcoming.name : undefined,
  });

  const rescue = rescueSummary(allClients, "sms", new Date(), getAvgTicketCents(user.id));
  const rescueActionable =
    rescue.actionable.due + rescue.actionable.overdue + rescue.actionable.lapsed;
  const rescueValueCents =
    rescue.valueIfBookCents.due + rescue.valueIfBookCents.overdue + rescue.valueIfBookCents.lapsed;
  const januarySeason = today.getMonth() === 11 || today.getMonth() === 0;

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

      <DailyGrowthBrief brief={brief} locale={locale} />

      {(rescueActionable > 0 || rescue.actionable.prebook > 0) && (
        <Link
          href={`/app/rebook?rescue=${rescue.actionable.due > 0 ? "due" : rescue.actionable.overdue > 0 ? "overdue" : rescue.actionable.lapsed > 0 ? "lapsed" : "prebook"}`}
          className="flex min-h-14 flex-col gap-1 rounded-3xl border border-gold/50 bg-white px-5 py-4 transition hover:border-gold active:scale-[0.99] sm:flex-row sm:items-center sm:justify-between"
        >
          <span>
            <span className="block font-display text-lg font-semibold">
              {januarySeason
                ? vi ? "Cứu lịch tháng 1" : "January Rescue"
                : vi ? "Lấp ghế tuần này" : "Fill chairs this week"}
              {": "}
              {vi
                ? `${rescue.actionable.due} đến kỳ · ${rescue.actionable.overdue} quá kỳ · ${rescue.actionable.lapsed} vắng 60–90 ngày · ${rescue.actionable.prebook} chốt tại ghế`
                : `${rescue.actionable.due} due · ${rescue.actionable.overdue} overdue · ${rescue.actionable.lapsed} gone 60–90d · ${rescue.actionable.prebook} to pre-book`}
            </span>
            <span className="mt-0.5 block text-sm text-muted">
              {rescue.hasTicket && rescueValueCents > 0
                ? vi
                  ? `Nếu họ đặt lịch: ~$${Math.round(rescueValueCents / 100)} — 1 chạm soạn tin 2 giờ thật + perk nhỏ, chỉ khách đã đồng ý.`
                  : `If they book: ~$${Math.round(rescueValueCents / 100)} — one tap writes texts with two real times + a small perk, consented clients only.`
                : vi
                  ? "1 chạm soạn tin 2 giờ thật + perk nhỏ, chỉ khách đã đồng ý."
                  : "One tap writes texts with two real times + a small perk, consented clients only."}
            </span>
          </span>
          <ArrowRightIcon className="h-5 w-5 shrink-0" />
        </Link>
      )}

      <WeeklyPlanPanel
        plan={weeklyPlan}
        locale={locale}
        seasonName={daysToSeason <= 21 ? upcoming.name : undefined}
      />

      {planHasFeature(user.plan, "money_report") ? (
        <MoneyReport week={moneyReport(user.id, 7)} month={moneyReport(user.id, 30)} />
      ) : (
        <section className="card flex flex-wrap items-center justify-between gap-3 p-5">
          <div>
            <h2 className="font-semibold">{vi ? "Báo cáo tiền" : "Money report"}</h2>
            <p className="mt-1 text-sm text-muted">
              {vi
                ? "Thấy bài đăng và link nào thật sự lấp ghế — có trong gói Starter."
                : "See which posts and links actually filled chairs — included with Starter."}
            </p>
          </div>
          <Link href="/app/settings#plan" className="btn-primary min-h-11 px-5 text-sm">
            {vi ? "Nâng cấp Starter" : "Upgrade to Starter"}
          </Link>
        </section>
      )}

      {nextStep && (
        <section
          aria-label={t.gettingStarted(doneCount)}
          className="rounded-xl border border-rose/30 bg-blush/50 p-4 sm:p-5"
        >
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-sm font-semibold text-ink">
              {t.gettingStarted(doneCount)}
            </h2>
            <div
              aria-hidden="true"
              className="h-1.5 w-24 overflow-hidden rounded-full bg-white/70"
            >
              <div
                className="progress-fill h-full rounded-full bg-rose"
                style={{ width: `${(doneCount / steps.length) * 100}%` }}
              />
            </div>
          </div>
          <ol className="mt-3 space-y-2">
            {steps.map((step, index) => (
              <li
                key={step.label}
                className="flex items-center gap-2.5 text-sm"
              >
                <span
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold ${
                    step.done
                      ? "bg-plum text-white"
                      : step === nextStep
                        ? "bg-gold text-plum ring-1 ring-rose/40"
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
                    className="inline-flex min-h-8 items-center gap-1 font-semibold text-ink underline-offset-2 hover:underline"
                  >
                    {step.label}
                    <ArrowRightIcon className="h-3.5 w-3.5" />
                  </Link>
                ) : (
                  <span className={step.done ? "text-muted" : "text-ink"}>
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
          <div className="flex flex-wrap items-center gap-3">
            {readyPosts.length > 1 && <WeekQueueActions />}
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
              className="inline-flex min-h-8 items-center gap-1 text-sm font-semibold text-rose-dark hover:underline"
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
                <ReadyPostActions
                  item={item}
                  caption={captionWithTags(item.body, item.hashtags)}
                  copyLabel={t.copyCaption}
                  publishState={
                    dashboardPublishState(jobsByContent.get(item.id) ?? []).state
                  }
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
          className="flex min-h-14 items-center justify-between gap-3 rounded-2xl border border-rose/40 bg-blush/60 px-5 py-3 font-bold text-ink transition hover:border-rose active:scale-[0.99]"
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
        className="grid grid-cols-2 gap-3 lg:grid-cols-4"
      >
        {[
          { href: "/app/create", en: "Create my week", vi: "Tạo tuần của tôi" },
          { href: "/app/campaigns", en: "Fill an open chair", vi: "Lấp ghế trống" },
          { href: "/app/rebook", en: "Bring clients back", vi: "Nhắc khách quay lại" },
          { href: "/app/reviews?mode=kit", en: "Get Google reviews", vi: "Xin review Google" },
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
