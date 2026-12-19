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
import { countContentByKind, getProfile, getUsage, listClients, listContent } from "@/lib/db";
import { todayIso } from "@/lib/dates";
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

  // One next best action, from real data only — never invented metrics.
  const horizon = new Date(`${todayIso()}T12:00:00`);
  horizon.setDate(horizon.getDate() + 3);
  const horizonIso = horizon.toISOString().slice(0, 10);
  const dueClients = listClients(user.id).filter((c) => {
    const due = new Date(`${c.lastVisit}T12:00:00`);
    due.setDate(due.getDate() + c.cycleDays);
    return due.toISOString().slice(0, 10) <= horizonIso;
  }).length;
  const nextAction =
    dueClients > 0
      ? {
          title: `${dueClients} client${dueClients === 1 ? " is" : "s are"} due for a fill`,
          body: "Send the reminder before they book somewhere else.",
          href: "/app/rebook",
          cta: "See who is due",
        }
      : readyPosts.length > 0
        ? {
            title: "Post today's ready caption",
            body: `${readyPosts.length} post${readyPosts.length === 1 ? "" : "s"} waiting below — copy one and post it.`,
            href: "/app/library",
            cta: "Open library",
          }
        : {
            title: "Write this week's posts",
            body: "One minute now, a week of captions ready to copy.",
            href: "/app/create",
            cta: "Write my posts",
          };
  const doneCount = steps.filter((s) => s.done).length;

  return (
    <div className="space-y-8">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="page-title">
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

      <section
        aria-label="Next best action"
        className="flex flex-col gap-3 rounded-2xl bg-plum p-5 text-white sm:flex-row sm:items-center sm:justify-between"
      >
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-blush">
            Next best action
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

      <section aria-label="Money moves">
        <h2 className="text-lg font-semibold tracking-tight">Money moves</h2>
        <p className="mt-1 text-sm text-muted">
          The four things that actually bring clients in. Pick the one you
          need today.
        </p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Link
            href="/app/campaigns"
            className="group rounded-2xl bg-plum p-5 text-white transition hover:bg-ink"
          >
            <MegaphoneIcon className="h-5 w-5 text-blush" />
            <h3 className="mt-3 text-lg font-semibold">Fill empty chairs today</h3>
            <p className="mt-1 text-sm text-blush/90">
              Open slots become a post, a text, and a story in one tap.
            </p>
            <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold">
              Fill my chair
              <ArrowRightIcon className="h-4 w-4 transition group-hover:translate-x-0.5" />
            </span>
          </Link>
          <Link
            href="/app/rebook"
            className="group rounded-2xl border border-gold/50 bg-white p-5 transition hover:border-gold"
          >
            <StarIcon className="h-5 w-5 text-rose-dark" />
            <h3 className="mt-3 text-lg font-semibold">Bring clients back</h3>
            <p className="mt-1 text-sm text-muted">
              Who is due for a fill this week, with the reminder text written.
            </p>
            <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-rose-dark">
              See who is due
              <ArrowRightIcon className="h-4 w-4 transition group-hover:translate-x-0.5" />
            </span>
          </Link>
          <Link
            href="/app/create"
            className="group rounded-2xl border border-line bg-white p-5 transition hover:border-gold"
          >
            <CalendarIcon className="h-5 w-5 text-rose-dark" />
            <h3 className="mt-3 text-lg font-semibold">Photo → caption</h3>
            <p className="mt-1 text-sm text-muted">
              Finished a set? Turn the photo into a caption before the client
              leaves.
            </p>
            <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-rose-dark">
              Write from a photo
              <ArrowRightIcon className="h-4 w-4 transition group-hover:translate-x-0.5" />
            </span>
          </Link>
          <Link
            href="/app/reviews"
            className="group rounded-2xl border border-line bg-white p-5 transition hover:border-gold"
          >
            <StarIcon className="h-5 w-5 text-rose-dark" />
            <h3 className="mt-3 text-lg font-semibold">Get more Google reviews</h3>
            <p className="mt-1 text-sm text-muted">
              Counter card, thank-you text, and calm replies to every review.
            </p>
            <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-rose-dark">
              Open Review Booster
              <ArrowRightIcon className="h-4 w-4 transition group-hover:translate-x-0.5" />
            </span>
          </Link>
          <Link
            href="/app/create"
            className="group rounded-2xl border border-line bg-white p-5 transition hover:border-gold"
          >
            <CalendarIcon className="h-5 w-5 text-rose-dark" />
            <h3 className="mt-3 text-lg font-semibold">{s.planNextWeek}</h3>
            <p className="mt-1 text-sm text-muted">
              A week of posts, or a one-tap seasonal week before chairs fill.
            </p>
            <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-rose-dark">
              Write my posts
              <ArrowRightIcon className="h-4 w-4 transition group-hover:translate-x-0.5" />
            </span>
          </Link>
        </div>
      </section>

      <p className="text-xs text-muted">
        {counts.posts + counts.campaigns + counts.replies} saved · {counts.used} marked used
        {!aiOn &&
          " · Drafts come from built-in nail salon templates tuned to your profile — edit any line before posting."}
      </p>
    </div>
  );
}
