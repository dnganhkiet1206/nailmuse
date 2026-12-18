"use client";

import Link from "next/link";
import { useEffect, useRef, useState, Suspense, lazy } from "react";
import type { FormEvent } from "react";
import CopyButton from "./CopyButton";
import FeedbackPrompt from "./FeedbackPrompt";
import { UndoDeleteToast, useUndoDelete } from "./useUndoDelete";
// Lazy: dialog only loads when the user actually opens the editor.
const EditContentDialog = lazy(() => import("./EditContentDialog"));
import { MegaphoneIcon, SparklesIcon } from "./icons";
import { contentToText } from "@/lib/format";
import {
  CAMPAIGN_CHANNELS,
  CAMPAIGN_TYPES,
  type CampaignChannel,
  type CampaignTypeValue,
  type FeedbackValue,
} from "@/lib/options";
import type { ContentItem } from "@/lib/types";

interface CampaignResponse {
  campaign?: ContentItem;
  source?: string;
  notice?: string | null;
  usage?: { used: number; limit: number };
  error?: string;
  message?: string;
}

const LOADING_STEPS = [
  "Reading your salon profile…",
  "Finding the right angle for this campaign…",
  "Polishing the message so it sounds like you…",
];

function CampaignCard({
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
  const [busy, setBusy] = useState(false);
  const isEmail = item.channel === "Email";

  async function toggle() {
    setBusy(true);
    await onToggle(item);
    setBusy(false);
  }

  return (
    <article className="card flex flex-col">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="pill-rose">
          {item.channel || "Campaign"}
        </span>
        <span className="pill-plum">{item.title || "Campaign"}</span>
        {item.channel === "SMS" && (
          <span className="pill-plum">{item.body.length} chars</span>
        )}
        {item.status === "used" && (
          <span className="ml-auto text-[11px] font-semibold uppercase tracking-wider text-rose-dark">
            Used
          </span>
        )}
      </div>

      {isEmail ? (
        <div className="mt-4 rounded-xl bg-cream px-3.5 py-2.5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">
            Subject line
          </p>
          <p className="mt-0.5 font-semibold leading-snug">{item.hook}</p>
        </div>
      ) : (
        <h3 className="mt-3 text-xl font-semibold leading-snug">
          {item.hook}
        </h3>
      )}

      <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-muted">
        {item.body}
      </p>

      {item.cta && (
        <p className="mt-3 text-xs">
          <span className="font-semibold uppercase tracking-wider text-muted">
            CTA:
          </span>{" "}
          <span className="text-ink">{item.cta}</span>
        </p>
      )}

      {item.tips.length > 0 && (
        <div className="mt-4 rounded-xl bg-cream p-3.5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">
            Tips before you send
          </p>
          <ul className="mt-1.5 space-y-1.5 text-xs leading-relaxed text-ink">
            {item.tips.map((tip) => (
              <li key={tip} className="flex gap-2">
                <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-rose" />
                {tip}
              </li>
            ))}
          </ul>
        </div>
      )}

      <FeedbackPrompt item={item} onFeedback={onFeedback} />

      <div className="mt-auto flex flex-wrap items-center gap-1 pt-4">
        <CopyButton
          text={contentToText(item)}
          label="Copy message"
          className="btn-secondary btn-sm"
        />
        <button
          type="button"
          onClick={() => onEdit(item)}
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
          {item.status === "used" ? "Mark as new" : "Mark as used"}
        </button>
        <button
          type="button"
          onClick={() => onDelete(item)}
          className="btn-ghost btn-sm ml-auto text-rose-dark hover:bg-blush hover:text-rose-dark"
        >
          Delete
        </button>
      </div>
    </article>
  );
}

export default function CampaignStudio({
  salonName,
  defaultOffer,
  initialUsage,
  planLabel,
}: {
  salonName: string;
  defaultOffer: string;
  initialUsage: { used: number; limit: number };
  planLabel: string;
}) {
  const [campaignType, setCampaignType] =
    useState<CampaignTypeValue>("slow_day");
  const [channel, setChannel] = useState<CampaignChannel>("SMS");
  const [offer, setOffer] = useState(defaultOffer);
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [error, setError] = useState("");
  const [limitReached, setLimitReached] = useState(false);
  const [notice, setNotice] = useState("");
  const [campaigns, setCampaigns] = useState<ContentItem[]>([]);
  const [editing, setEditing] = useState<ContentItem | null>(null);
  const [source, setSource] = useState("");
  const [usage, setUsage] = useState(initialUsage);
  const { pendingItem, requestDelete, undo } = useUndoDelete(campaigns, setCampaigns);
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
    setLoading(true);
    setLoadingStep(0);
    stepTimer.current = setInterval(() => {
      setLoadingStep((step) => (step + 1) % LOADING_STEPS.length);
    }, 1500);

    try {
      const res = await fetch("/api/generate/campaign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ campaignType, channel, offer, notes }),
      });
      const data = (await res.json().catch(() => null)) as CampaignResponse | null;
      if (!res.ok) {
        if (data?.error === "limit_reached") {
          setLimitReached(true);
          if (data.usage) setUsage(data.usage);
        }
        setError(data?.message || "Something went wrong. Please try again.");
        return;
      }
      if (data?.campaign) {
        setCampaigns((current) => [data.campaign as ContentItem, ...current]);
      }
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

  async function handleToggle(item: ContentItem) {
    const nextStatus = item.status === "used" ? "new" : "used";
    try {
      const res = await fetch(`/api/content/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (res.ok) {
        setCampaigns((current) =>
          current.map((c) => (c.id === item.id ? { ...c, status: nextStatus } : c)),
        );
      }
    } catch {
      // Keep the previous state if the request failed.
    }
  }

  const remaining = Math.max(0, usage.limit - usage.used);

  function handleSaved(updated: ContentItem) {
    setCampaigns((current) =>
      current.map((c) => (c.id === updated.id ? updated : c)),
    );
  }

  function handleFeedback(id: number, feedback: FeedbackValue) {
    setCampaigns((current) =>
      current.map((c) => (c.id === id ? { ...c, feedback } : c)),
    );
  }

  return (
    <div className="space-y-8">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Campaigns</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
            Fill the calendar, bring clients back
          </h1>
          <p className="mt-2 max-w-xl text-sm text-muted">
            One message at a time: a slow-day text, a win-back note, a review
            request, or a holiday promo — written for SMS, email, or Instagram
            DM.
          </p>
        </div>
        <span className="pill-plum self-start whitespace-nowrap sm:self-auto">
          {usage.used}/{usage.limit} used this month · {planLabel}
        </span>
      </header>

      {!salonName && (
        <div className="flex flex-col gap-3 rounded-2xl border border-rose/30 bg-blush/50 p-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-plum">
            Add your salon name, booking link and offer in Settings so campaigns
            are ready to send.
          </p>
          <Link href="/app/settings" className="btn-secondary btn-sm shrink-0">
            Open settings
          </Link>
        </div>
      )}

      <form onSubmit={handleSubmit} className="card space-y-6 p-6 sm:p-7">
        <fieldset>
          <legend className="label">What do you want this campaign to do?</legend>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {CAMPAIGN_TYPES.map((type) => (
              <button
                key={type.value}
                type="button"
                onClick={() => setCampaignType(type.value)}
                aria-pressed={campaignType === type.value}
                className={`rounded-xl border px-4 py-3 text-left text-sm font-medium transition ${
                  campaignType === type.value
                    ? "border-plum bg-plum text-white shadow-sm"
                    : "border-line bg-white text-ink hover:border-rose"
                }`}
              >
                {type.label}
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend className="label">Where will you send it?</legend>
          <div className="flex flex-wrap gap-2">
            {CAMPAIGN_CHANNELS.map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setChannel(option)}
                aria-pressed={channel === option}
                className={`chip ${channel === option ? "chip-active" : ""}`}
              >
                {option}
              </button>
            ))}
          </div>
          <p className="mt-2 text-xs text-muted">
            {channel === "SMS"
              ? "Short and conversational, under 300 characters, with an opt-out line."
              : channel === "Email"
                ? "A friendly email with a subject line, body, and sign-off from your salon."
                : "Casual and personal, like you’re messaging a regular client."}
          </p>
        </fieldset>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="offer" className="label">
              Offer to feature (optional)
            </label>
            <input
              id="offer"
              type="text"
              className="input"
              maxLength={200}
              placeholder="e.g. 20% off your first visit"
              value={offer}
              onChange={(e) => setOffer(e.target.value)}
            />
            <p className="mt-1.5 text-xs text-muted">
              Leave blank to keep it soft and non-discount.
            </p>
          </div>
          <div>
            <label htmlFor="campaign-notes" className="label">
              Extra details (optional)
            </label>
            <textarea
              id="campaign-notes"
              className="input min-h-[44px] resize-y"
              rows={2}
              maxLength={400}
              placeholder="e.g. Openings this Tuesday 10am–2pm. New chrome colors just arrived."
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
              <Link href="/app/settings" className="ml-2 font-semibold underline">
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
              {loading ? "Writing your campaign…" : "Write campaign"}
            </button>
          )}
          <p className="text-xs text-muted">
            {remaining > 0
              ? `${remaining} left this month`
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
          <div className="card animate-pulse space-y-3">
            <div className="h-5 w-40 rounded-full bg-sand" />
            <div className="h-6 w-2/3 rounded-lg bg-sand" />
            <div className="h-4 w-full rounded bg-sand" />
            <div className="h-4 w-5/6 rounded bg-sand" />
            <div className="h-16 w-full rounded-xl bg-sand" />
          </div>
        </section>
      )}

      {!loading && notice && (
        <p className="rounded-2xl border border-line bg-sand/70 px-4 py-3 text-xs text-muted">
          {notice}
        </p>
      )}

      {!loading && campaigns.length > 0 && (
        <section className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-2xl font-semibold">
                {campaigns.length} campaign{campaigns.length === 1 ? "" : "s"}{" "}
                ready to send
              </h2>
              <p className="text-xs text-muted">
                Saved to your library ·{" "}
                {source === "ai" ? "written by AI" : "built-in templates"}
              </p>
            </div>
            <span className="pill-rose inline-flex items-center gap-1 self-start sm:self-auto">
              <MegaphoneIcon className="h-3.5 w-3.5" /> Copy and send from your
              own phone or email
            </span>
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            {campaigns.map((item) => (
              <CampaignCard
                key={item.id}
                item={item}
                onEdit={(c) => setEditing(c)}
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

      {!loading && campaigns.length === 0 && (
        <section className="card flex flex-col items-center py-12 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-blush text-rose-dark">
            <MegaphoneIcon className="h-5 w-5" />
          </span>
          <h2 className="mt-4 text-xl font-semibold">
            No campaign yet
          </h2>
          <p className="mt-1 max-w-md text-sm text-muted">
            Pick a goal above and NailMuse will write a message you can copy and
            send to your clients. Everything you generate is also saved to your
            library.
          </p>
        </section>
      )}
      {pendingItem && (
        <UndoDeleteToast message="Campaign removed" onUndo={undo} />
      )}
    </div>
  );
}
