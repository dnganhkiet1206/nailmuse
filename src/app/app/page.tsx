import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { APP_STRINGS, isLocale, LOCALE_COOKIE } from "@/lib/i18n";
import CopyButton from "@/components/CopyButton";
import {
  ArrowRightIcon,
  CalendarIcon,
  MegaphoneIcon,
  StarIcon,
} from "@/components/icons";
import { isAiConfigured } from "@/lib/ai";
import { getCurrentUser } from "@/lib/auth";
import { countContentByKind, getProfile, getUsage, listContent } from "@/lib/db";
import { captionWithTags, contentToText } from "@/lib/format";
import { monthKey, monthlyLimit, planName } from "@/lib/plans";

export const metadata = { title: "Overview" };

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
  const cookieLocale = (await cookies()).get(LOCALE_COOKIE)?.value;
  const s = APP_STRINGS[isLocale(cookieLocale) ? cookieLocale : "en"];
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const profile = getProfile(user.id);
  const items = listContent(user.id, { limit: 60 });
  const counts = countContentByKind(user.id);
  const used = getUsage(user.id, monthKey());
  const limit = monthlyLimit(user.plan);
  const aiOn = isAiConfigured();

  const todayName = new Date().toLocaleDateString("en-US", {
    weekday: "long",
  });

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
      done: Boolean(profile.salonName && profile.services && profile.bookingLink),
      label: "Complete your salon profile",
      href: "/app/settings",
    },
    {
      done: counts.posts + counts.campaigns > 0,
      label: "Write your first week of posts",
      href: "/app/create",
    },
    {
      done: counts.used > 0,
      label: "Copy a post and mark it used",
      href: "/app/library",
    },
  ];
  const nextStep = steps.find((s) => !s.done);
  const doneCount = steps.filter((s) => s.done).length;

  return (
    <div className="space-y-8">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">
            {profile.salonName ? `Hi, ${profile.salonName}` : "Welcome to Polisha AI"}
          </h1>
          <p className="mt-1.5 text-sm text-muted">
            It’s {todayName}.{" "}
            {readyPosts.length > 0
              ? `${readyPosts.length} post${readyPosts.length === 1 ? "" : "s"} ready to copy and post.`
              : "Nothing waiting to post — write this week’s posts in a minute."}
          </p>
        </div>
        <p className="meta-line">
          {planName(user.plan)} plan · {used} of {limit} used this month
        </p>
      </header>

      {nextStep && (
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1 rounded-xl border border-rose/30 bg-blush/50 px-4 py-3 text-sm">
          <span className="font-semibold text-plum">
            Getting started {doneCount}/3
          </span>
          <span aria-hidden="true" className="text-muted">·</span>
          <Link
            href={nextStep.href}
            className="inline-flex items-center gap-1 font-medium text-plum underline-offset-2 hover:underline"
          >
            {nextStep.label}
            <ArrowRightIcon className="h-3.5 w-3.5" />
          </Link>
        </p>
      )}

      <section aria-label={s.readyToPost}>
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold tracking-tight">{s.readyToPost}</h2>
          <Link
            href="/app/library"
            className="inline-flex items-center gap-1 text-sm font-semibold text-rose-dark hover:underline"
          >
            {s.openLibrary}
            <ArrowRightIcon className="h-4 w-4" />
          </Link>
        </div>

        {readyPosts.length === 0 &&
        readyCampaigns.length === 0 &&
        readyReplies.length === 0 ? (
          <div className="card mt-4 flex flex-col items-start gap-3 py-8">
            <p className="font-semibold">Your week is a blank slate</p>
            <p className="max-w-md text-sm text-muted">
              Pick a goal — fill slow days, grow on Instagram, win clients
              back — and Polisha AI writes the posts around your services and
              prices.
            </p>
            <Link href="/app/create" className="btn-primary">
              <CalendarIcon className="h-4 w-4" />
              Write my posts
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
                  label="Copy caption"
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
                    {[item.channel, item.title || "Campaign"]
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
                  label="Copy message"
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
                  label="Copy reply"
                  className="btn-secondary btn-sm shrink-0 self-start sm:self-center"
                />
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Link
          href="/app/create"
          className="group rounded-xl bg-plum p-5 text-white transition hover:bg-ink"
        >
          <CalendarIcon className="h-5 w-5 text-blush" />
          <h2 className="mt-3 text-lg font-semibold">{s.planNextWeek}</h2>
          <p className="mt-1 text-sm text-blush/90">
            A fresh calendar of captions, hashtags and photo ideas.
          </p>
          <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold">
            Write my posts
            <ArrowRightIcon className="h-4 w-4 transition group-hover:translate-x-0.5" />
          </span>
        </Link>
        <Link
          href="/app/campaigns"
          className="group rounded-xl border border-line bg-white p-5 transition hover:border-rose"
        >
          <MegaphoneIcon className="h-5 w-5 text-rose-dark" />
          <h2 className="mt-3 text-lg font-semibold">
            Fill a slow day, win clients back
          </h2>
          <p className="mt-1 text-sm text-muted">
            One SMS, email or Instagram DM, written in your voice.
          </p>
          <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-rose-dark">
            Write a campaign
            <ArrowRightIcon className="h-4 w-4 transition group-hover:translate-x-0.5" />
          </span>
        </Link>
        <Link
          href="/app/reviews"
          className="group rounded-xl border border-line bg-white p-5 transition hover:border-rose"
        >
          <StarIcon className="h-5 w-5 text-rose-dark" />
          <h2 className="mt-3 text-lg font-semibold">
            Reply to Google reviews
          </h2>
          <p className="mt-1 text-sm text-muted">
            A calm, polite public reply to a happy or unhappy review — you
            copy and post it yourself.
          </p>
          <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-rose-dark">
            Write a reply
            <ArrowRightIcon className="h-4 w-4 transition group-hover:translate-x-0.5" />
          </span>
        </Link>
      </section>

      <p className="text-xs text-muted">
        {counts.posts + counts.campaigns + counts.replies} saved · {counts.used} marked used
        {!aiOn &&
          " · Drafts come from built-in nail salon templates tuned to your profile — edit any line before posting."}
      </p>
    </div>
  );
}
