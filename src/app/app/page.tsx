import Link from "next/link";
import { redirect } from "next/navigation";
import CopyButton from "@/components/CopyButton";
import DailyGrowthBrief from "@/components/DailyGrowthBrief";
import MoneyReport from "@/components/MoneyReport";
import WeeklyPlanPanel from "@/components/WeeklyPlanPanel";
import ReadyPostCard from "@/components/ReadyPostCard";
import { NextStepPreview, type NextStepKind } from "@/components/MeaningfulPreviews";
import WeekQueueActions from "@/components/WeekQueueActions";
import {
  ArrowRightIcon,
  CalendarIcon,
  CheckIcon,
} from "@/components/icons";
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

  // Guided flow: exactly ONE primary action, chosen from real state, so a
  // new owner knows where to tap within 3 seconds. Everything else is
  // secondary or folded away below.
  const primary = !hasSalonCore(profile)
    ? {
        title: vi ? "Bước 1: Cho Polisha biết tiệm của bạn" : "Step 1: Tell Polisha about your salon",
        body: vi ? "Chọn mẫu có sẵn, sửa vài chữ. Xong là có bài đăng ngay." : "Pick a ready-made template, tweak a few words. Then your first posts appear.",
        cta: vi ? "Bắt đầu — 1 phút" : "Start — 1 minute",
        href: "/app/welcome",
        kind: "profile" as NextStepKind,
      }
    : counts.posts + counts.campaigns === 0
      ? {
          title: vi ? "Tạo tuần bài đầu tiên" : "Create your first week of posts",
          body: vi ? "Một chạm, Polisha viết sẵn 7 bài. Bạn chỉ việc copy đăng." : "One tap and Polisha writes 7 ready posts. You just copy and post.",
          cta: vi ? "Tạo tuần của tôi" : "Create my week",
          href: "/app/create",
          kind: "week" as NextStepKind,
        }
      : rescueActionable > 0
        ? {
            title: vi ? `${rescueActionable} khách nên nhắn hôm nay` : `${rescueActionable} clients to text today`,
            body: rescue.hasTicket && rescueValueCents > 0
              ? vi ? `Nếu họ đặt lịch: ~$${Math.round(rescueValueCents / 100)}. Tin nhắn viết sẵn, chỉ khách đã đồng ý.` : `If they book: ~$${Math.round(rescueValueCents / 100)}. Texts are written for you, consented clients only.`
              : vi ? "Tin nhắn viết sẵn với 2 giờ trống thật, chỉ khách đã đồng ý." : "Texts written for you with two real open times, consented clients only.",
            cta: vi ? "Soạn tin ngay" : "Write the texts",
            href: `/app/rebook?rescue=${rescue.actionable.due > 0 ? "due" : rescue.actionable.overdue > 0 ? "overdue" : "lapsed"}`,
            kind: "text" as NextStepKind,
          }
        : readyPosts.length > 0
          ? {
              title: vi ? `${readyPosts.length} bài sẵn sàng đăng` : `${readyPosts.length} posts ready to publish`,
              body: vi ? "Copy bài đầu tiên bên dưới và đăng. Xong việc hôm nay." : "Copy the first post below and publish it. Done for today.",
              cta: vi ? "Xem bài sẵn sàng" : "See ready posts",
              href: "#ready-to-post",
              kind: "post" as NextStepKind,
            }
          : {
              title: vi ? "Tạo tuần bài mới" : "Create a fresh week",
              body: vi ? "Một chạm có 7 bài mới cho tuần này." : "One tap for 7 fresh posts this week.",
              cta: vi ? "Tạo tuần của tôi" : "Create my week",
              href: "/app/create",
              kind: "week" as NextStepKind,
            };
  const previewPost = readyPosts[0];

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

      <section className="overflow-hidden rounded-3xl border border-gold/50 bg-white shadow-[0_18px_40px_-24px_rgba(22,13,18,0.45)]">
        <div className="grid sm:grid-cols-[1.2fr_1fr]">
          <div className="p-5 sm:p-7">
            <p className="meta-line">{vi ? "Việc tiếp theo" : "Your next step"}</p>
            <h2 className="mt-1 font-display text-2xl font-semibold leading-tight sm:text-3xl">{primary.title}</h2>
            <p className="mt-2 max-w-md text-sm text-muted">{primary.body}</p>
            <Link href={primary.href} className="btn-primary mt-5 min-h-12 px-6 text-base">
              {primary.cta}
              <ArrowRightIcon className="h-4 w-4" />
            </Link>
            <ol className="mt-6 flex flex-wrap gap-2" aria-label={t.gettingStarted(doneCount)}>
              {steps.map((step, index) => (
                <li key={step.label} className={`inline-flex min-h-8 items-center gap-1.5 rounded-full px-3 text-xs font-semibold ${step.done ? "bg-white/10 text-white/85" : step === nextStep ? "bg-gold text-plum" : "border border-line bg-white/5 text-white/70"}`}>
                  {step.done ? <CheckIcon className="h-3 w-3" /> : <span>{index + 1}</span>}
                  {step.label}
                </li>
              ))}
            </ol>
          </div>
          {/* Preview matches the one action on screen — template, week
              board, text bubble or the real ready post. No stock photo. */}
          <div className="relative flex min-h-48 items-center bg-plum p-5 text-white sm:min-h-full">
            <div className="w-full">
              <NextStepPreview
                vi={vi}
                kind={primary.kind}
                hook={primary.kind === "post" ? previewPost?.hook : undefined}
                body={primary.kind === "post" ? previewPost?.body : undefined}
              />
            </div>
          </div>
        </div>
      </section>

      <details className="group rounded-3xl border border-line bg-white/60 p-4 sm:p-5">
        <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between font-semibold">
          {vi ? "Xem thêm: gợi ý hôm nay, kế hoạch tuần, báo cáo tiền" : "More: today's tip, weekly plan, money report"}
          <ArrowRightIcon className="h-4 w-4 transition group-open:rotate-90" />
        </summary>
        <div className="mt-4 space-y-6">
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

        </div>
      </details>

      <section id="ready-to-post" aria-label={t.readyToPost} className="scroll-mt-24">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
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
          <>
            {/* Ready posts as real post cards in a grid — salon header,
                platform, day/time, a visual matched to each post, caption
                that expands in place, two uniform actions. */}
            {readyPosts.length > 0 && (
              <ul className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {readyPosts.map((item, index) => (
                  <li key={item.id} className="min-w-0">
                    <ReadyPostCard
                      item={item}
                      index={index}
                      salonName={profile.salonName}
                      caption={captionWithTags(item.body, item.hashtags)}
                      copyLabel={vi ? "Sao chép" : "Copy"}
                      publishState={
                        dashboardPublishState(jobsByContent.get(item.id) ?? []).state
                      }
                      vi={vi}
                    />
                  </li>
                ))}
              </ul>
            )}
            {(readyCampaigns.length > 0 || readyReplies.length > 0) && (
              <ul className="mt-4 grid gap-4 sm:grid-cols-2">
                {readyCampaigns.map((item) => (
                  <li
                    key={item.id}
                    className="flex flex-col gap-3 rounded-3xl border border-line bg-white p-4"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="meta-line">
                        {[item.channel, item.title || t.campaignFallback]
                          .filter(Boolean)
                          .join(" · ")}
                      </p>
                      <h3 className="mt-1 font-semibold leading-snug">{item.hook}</h3>
                      <p className="mt-1 line-clamp-3 text-sm leading-relaxed text-muted">
                        {item.body}
                      </p>
                    </div>
                    <CopyButton
                      text={contentToText(item)}
                      label={t.copyMessage}
                      className="btn-secondary btn-sm min-h-12 w-full"
                    />
                  </li>
                ))}
                {readyReplies.map((item) => (
                  <li
                    key={item.id}
                    className="flex flex-col gap-3 rounded-3xl border border-line bg-white p-4"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="meta-line">
                        {[item.title, item.platform].filter(Boolean).join(" · ")}
                      </p>
                      <h3 className="mt-1 font-semibold leading-snug">{item.hook}</h3>
                      <p className="mt-1 line-clamp-3 text-sm leading-relaxed text-muted">
                        {item.body}
                      </p>
                    </div>
                    <CopyButton
                      text={item.body}
                      label={t.copyReply}
                      className="btn-secondary btn-sm min-h-12 w-full"
                    />
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </section>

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
            className="group flex min-h-14 items-center justify-between gap-2 rounded-full border border-line bg-white px-4 py-2 text-left text-sm font-semibold text-ink transition duration-200 ease-[var(--ease-out)] hover:border-gold active:scale-[0.98]"
          >
            {vi ? a.vi : a.en}
            <ArrowRightIcon className="h-3.5 w-3.5" />
          </Link>
        ))}
      </nav>

    </div>
  );
}
