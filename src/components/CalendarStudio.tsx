"use client";

import Link from "next/link";
import { useEffect, useRef, useState, Suspense, lazy } from "react";
import type { FormEvent } from "react";
import CopyButton from "./CopyButton";
import FeedbackPrompt from "./FeedbackPrompt";
import { UndoDeleteToast, useUndoDelete } from "./useUndoDelete";
// Lazy: dialog only loads when the user actually opens the editor.
const EditContentDialog = lazy(() => import("./EditContentDialog"));
import { ArrowRightIcon, SparklesIcon } from "./icons";
import { captionWithTags, contentToText } from "@/lib/format";
import {
  GOALS,
  PLATFORMS,
  TONES,
  type FeedbackValue,
  type GoalValue,
  type Platform,
  type ToneValue,
} from "@/lib/options";
import type { ContentItem } from "@/lib/types";

interface CalendarResponse {
  posts?: ContentItem[];
  source?: string;
  notice?: string | null;
  usage?: { used: number; limit: number };
  error?: string;
  message?: string;
}

const LOADING_STEPS = [
  "Reading your salon profile…",
  "Writing hooks and captions…",
  "Choosing hashtags and posting times…",
];

const DAY_OPTIONS = [1, 3, 5, 7, 10, 14];

function PostCard({
  post,
  onEdit,
  onToggle,
  onDelete,
  onFeedback,
}: {
  post: ContentItem;
  onEdit: (post: ContentItem) => void;
  onToggle: (post: ContentItem) => void;
  onDelete: (post: ContentItem) => void;
  onFeedback: (id: number, feedback: FeedbackValue) => void;
}) {
  const [busy, setBusy] = useState(false);

  async function toggle() {
    setBusy(true);
    await onToggle(post);
    setBusy(false);
  }

  return (
    <article className="card flex flex-col">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="pill-rose">{post.dayLabel}</span>
        <span className="pill-plum">{post.platform}</span>
        <span className="pill-plum">{post.format}</span>
        {post.status === "used" && (
          <span className="ml-auto text-[11px] font-semibold uppercase tracking-wider text-rose-dark">
            Used
          </span>
        )}
      </div>

      <h3 className="mt-3 text-xl font-semibold leading-snug">
        {post.hook}
      </h3>
      <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-muted">
        {post.body}
      </p>
      {post.hashtags.length > 0 && (
        <p className="mt-3 break-words text-xs font-medium text-rose-dark">
          {post.hashtags.join(" ")}
        </p>
      )}

      <dl className="mt-4 space-y-2.5 rounded-xl bg-cream p-3.5 text-xs">
        {post.visualIdea && (
          <div>
            <dt className="font-semibold uppercase tracking-wider text-muted">
              Visual idea
            </dt>
            <dd className="mt-0.5 leading-relaxed text-ink">
              {post.visualIdea}
            </dd>
          </div>
        )}
        <div className="flex flex-wrap gap-x-6 gap-y-2">
          {post.cta && (
            <div>
              <dt className="font-semibold uppercase tracking-wider text-muted">
                CTA
              </dt>
              <dd className="mt-0.5 text-ink">{post.cta}</dd>
            </div>
          )}
          {post.bestTime && (
            <div>
              <dt className="font-semibold uppercase tracking-wider text-muted">
                Best time
              </dt>
              <dd className="mt-0.5 text-ink">{post.bestTime}</dd>
            </div>
          )}
        </div>
      </dl>

      <FeedbackPrompt item={post} onFeedback={onFeedback} />

      <div className="mt-auto flex flex-wrap items-center gap-1 pt-4">
        <CopyButton
          text={captionWithTags(post.body, post.hashtags)}
          label="Copy caption"
          className="btn-secondary btn-sm"
        />
        <button
          type="button"
          onClick={() => onEdit(post)}
          className="btn-ghost btn-sm"
        >
          Edit
        </button>
        <button
          type="button"
          onClick={toggle}
          disabled={busy}
          className="btn-ghost btn-sm"
        >
          {post.status === "used" ? "Mark as new" : "Mark as used"}
        </button>
        <button
          type="button"
          onClick={() => onDelete(post)}
          className="btn-ghost btn-sm ml-auto text-rose-dark hover:bg-blush hover:text-rose-dark"
        >
          Delete
        </button>
      </div>
    </article>
  );
}

