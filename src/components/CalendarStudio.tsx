"use client";

import Link from "next/link";
import { useEffect, useRef, useState, Suspense, lazy } from "react";
import CopyButton from "./CopyButton";
import WeekQueueActions from "./WeekQueueActions";
import FeedbackPrompt from "./FeedbackPrompt";
import { UndoDeleteToast, useUndoDelete } from "./useUndoDelete";
// Lazy: dialog only loads when the user actually opens the editor.
const EditContentDialog = lazy(() => import("./EditContentDialog"));
const PublishDialog = lazy(() => import("./PublishDialog"));
import { ArrowRightIcon, LoaderIcon, SparklesIcon } from "./icons";
import { useLocale } from "./LocaleProvider";
import { contentToText } from "@/lib/format";
import { apiErrorText, noticeText, goalText, toneText } from "@/lib/messages/common";
import {
  getCalendarDictionary,
  type CalendarDictionary,
} from "@/lib/messages/calendar";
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

const DAY_OPTIONS = [1, 3, 5, 7, 10, 14];

function PostCard({
  post,
  t,
  onEdit,
  onToggle,
  onDelete,
  onFeedback,
  onPublish,
}: {
  post: ContentItem;
  t: CalendarDictionary;
  onEdit: (post: ContentItem) => void;
  onToggle: (post: ContentItem) => void;
  onDelete: (post: ContentItem) => void;
  onFeedback: (id: number, feedback: FeedbackValue) => void;
  onPublish: (post: ContentItem) => void;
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
            {t.card.used}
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
              {t.card.visualIdea}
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
                {t.card.cta}
              </dt>
              <dd className="mt-0.5 text-ink">{post.cta}</dd>
            </div>
          )}
          {post.bestTime && (
            <div>
              <dt className="font-semibold uppercase tracking-wider text-muted">
                {t.card.bestTime}
              </dt>
              <dd className="mt-0.5 text-ink">{post.bestTime}</dd>
            </div>
          )}
        </div>
      </dl>

      <FeedbackPrompt item={post} onFeedback={onFeedback} />

      <div className="mt-auto flex flex-wrap items-center gap-1 pt-4">
        <CopyButton
          text={contentToText(post)}
          label={t.card.copyCaption}
          className="btn-secondary btn-sm"
        />
        {post.platform !== "TikTok" && (
          <button type="button" onClick={() => onPublish(post)} className="btn-primary btn-sm">
            {t.card.publish}
          </button>
        )}
        <button
          type="button"
          onClick={() => onEdit(post)}
          className="btn-ghost btn-sm"
        >
          {t.card.edit}
        </button>
        <button
          type="button"
          onClick={toggle}
          disabled={busy}
          className="btn-ghost btn-sm"
        >
          {post.status === "used" ? t.card.markNew : t.card.markUsed}
        </button>
        <button
          type="button"
          onClick={() => onDelete(post)}
          className="btn-ghost btn-sm ml-auto text-rose-dark hover:bg-blush hover:text-rose-dark"
        >
          {t.card.delete}
        </button>
      </div>
    </article>
  );
}

