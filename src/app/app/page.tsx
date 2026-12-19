import Link from "next/link";
import { redirect } from "next/navigation";
import CopyButton from "@/components/CopyButton";
import {
  ArrowRightIcon,
  CalendarIcon,
  CheckIcon,
  MegaphoneIcon,
  StarIcon,
} from "@/components/icons";
import { isAiConfigured } from "@/lib/ai";
import { getCurrentUser } from "@/lib/auth";
import { countContentByKind, getProfile, getUsage, listClients, listContent } from "@/lib/db";
import { todayIso } from "@/lib/dates";
import { captionWithTags, contentToText } from "@/lib/format";
import { monthKey, monthlyLimit, planName } from "@/lib/plans";
import { hasSalonCore } from "@/lib/profile";
import { getRequestLocale } from "@/lib/locale.server";
import { getOverviewDictionary } from "@/lib/messages/overview";
import { getMetaDictionary } from "@/lib/messages/meta";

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
  const limit = monthlyLimit(user.plan);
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
            href: "/app/library",
            cta: vi ? "Mở thư viện" : "Open library",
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
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-blush">
            {vi ? "Việc quan trọng nhất" : "Next best action"}
          </p>
          <h2 className="mt-1 font-display text-2xl font-semibold tracking-tight">
            {nextAction.title}
          </h2>
          <p className="mt-1 text-sm text-blush/90">{nextAction.body}</p>
        </div>
        <Link
          href={nextAction.href}
          className="inline-flex min-h-11 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-plum transition duration-150 hover:bg-blush active:scale-[0.98]"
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

      <section aria-label={t.readyToPost}>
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
                  className="btn-primary btn-sm shrink-0 self-start sm:self-center"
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

      <section aria-label={t.moneyMoves.title}>
        <h2 className="text-lg font-semibold tracking-tight">
          {t.moneyMoves.title}
        </h2>
        <p className="mt-1 text-sm text-muted">{t.moneyMoves.body}</p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Link
            href="/app/campaigns"
            className="group rounded-2xl bg-plum p-5 text-white transition hover:bg-ink"
          >
            <MegaphoneIcon className="h-5 w-5 text-blush" />
            <h3 className="mt-3 text-lg font-semibold">
              {t.moneyMoves.fillChair.title}
            </h3>
            <p className="mt-1 text-sm text-blush/90">
              {t.moneyMoves.fillChair.body}
            </p>
            <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold">
              {t.moneyMoves.fillChair.cta}
              <ArrowRightIcon className="h-4 w-4 transition group-hover:translate-x-0.5" />
            </span>
          </Link>
          <Link
            href="/app/rebook"
            className="group rounded-2xl border border-gold/50 bg-white p-5 transition hover:border-gold"
          >
            <StarIcon className="h-5 w-5 text-rose-dark" />
            <h3 className="mt-3 text-lg font-semibold">
              {t.moneyMoves.rebook.title}
            </h3>
            <p className="mt-1 text-sm text-muted">{t.moneyMoves.rebook.body}</p>
            <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-rose-dark">
              {t.moneyMoves.rebook.cta}
              <ArrowRightIcon className="h-4 w-4 transition group-hover:translate-x-0.5" />
            </span>
          </Link>
          <Link
            href="/app/create"
            className="group rounded-2xl border border-line bg-white p-5 transition hover:border-gold"
          >
            <CalendarIcon className="h-5 w-5 text-rose-dark" />
            <h3 className="mt-3 text-lg font-semibold">
              {t.moneyMoves.photo.title}
            </h3>
            <p className="mt-1 text-sm text-muted">{t.moneyMoves.photo.body}</p>
            <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-rose-dark">
              {t.moneyMoves.photo.cta}
              <ArrowRightIcon className="h-4 w-4 transition group-hover:translate-x-0.5" />
            </span>
          </Link>
          <Link
            href="/app/reviews"
            className="group rounded-2xl border border-line bg-white p-5 transition hover:border-gold"
          >
            <StarIcon className="h-5 w-5 text-rose-dark" />
            <h3 className="mt-3 text-lg font-semibold">
              {t.moneyMoves.reviews.title}
            </h3>
            <p className="mt-1 text-sm text-muted">
              {t.moneyMoves.reviews.body}
            </p>
            <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-rose-dark">
              {t.moneyMoves.reviews.cta}
              <ArrowRightIcon className="h-4 w-4 transition group-hover:translate-x-0.5" />
            </span>
          </Link>
          <Link
            href="/app/create"
            className="group rounded-2xl border border-line bg-white p-5 transition hover:border-gold"
          >
            <CalendarIcon className="h-5 w-5 text-rose-dark" />
            <h3 className="mt-3 text-lg font-semibold">
              {t.moneyMoves.planWeek.title}
            </h3>
            <p className="mt-1 text-sm text-muted">
              {t.moneyMoves.planWeek.body}
            </p>
            <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-rose-dark">
              {t.moneyMoves.planWeek.cta}
              <ArrowRightIcon className="h-4 w-4 transition group-hover:translate-x-0.5" />
            </span>
          </Link>
        </div>
      </section>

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