export default function CalendarStudio({
  salonName,
  defaultTone,
  defaultStartDate,
  initialUsage,
  planLabel,
}: {
  salonName: string;
  defaultTone: ToneValue;
  defaultStartDate: string;
  initialUsage: { used: number; limit: number };
  planLabel: string;
}) {
  const [goal, setGoal] = useState<GoalValue>("more_bookings");
  const [platforms, setPlatforms] = useState<Platform[]>([
    "Instagram",
    "TikTok",
  ]);
  const [days, setDays] = useState(7);
  const [tone, setTone] = useState<ToneValue>(defaultTone);
  const [startDate, setStartDate] = useState(defaultStartDate);
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [error, setError] = useState("");
  const [limitReached, setLimitReached] = useState(false);
  const [notice, setNotice] = useState("");
  const [posts, setPosts] = useState<ContentItem[]>([]);
  const [editing, setEditing] = useState<ContentItem | null>(null);
  const [source, setSource] = useState<string>("");
  const [usage, setUsage] = useState(initialUsage);
  const { pendingItem, requestDelete, undo } = useUndoDelete(posts, setPosts);
  const stepTimer = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    return () => {
      if (stepTimer.current) clearInterval(stepTimer.current);
    };
  }, []);

  function togglePlatform(platform: Platform) {
    setPlatforms((current) =>
      current.includes(platform)
        ? current.filter((p) => p !== platform)
        : [...current, platform],
    );
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");
    if (platforms.length === 0) {
      setError("Pick at least one platform.");
      return;
    }
    setLoading(true);
    setLoadingStep(0);
    stepTimer.current = setInterval(() => {
      setLoadingStep((step) => (step + 1) % LOADING_STEPS.length);
    }, 1500);

    try {
      const res = await fetch("/api/generate/calendar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          goal,
          platforms,
          days,
          notes,
          tone,
          startDate: startDate || undefined,
        }),
      });
      const data = (await res
        .json()
        .catch(() => null)) as CalendarResponse | null;
      if (!res.ok) {
        if (data?.error === "limit_reached") {
          setLimitReached(true);
          if (data.usage) setUsage(data.usage);
        }
        setError(data?.message || "Something went wrong. Please try again.");
        return;
      }
      setPosts(data?.posts ?? []);
      requestAnimationFrame(() => {
        document
          .getElementById("calendar-results")
          ?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
      setSource(data?.source ?? "");
      setNotice(data?.notice ?? "");
      if (data?.usage) setUsage(data.usage);
      setLimitReached(false);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      if (stepTimer.current) {
        clearInterval(stepTimer.current);
        stepTimer.current = null;
      }
      setLoading(false);
    }
  }

  async function handleToggle(post: ContentItem) {
    const nextStatus = post.status === "used" ? "new" : "used";
    try {
      const res = await fetch(`/api/content/${post.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (res.ok) {
        setPosts((current) =>
          current.map((p) =>
            p.id === post.id ? { ...p, status: nextStatus } : p,
          ),
        );
      }
    } catch {
      // Keep the previous state if the request failed.
    }
  }

  async function handleSaved(updated: ContentItem) {
    setPosts((current) =>
      current.map((p) => (p.id === updated.id ? updated : p)),
    );
  }

  function handleFeedback(id: number, feedback: FeedbackValue) {
    setPosts((current) =>
      current.map((p) => (p.id === id ? { ...p, feedback } : p)),
    );
  }

  const allText = posts.map((post) => contentToText(post)).join("\n\n———\n\n");
  const remaining = Math.max(0, usage.limit - usage.used);

  return (
    <div className="space-y-8">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Content calendar</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
            Plan your next week of posts
          </h1>
          <p className="mt-2 max-w-xl text-sm text-muted">
            Pick a goal and the platforms you post on. NailMuse writes hooks,
            captions, hashtags, visual ideas and posting times you can copy
            straight into your apps.
          </p>
        </div>
        <span className="pill-plum self-start whitespace-nowrap sm:self-auto">
          {usage.used}/{usage.limit} used this month · {planLabel}
        </span>
      </header>

      {!salonName && (
        <div className="flex flex-col gap-3 rounded-2xl border border-rose/30 bg-blush/50 p-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-plum">
            Add your salon name, services and booking link in Settings for much
            sharper captions.
          </p>
          <Link href="/app/settings" className="btn-secondary btn-sm shrink-0">
            Open settings
            <ArrowRightIcon className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}

      <form onSubmit={handleSubmit} className="card space-y-6 p-6 sm:p-7">
        <fieldset>
          <legend className="label">What’s the goal?</legend>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {GOALS.map((g) => (
              <button
                key={g.value}
                type="button"
                onClick={() => setGoal(g.value)}
                aria-pressed={goal === g.value}
                className={`rounded-xl border px-4 py-3 text-left text-sm font-medium transition ${
                  goal === g.value
                    ? "border-plum bg-plum text-white shadow-sm"
                    : "border-line bg-white text-ink hover:border-rose"
                }`}
              >
                {g.label}
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend className="label">Where will you post?</legend>
          <div className="flex flex-wrap gap-2">
            {PLATFORMS.map((platform) => (
              <button
                key={platform}
                type="button"
                onClick={() => togglePlatform(platform)}
                aria-pressed={platforms.includes(platform)}
                className={`chip ${
                  platforms.includes(platform) ? "chip-active" : ""
                }`}
              >
                {platform}
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend className="label">Voice for this batch</legend>
          <div className="flex flex-wrap gap-2">
            {TONES.map((t) => (
              <button
                key={t.value}
                type="button"
                onClick={() => setTone(t.value)}
                aria-pressed={tone === t.value}
                className={`chip ${tone === t.value ? "chip-active" : ""}`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </fieldset>

        <div className="grid gap-5 sm:grid-cols-[150px_170px_1fr]">
          <div>
            <label htmlFor="days" className="label">
              How many posts?
            </label>
            <select
              id="days"
              className="input"
              value={days}
              onChange={(e) => setDays(Number(e.target.value))}
            >
              {DAY_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option === 1 ? "1 post" : `${option} posts`}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="startDate" className="label">
              First post date
            </label>
            <input
              id="startDate"
              type="date"
              className="input"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="notes" className="label">
              Anything to promote or mention? (optional)
            </label>
            <textarea
              id="notes"
              className="input min-h-[44px] resize-y"
              rows={2}
              maxLength={400}
              placeholder="e.g. We just launched Gel-X. Promote our weekday specials. Keep it classy."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-xl border border-rose/40 bg-blush/60 px-4 py-3 text-sm text-rose-dark"
          >
            {error}
            {limitReached && (
              <Link
                href="/app/settings"
                className="ml-2 font-semibold underline"
              >
                See plans
              </Link>
            )}
          </div>
        )}

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          {remaining === 0 ? (
            <Link href="/app/settings" className="btn-primary px-6 py-3 text-base">
              <SparklesIcon className="h-4 w-4" />
              Upgrade to keep creating
            </Link>
          ) : (
            <button
              type="submit"
              disabled={loading}
              className="btn-primary px-6 py-3 text-base"
            >
              <SparklesIcon className="h-4 w-4" />
              {loading ? "Writing your posts…" : "Write my posts"}
            </button>
          )}
          <p className="text-xs text-muted">
            {remaining > 0
              ? `${remaining} left this month · voice: ${TONES.find((t) => t.value === tone)?.label ?? tone}`
              : `You’ve used all ${usage.limit} on the ${planLabel} plan this month. They reset on the 1st.`}
          </p>
        </div>
      </form>

      {loading && (
        <section className="space-y-4">
          <p aria-live="polite" className="flex items-center gap-2 text-sm font-medium text-rose-dark">
            <span className="h-2 w-2 animate-ping rounded-full bg-rose" />
            {LOADING_STEPS[loadingStep]}
          </p>
          <div className="grid gap-4 lg:grid-cols-2">
            {[0, 1].map((i) => (
              <div key={i} className="card animate-pulse space-y-3">
                <div className="h-5 w-40 rounded-full bg-sand" />
                <div className="h-6 w-3/4 rounded-lg bg-sand" />
                <div className="h-4 w-full rounded bg-sand" />
                <div className="h-4 w-5/6 rounded bg-sand" />
                <div className="h-16 w-full rounded-xl bg-sand" />
              </div>
            ))}
          </div>
        </section>
      )}

      {!loading && notice && (
        <p className="rounded-2xl border border-line bg-sand/70 px-4 py-3 text-xs text-muted">
          {notice}
        </p>
      )}

      {!loading && posts.length > 0 && (
        <section id="calendar-results" className="scroll-mt-24 space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-2xl font-semibold">
                {posts.length} {posts.length === 1 ? "post" : "posts"} ready to post
              </h2>
              <p className="text-xs text-muted">
                Saved to your library ·{" "}
                {source === "ai" ? "written by AI" : "built-in templates"}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="pill-rose">Newest first</span>
              <CopyButton
                text={allText}
                label="Copy all posts"
                className="btn-secondary btn-sm"
              />
            </div>
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            {posts.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                onEdit={(p) => setEditing(p)}
                onToggle={handleToggle}
                onDelete={requestDelete}
                onFeedback={handleFeedback}
              />
            ))}
          </div>

          {editing && (
            <Suspense fallback={null}>
            <EditContentDialog
              item={editing}
              onSaved={handleSaved}
              onClose={() => setEditing(null)}
            />
            </Suspense>
          )}
        </section>
      )}
      {pendingItem && (
        <UndoDeleteToast message="Post removed" onUndo={undo} />
      )}
    </div>
  );
}