export default function CalendarStudio({
  profileIncomplete,
  defaultTone,
  defaultStartDate,
  initialUsage,
  planLabel,
  initialGoal,
  initialNotes = "",
}: {
  profileIncomplete: boolean;
  defaultTone: ToneValue;
  defaultStartDate: string;
  initialUsage: { used: number; limit: number };
  planLabel: string;
  initialGoal?: GoalValue;
  initialNotes?: string;
}) {
  const { locale } = useLocale();
  const t = getCalendarDictionary(locale);
  const [goal, setGoal] = useState<GoalValue>(initialGoal ?? "more_bookings");
  const [platforms, setPlatforms] = useState<Platform[]>([
    "Instagram",
    "Facebook",
    "Google Business Profile",
  ]);
  const [days, setDays] = useState(7);
  const [tone, setTone] = useState<ToneValue>(defaultTone);
  const [startDate, setStartDate] = useState(defaultStartDate);
  const [notes, setNotes] = useState(initialNotes);
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [error, setError] = useState("");
  const [limitReached, setLimitReached] = useState(false);
  const [notice, setNotice] = useState("");
  const [posts, setPosts] = useState<ContentItem[]>([]);
  const [editing, setEditing] = useState<ContentItem | null>(null);
  const [publishing, setPublishing] = useState<ContentItem | null>(null);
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

  async function generate() {
    setError("");
    setNotice("");
    if (platforms.length === 0) {
      setError(t.errors.pickPlatform);
      return;
    }
    setLoading(true);
    setLoadingStep(0);
    stepTimer.current = setInterval(() => {
      setLoadingStep((step) => (step + 1) % t.loading.steps.length);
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
        setError(apiErrorText(locale, data, t.errors.generic));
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
      setError(t.errors.network);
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
          <p className="eyebrow">{t.header.eyebrow}</p>
          <h1 className="page-title mt-2">
            {t.header.title}
          </h1>
          <p className="mt-2 max-w-xl text-sm text-muted">
            {t.header.body}
          </p>
        </div>
        <span className="pill-plum self-start whitespace-nowrap sm:self-auto">
          {t.header.usageLine(usage.used, usage.limit, planLabel)}
        </span>
      </header>

      {profileIncomplete && (
        <div className="flex flex-col gap-3 rounded-2xl border border-rose/30 bg-blush/50 p-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-ink">
            {t.salonPrompt.body}
          </p>
          <Link href="/app/settings#profile" className="btn-secondary btn-sm shrink-0">
            {t.salonPrompt.cta}
            <ArrowRightIcon className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}

      <section className="card flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-7">
        <div>
          <h2 className="font-display text-2xl font-semibold tracking-tight">
            {locale === "vi" ? "Tuần tới của bạn đã sẵn sàng" : "Your next week is ready to create"}
          </h2>
          <p className="mt-1 text-sm text-muted">
            {locale === "vi"
              ? "7 bài, đúng giọng và dịch vụ của tiệm. Không cần cấu hình gì thêm."
              : "7 posts in your salon's voice, around your services. No setup needed."}
          </p>
        </div>
        <div className="grid grid-cols-3 gap-2 sm:w-72" aria-hidden="true">
          {(locale === "vi"
            ? ["Ghế trống chiều nay", "Mẫu Gel-X mới", "Khách quen quay lại"]
            : ["Open chairs today", "Fresh Gel-X set", "Regulars, come back"]
          ).map((label, i) => (
            <div key={label} className="overflow-hidden rounded-2xl border border-line bg-plum text-white">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={i === 1 ? "/images/manicure.webp" : "/images/salon-hero.webp"} alt="" className="h-14 w-full object-cover opacity-80" />
              <p className="p-2 text-[11px] font-semibold leading-tight">{label}</p>
            </div>
          ))}
        </div>
        {remaining === 0 ? (
          <Link href="/app/settings#plan" className="btn-primary shrink-0 px-6 py-3 text-base">
            <SparklesIcon className="h-4 w-4" />
            {t.actions.upgrade}
          </Link>
        ) : (
          <button type="button" onClick={() => void generate()} disabled={loading}
            className="btn-primary shrink-0 px-6 py-3 text-base">
            {loading ? <LoaderIcon className="h-4 w-4 animate-spin" /> : <SparklesIcon className="h-4 w-4" />}
            {loading ? t.actions.writing : locale === "vi" ? "Tạo tuần của tôi" : "Create my week"}
          </button>
        )}
      </section>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void generate();
        }}
        className="card space-y-6 p-6 sm:p-7"
      >
        <details>
          <summary className="cursor-pointer text-sm font-semibold text-ink">
            {locale === "vi" ? "Tùy chỉnh (không bắt buộc)" : "Customize (optional)"}
          </summary>
          <div className="mt-5 space-y-6">
        <fieldset>
          <legend className="label">{t.form.goalLegend}</legend>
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
                {goalText(locale, g.value)}
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend className="label">{t.form.platformsLegend}</legend>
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
          <legend className="label">{t.form.toneLegend}</legend>
          <div className="flex flex-wrap gap-2">
            {TONES.map((toneOption) => (
              <button
                key={toneOption.value}
                type="button"
                onClick={() => setTone(toneOption.value)}
                aria-pressed={tone === toneOption.value}
                className={`chip ${tone === toneOption.value ? "chip-active" : ""}`}
              >
                {toneText(locale, toneOption.value)}
              </button>
            ))}
          </div>
        </fieldset>

        <div className="grid gap-5 sm:grid-cols-[150px_170px_1fr]">
          <div>
            <label htmlFor="days" className="label">
              {t.form.daysLabel}
            </label>
            <select
              id="days"
              className="input"
              value={days}
              onChange={(e) => setDays(Number(e.target.value))}
            >
              {DAY_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {t.form.postCount(option)}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="startDate" className="label">
              {t.form.startDateLabel}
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
              {t.form.notesLabel}
            </label>
            <textarea
              id="notes"
              className="input min-h-[44px] resize-y"
              rows={2}
              maxLength={400}
              placeholder={t.form.notesPlaceholder}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>
        </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            {remaining === 0 ? (
              <Link href="/app/settings#plan" className="btn-primary px-6 py-3 text-base">
                <SparklesIcon className="h-4 w-4" />
                {t.actions.upgrade}
              </Link>
            ) : (
              <button
                type="submit"
                disabled={loading}
                className="btn-primary px-6 py-3 text-base"
              >
                {loading ? <LoaderIcon className="h-4 w-4 animate-spin" /> : <SparklesIcon className="h-4 w-4" />}
                {loading ? t.actions.writing : t.actions.write}
              </button>
            )}
            <p className="text-xs text-muted">
              {remaining > 0
                ? t.usage.remaining(remaining, toneText(locale, tone))
                : t.usage.exhausted(usage.limit, planLabel)}
            </p>
          </div>
          </div>
        </details>

        {error && (
          <div
            role="alert"
            className="rounded-xl border border-rose/40 bg-blush/60 px-4 py-3 text-sm text-rose-dark"
          >
            {error}
            {limitReached && (
              <Link
                href="/app/settings#plan"
                className="ml-2 font-semibold underline"
              >
                {t.errors.seePlans}
              </Link>
            )}
          </div>
        )}

      </form>

      {loading && (
        <section className="space-y-4">
          <p aria-live="polite" className="flex items-center gap-2 text-sm font-medium text-rose-dark">
            <span className="h-2 w-2 animate-ping rounded-full bg-rose" />
            {t.loading.steps[loadingStep]}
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
          {noticeText(locale, notice)}
        </p>
      )}

      {!loading && posts.length > 0 && (
        <section id="calendar-results" className="scroll-mt-24 space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-2xl font-semibold">
                {t.results.title(posts.length)}
              </h2>
              <p className="text-xs text-muted">
                {source === "ai"
                  ? t.results.savedByAi
                  : t.results.savedByTemplates}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="pill-rose">{t.results.newestFirst}</span>
              <CopyButton
                text={allText}
                label={t.results.copyAll}
                className="btn-secondary btn-sm"
              />
              <WeekQueueActions />
            </div>
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            {posts.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                t={t}
                onEdit={(p) => setEditing(p)}
                onToggle={handleToggle}
                onDelete={requestDelete}
                onFeedback={handleFeedback}
                onPublish={setPublishing}
              />
            ))}
          </div>

          {publishing && (
            <Suspense fallback={null}>
              <PublishDialog item={publishing} onClose={() => setPublishing(null)} />
            </Suspense>
          )}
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
        <UndoDeleteToast message={t.toast.postRemoved} onUndo={undo} />
      )}
    </div>
  );
}
