"use client";

import Link from "next/link";
import { lazy, Suspense, useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import CopyButton from "./CopyButton";
import FeedbackPrompt from "./FeedbackPrompt";
import { UndoDeleteToast, useUndoDelete } from "./useUndoDelete";
// Lazy: dialog only loads when the user actually opens the editor.
const EditContentDialog = lazy(() => import("./EditContentDialog"));
import { useLocale } from "./LocaleProvider";
import { SparklesIcon, StarIcon } from "./icons";
import { apiErrorText, noticeText, getCommonDictionary } from "@/lib/messages/common";
import { getReviewDictionary } from "@/lib/messages/reviews";
import { REVIEW_SAMPLES, type ReviewSample } from "@/lib/reviewSamples";
import type { FeedbackValue } from "@/lib/options";
import type { ContentItem } from "@/lib/types";

interface ReplyResponse {
  reply?: ContentItem;
  source?: string;
  notice?: string | null;
  usage?: { used: number; limit: number };
  error?: string;
  message?: string;
}

const REVIEW_MAX_CHARS = 1200;

function ReplyCard({
  item,
  onEdit,
  onToggle,
  onDelete,
  onFeedback,
}: {
  item: ContentItem;
  onEdit: (item: ContentItem) => void;
  onToggle: (item: ContentItem) => void;
  onDelete: (item: ContentItem) => void;
  onFeedback: (id: number, feedback: FeedbackValue) => void;
}) {
  const { locale } = useLocale();
  const t = getReviewDictionary(locale);
  const c = getCommonDictionary(locale);
  const [busy, setBusy] = useState(false);

  async function toggle() {
    setBusy(true);
    await onToggle(item);
    setBusy(false);
  }

  return (
    <article className="card flex flex-col">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="pill-rose">
          <StarIcon className="mr-1 inline h-3 w-3" />
          {item.title || t.card.fallbackTitle}
        </span>
        <span className="pill-plum">{item.platform || "Google review"}</span>
        {item.status === "used" && (
          <span className="ml-auto text-[11px] font-semibold uppercase tracking-wider text-rose-dark">
            {t.card.used}
          </span>
        )}
      </div>

      <h3 className="mt-3 text-base font-semibold leading-snug">{item.hook}</h3>
      <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-muted">
        {item.body}
      </p>

      <FeedbackPrompt item={item} onFeedback={onFeedback} />

      <div className="mt-auto flex flex-wrap items-center gap-1 pt-4">
        <CopyButton
          text={item.body}
          label={t.card.copyReply}
          className="btn-primary btn-sm"
        />
        <button
          type="button"
          onClick={() => onEdit(item)}
          className="btn-ghost btn-sm"
        >
          {c.actions.edit}
        </button>
        <button
          type="button"
          onClick={toggle}
          disabled={busy}
          className="btn-ghost btn-sm"
        >
          {item.status === "used" ? t.card.markAsNew : t.card.markAsUsed}
        </button>
        <button
          type="button"
          onClick={() => onDelete(item)}
          className="btn-ghost btn-sm ml-auto text-rose-dark hover:bg-blush hover:text-rose-dark"
        >
          {c.actions.delete}
        </button>
      </div>
    </article>
  );
}

export default function ReviewReplyStudio({
  profileIncomplete,
  initialUsage,
  planLabel,
}: {
  profileIncomplete: boolean;
  initialUsage: { used: number; limit: number };
  planLabel: string;
}) {
  const { locale } = useLocale();
  const t = getReviewDictionary(locale);
  const [rating, setRating] = useState(5);
  const [reviewerName, setReviewerName] = useState("");
  const [reviewText, setReviewText] = useState("");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [error, setError] = useState("");
  const [limitReached, setLimitReached] = useState(false);
  const [notice, setNotice] = useState("");
  const [replies, setReplies] = useState<ContentItem[]>([]);
  const [editing, setEditing] = useState<ContentItem | null>(null);
  const [source, setSource] = useState("");
  const [usage, setUsage] = useState(initialUsage);
  const { pendingItem, requestDelete, undo } = useUndoDelete(replies, setReplies);
  const stepTimer = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    return () => {
      if (stepTimer.current) clearInterval(stepTimer.current);
    };
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");
    if (reviewText.trim().length < 5) {
      setError(t.errors.reviewTooShort);
      return;
    }
    setLoading(true);
    setLoadingStep(0);
    stepTimer.current = setInterval(() => {
      setLoadingStep((step) => (step + 1) % t.loadingSteps.length);
    }, 1500);

    try {
      const res = await fetch("/api/generate/reply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rating, reviewerName, reviewText, notes }),
      });
      const data = (await res.json().catch(() => null)) as ReplyResponse | null;
      if (!res.ok) {
        if (data?.error === "limit_reached") {
          setLimitReached(true);
          if (data.usage) setUsage(data.usage);
        }
        setError(apiErrorText(locale, data, t.errors.generic));
        return;
      }
      if (data?.reply) {
        setReplies((current) => [data.reply as ContentItem, ...current]);
      }
      setSource(data?.source ?? "");
      setNotice(data?.notice ?? "");
      if (data?.usage) setUsage(data.usage);
      setLimitReached(false);
      setReviewerName("");
      setReviewText("");
      setNotes("");
      setRating(5);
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

  async function handleToggle(item: ContentItem) {
    const nextStatus = item.status === "used" ? "new" : "used";
    try {
      const res = await fetch(`/api/content/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (res.ok) {
        setReplies((current) =>
          current.map((r) => (r.id === item.id ? { ...r, status: nextStatus } : r)),
        );
      }
    } catch {
      // Keep the previous state if the request failed.
    }
  }

  function handleSaved(updated: ContentItem) {
    setReplies((current) =>
      current.map((r) => (r.id === updated.id ? updated : r)),
    );
  }

  function applySample(sample: ReviewSample) {
    setRating(sample.rating);
    setReviewerName(sample.reviewerName);
    setReviewText(sample.reviewText);
    setNotes("");
    setError("");
  }

  function handleFeedback(id: number, feedback: FeedbackValue) {
    setReplies((current) =>
      current.map((r) => (r.id === id ? { ...r, feedback } : r)),
    );
  }

  const showingSample = REVIEW_SAMPLES.some(
    (sample) => sample.reviewText === reviewText && sample.rating === rating,
  );
  const remaining = Math.max(0, usage.limit - usage.used);

  return (
    <div className="space-y-8">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">{t.eyebrow}</p>
          <h1 className="page-title mt-2">
            {t.title}
          </h1>
          <p className="mt-2 max-w-xl text-sm text-muted">{t.description}</p>
        </div>
        <span className="pill-plum self-start whitespace-nowrap sm:self-auto">
          {t.usagePill(usage.used, usage.limit, planLabel)}
        </span>
      </header>

      {profileIncomplete && (
        <div className="flex flex-col gap-3 rounded-2xl border border-rose/30 bg-blush/50 p-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-ink">{t.salonMissing.body}</p>
          <Link href="/app/settings#profile" className="btn-secondary btn-sm shrink-0">
            {t.salonMissing.cta}
          </Link>
        </div>
      )}

      <form onSubmit={handleSubmit} className="card space-y-6 p-6 sm:p-7">
        <fieldset>
          <legend className="label">{t.form.ratingLegend}</legend>
          <div className="flex flex-wrap gap-2">
            {[1, 2, 3, 4, 5].map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => setRating(value)}
                aria-pressed={rating === value}
                aria-label={t.form.starLabel(value)}
                className={`flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-sm font-medium transition ${
                  rating === value
                    ? "border-plum bg-plum text-white shadow-sm"
                    : "border-line bg-white text-ink hover:border-rose"
                }`}
              >
                <StarIcon className="h-4 w-4" />
                {value}
              </button>
            ))}
          </div>
          <p className="mt-2 text-xs text-muted">
            {rating >= 4 ? t.form.ratingHintHappy : t.form.ratingHintUnhappy}
          </p>
        </fieldset>

        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-muted">{t.form.samples.label}</span>
            {REVIEW_SAMPLES.map((sample) => (
              <button
                key={sample.id}
                type="button"
                onClick={() => applySample(sample)}
                className="chip"
              >
                {t.form.samples[sample.id]}
              </button>
            ))}
          </div>
          {showingSample && (
            <p aria-live="polite" className="mt-2 text-xs text-muted">
              {t.form.samples.note}
            </p>
          )}
        </div>

        <details open>
          <summary className="cursor-pointer text-sm font-semibold text-ink">
            {locale === "vi" ? "Dán đánh giá của khách (bắt buộc)" : "Paste the customer review (required)"}
          </summary>
          <div className="mt-4 space-y-5">
        <div>
          <label htmlFor="reviewer-name" className="label">
            {t.form.reviewerName}
          </label>
          <input
            id="reviewer-name"
            type="text"
            className="input"
            maxLength={60}
            placeholder={t.form.reviewerPlaceholder}
            value={reviewerName}
            onChange={(e) => setReviewerName(e.target.value)}
          />
        </div>

        <div>
          <div className="flex items-baseline justify-between">
            <label htmlFor="review-text" className="label">
              {t.form.reviewText}
            </label>
            <span
              className={`text-xs ${
                reviewText.length > REVIEW_MAX_CHARS
                  ? "font-semibold text-rose-dark"
                  : "text-muted"
              }`}
            >
              {t.form.charCount(reviewText.length, REVIEW_MAX_CHARS)}
            </span>
          </div>
          <textarea
            id="review-text"
            className="input min-h-[120px] resize-y leading-relaxed"
            rows={4}
            maxLength={REVIEW_MAX_CHARS}
            required
            placeholder={t.form.reviewPlaceholder}
            value={reviewText}
            onChange={(e) => setReviewText(e.target.value)}
          />
          <p className="mt-1.5 text-xs text-muted">{t.form.reviewHelp}</p>
        </div>

        <div>
          <label htmlFor="reply-notes" className="label">
            {t.form.notes}
          </label>
          <textarea
            id="reply-notes"
            className="input min-h-[44px] resize-y"
            rows={2}
            maxLength={400}
            placeholder={t.form.notesPlaceholder}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
          <p className="mt-1.5 text-xs text-muted">{t.form.notesHelp}</p>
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
              <Link href="/app/settings#plan" className="ml-2 font-semibold underline">
                {t.form.seePlans}
              </Link>
            )}
          </div>
        )}

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          {remaining === 0 ? (
            <Link href="/app/settings#plan" className="btn-primary px-6 py-3 text-base">
              <SparklesIcon className="h-4 w-4" />
              {t.form.upgrade}
            </Link>
          ) : (
            <button
              type="submit"
              disabled={loading}
              className="btn-primary px-6 py-3 text-base"
            >
              <SparklesIcon className="h-4 w-4" />
              {loading ? t.form.submitting : t.form.submit}
            </button>
          )}
          <p className="text-xs text-muted">
            {remaining > 0
              ? t.form.remaining(remaining)
              : t.form.limitReached(usage.limit, planLabel)}
          </p>
        </div>
      </form>

      {loading && (
        <section className="space-y-4">
          <p
            aria-live="polite"
            className="flex items-center gap-2 text-sm font-medium text-rose-dark"
          >
            <span className="h-2 w-2 animate-ping rounded-full bg-rose" />
            {t.loadingSteps[loadingStep]}
          </p>
          <div className="card animate-pulse space-y-3">
            <div className="h-5 w-40 rounded-full bg-sand" />
            <div className="h-4 w-full rounded bg-sand" />
            <div className="h-4 w-5/6 rounded bg-sand" />
            <div className="h-4 w-2/3 rounded bg-sand" />
          </div>
        </section>
      )}

      {!loading && notice && (
        <p className="rounded-2xl border border-line bg-sand/70 px-4 py-3 text-xs text-muted">
          {noticeText(locale, notice)}
        </p>
      )}

      {!loading && replies.length > 0 && (
        <section className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-2xl font-semibold">
                {t.results.title(replies.length)}
              </h2>
              <p className="text-xs text-muted">{t.results.savedLine(source)}</p>
            </div>
            <span className="pill-rose inline-flex items-center gap-1 self-start sm:self-auto">
              <StarIcon className="h-3.5 w-3.5" /> {t.results.googlePill}
            </span>
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            {replies.map((item) => (
              <ReplyCard
                key={item.id}
                item={item}
                onEdit={(r) => setEditing(r)}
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

      {!loading && replies.length === 0 && (
        <section className="card flex flex-col items-center py-12 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-blush text-rose-dark">
            <StarIcon className="h-5 w-5" />
          </span>
          <h2 className="mt-4 text-xl font-semibold">{t.empty.title}</h2>
          <p className="mt-1 max-w-md text-sm text-muted">{t.empty.body}</p>
        </section>
      )}
      {pendingItem && (
        <UndoDeleteToast message={t.toastRemoved} onUndo={undo} />
      )}
    </div>
  );
}
