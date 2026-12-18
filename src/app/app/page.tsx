import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowRightIcon,
  CalendarIcon,
  FolderIcon,
  MegaphoneIcon,
  SettingsIcon,
  SparklesIcon,
} from "@/components/icons";
import { isAiConfigured } from "@/lib/ai";
import { getCurrentUser } from "@/lib/auth";
import {
  countByKind,
  getProfile,
  getUsage,
  listContent,
} from "@/lib/db";
import { isDemoEmail } from "@/lib/demo";
import {
  campaignTypeLabel,
  goalLabel,
} from "@/lib/options";
import { monthKey, monthlyLimit, planName } from "@/lib/plans";

export const metadata = { title: "Overview" };

export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const profile = getProfile(user.id);
  const items = listContent(user.id);
  const counts = countByKind(items);
  const used = getUsage(user.id, monthKey());
  const limit = monthlyLimit(user.plan);
  const pct = Math.min(100, Math.round((used / limit) * 100));
  const recent = items.slice(0, 4);
  const aiOn = isAiConfigured();
  const isDemo = isDemoEmail(user.email);

  return (
    <div className="space-y-8">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Overview</p>
          <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            {profile.salonName
              ? `Welcome back, ${profile.salonName}`
              : "Welcome to NailMuse"}
          </h1>
          <p className="mt-2 text-sm text-muted">
            {profile.salonName
              ? "Here’s what’s ready to post this week."
              : "Add your salon details so every caption sounds like you."}
          </p>
        </div>
        <span className="pill-plum self-start sm:self-auto">
          {planName(user.plan)} plan · {used}/{limit} generations used
        </span>
      </header>

      {(() => {
        const steps = [
          {
            done: Boolean(
              profile.salonName && profile.services && profile.bookingLink,
            ),
            label: "Complete your salon profile (services, prices, booking link)",
            href: "/app/settings",
          },
          {
            done: counts.posts + counts.campaigns > 0,
            label: "Generate your first week of posts",
            href: "/app/create",
          },
          {
            done: counts.used > 0,
            label: "Copy a post and mark it as used",
            href: "/app/library",
          },
        ];
        const remaining = steps.filter((step) => !step.done);
        if (!remaining.length) return null;
        return (
          <section
            aria-label="Getting started checklist"
            className="rounded-2xl border border-rose/30 bg-blush/50 p-5"
          >
            <p className="font-semibold text-plum">Getting started</p>
            <ul className="mt-3 space-y-2">
              {steps.map((step) => (
                <li key={step.label} className="flex items-center gap-3 text-sm">
                  <span
                    aria-hidden="true"
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
                      step.done
                        ? "bg-plum text-white"
                        : "border border-rose/50 bg-white text-transparent"
                    }`}
                  >
                    ✓
                  </span>
                  {step.done ? (
                    <span className="text-muted line-through">{step.label}</span>
                  ) : (
                    <Link
                      href={step.href}
                      className="font-medium text-plum underline-offset-2 hover:underline"
                    >
                      {step.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </section>
        );
      })()}

      {!profile.salonName && (
        <div className="flex flex-col gap-3 rounded-2xl border border-rose/30 bg-blush/50 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-semibold text-plum">
              Finish your salon profile
            </p>
            <p className="mt-1 text-sm text-muted">
              NailMuse writes much better content when it knows your services,
              city, and booking link.
            </p>
          </div>
          <Link href="/app/settings" className="btn-primary btn-sm shrink-0">
            Complete profile
            <ArrowRightIcon className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}

      {!aiOn && (
        <p className="rounded-2xl border border-line bg-white px-4 py-3 text-xs text-muted">
          <span className="font-semibold text-ink">Template writing:</span>{" "}
          your drafts are written from built-in nail salon templates tuned to
          your profile. Edit any line before posting.
        </p>
      )}

      {/* Stats */}
      <section className="grid gap-4 sm:grid-cols-3">
        <div className="card">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted">
            Saved content
          </p>
          <p className="mt-2 font-display text-4xl font-semibold">
            {counts.posts + counts.campaigns}
          </p>
          <p className="mt-1 text-xs text-muted">
            {counts.posts} posts · {counts.campaigns} campaigns
          </p>
        </div>
        <div className="card">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted">
            Marked as used
          </p>
          <p className="mt-2 font-display text-4xl font-semibold">
            {counts.used}
          </p>
          <p className="mt-1 text-xs text-muted">Posted or sent to clients</p>
        </div>
        <div className="card">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted">
            This month’s generations
          </p>
          <p className="mt-2 font-display text-4xl font-semibold">
            {used}
            <span className="text-lg font-normal text-muted"> / {limit}</span>
          </p>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-sand">
            <div
              className="h-full rounded-full bg-rose transition-all"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
      </section>

      {/* Quick actions */}
      <section className="grid gap-4 md:grid-cols-3">
        <Link
          href="/app/create"
          className="group relative overflow-hidden rounded-2xl bg-plum p-6 text-white transition hover:bg-ink"
        >
          <CalendarIcon className="h-6 w-6 text-blush" />
          <h2 className="mt-4 font-display text-2xl font-semibold">
            Plan your week of posts
          </h2>
          <p className="mt-2 text-sm text-blush/90">
            Choose a goal and platforms. Get captions, hooks, hashtags and
            visual ideas ready to copy.
          </p>
          <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold">
            Open content calendar
            <ArrowRightIcon className="h-4 w-4 transition group-hover:translate-x-0.5" />
          </span>
        </Link>

        <Link
          href="/app/campaigns"
          className="group rounded-2xl border border-line bg-white p-6 transition hover:border-rose"
        >
          <MegaphoneIcon className="h-6 w-6 text-rose-dark" />
          <h2 className="mt-4 font-display text-2xl font-semibold">
            Fill a slow day or win back clients
          </h2>
          <p className="mt-2 text-sm text-muted">
            One-off SMS, email or Instagram DM campaigns written in your salon’s
            voice.
          </p>
          <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-rose-dark">
            Open campaigns
            <ArrowRightIcon className="h-4 w-4 transition group-hover:translate-x-0.5" />
          </span>
        </Link>

        <Link
          href="/app/settings"
          className="group rounded-2xl border border-line bg-white p-6 transition hover:border-rose"
        >
          <SettingsIcon className="h-6 w-6 text-rose-dark" />
          <h2 className="mt-4 font-display text-2xl font-semibold">
            Tune your salon profile
          </h2>
          <p className="mt-2 text-sm text-muted">
            Services, prices, tone, city, booking link and the offer you want to
            promote.
          </p>
          <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-rose-dark">
            Open settings
            <ArrowRightIcon className="h-4 w-4 transition group-hover:translate-x-0.5" />
          </span>
        </Link>
      </section>

      {/* Recent */}
      <section>
        <div className="flex items-center justify-between">
          <h2 className="font-display text-2xl font-semibold">Recent content</h2>
          <Link
            href="/app/library"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-rose-dark hover:underline"
          >
            View library
            <ArrowRightIcon className="h-4 w-4" />
          </Link>
        </div>

        {recent.length === 0 ? (
          <div className="mt-4 card flex flex-col items-center py-12 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-blush text-rose-dark">
              <SparklesIcon className="h-5 w-5" />
            </span>
            <h3 className="mt-4 font-display text-xl font-semibold">
              Nothing here yet
            </h3>
            <p className="mt-1 max-w-sm text-sm text-muted">
              Generate your first content calendar and your posts will appear
              here, ready to copy and post.
            </p>
            <Link href="/app/create" className="btn-primary mt-5">
              Create my first calendar
            </Link>
          </div>
        ) : (
          <ul className="mt-4 space-y-3">
            {recent.map((item) => (
              <li key={item.id} className="card">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="pill-rose">
                    {item.kind === "post" ? "Post" : "Campaign"}
                  </span>
                  {item.kind === "post" ? (
                    <>
                      <span className="pill-plum">{item.dayLabel}</span>
                      <span className="pill-plum">{item.platform}</span>
                    </>
                  ) : (
                    <>
                      <span className="pill-plum">{item.channel}</span>
                      <span className="pill-plum">
                        {campaignTypeLabel(item.goal)}
                      </span>
                    </>
                  )}
                  {item.status === "used" && (
                    <span className="pill-rose">Used</span>
                  )}
                </div>
                <p className="mt-2.5 font-semibold leading-snug">
                  {item.hook}
                </p>
                <p className="mt-1 line-clamp-2 text-sm text-muted">
                  {item.body}
                </p>
                <p className="mt-2 text-xs text-muted">
                  {item.kind === "post"
                    ? `Goal: ${goalLabel(item.goal)}`
                    : `Goal: ${campaignTypeLabel(item.goal)}`}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>

      {isDemo && (
        <p className="flex items-center gap-2 text-xs text-muted">
          <FolderIcon className="h-4 w-4" />
          You’re exploring the demo workspace. Changes here don’t affect any real
          salon.
        </p>
      )}
    </div>
  );
}
