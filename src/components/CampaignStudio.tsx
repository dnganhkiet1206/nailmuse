"use client";

import Link from "next/link";
import MarginWarning from "./MarginWarning";
import { useEffect, useRef, useState, Suspense, lazy } from "react";
import CopyButton from "./CopyButton";
import ChoiceChips from "./ChoiceChips";
import { localizedChoiceOptions } from "@/lib/choiceOptions";
import FeedbackPrompt from "./FeedbackPrompt";
import { UndoDeleteToast, useUndoDelete } from "./useUndoDelete";
// Lazy: dialog only loads when the user actually opens the editor.
const EditContentDialog = lazy(() => import("./EditContentDialog"));
import { MegaphoneIcon, LoaderIcon, SparklesIcon } from "./icons";
import { useLocale } from "./LocaleProvider";
import { contentToText } from "@/lib/format";
import { apiErrorText, noticeText, campaignTypeText } from "@/lib/messages/common";
import {
  getCampaignDictionary,
  type CampaignDictionary,
} from "@/lib/messages/campaigns";
import {
  CAMPAIGN_CHANNELS,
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

const CHANNEL_HINT_KEY: Record<
  CampaignChannel,
  keyof CampaignDictionary["form"]["channelHints"]
> = {
  SMS: "sms",
  Email: "email",
  "Instagram DM": "dm",
};

const CAMPAIGN_GROUPS: Array<{
  en: string; vi: string; types: CampaignTypeValue[];
}> = [
  {
    en: "Fill chairs", vi: "Lấp ghế trống",
    types: ["slow_day", "cancellation_fill", "january_prebook", "valentine_prebook", "tet_valentine", "mothers_day_prebook", "prom_prebook", "graduation_prebook", "summer_pedicure", "back_to_school", "halloween_prebook", "thanksgiving_prebook", "christmas_prebook", "new_year_prebook", "spring_break_prebook", "fourth_of_july_prebook", "labor_day_prebook", "memorial_day_prebook", "fathers_day_prebook", "group_party"],
  },
  {
    en: "Bring clients back", vi: "Kéo khách quay lại",
    types: ["win_back", "rebook", "standing_appointment", "first_visit_followup", "birthday", "referral", "salon_anniversary"],
  },
  {
    en: "Grow trust & ticket", vi: "Tăng tin tưởng & hoá đơn",
    types: ["review_request", "new_service", "tech_spotlight", "add_on_upsell", "retail_take_home", "new_neighbor_welcome", "just_engaged", "quinceanera", "baby_shower", "team_appreciation", "competition_team", "job_interview", "healthcare_nails", "mens_grooming", "senior_weekday", "snowbird_season", "vacation_trip", "new_mom_reset", "college_campus", "game_day", "galentine_party", "mardi_gras", "tax_refund", "holiday"],
  },
  {
    en: "Run the salon", vi: "Vận hành tiệm",
    types: ["appointment_confirmation", "service_recovery", "aftercare", "walkin_wait", "tech_callout", "late_arrival", "no_show", "running_behind", "double_booked", "weather_closure", "fully_booked", "tech_vacation", "tech_departure", "salon_move", "price_increase", "hours_update"],
  },
];

function CampaignCard({
  item,
  t,
  onEdit,
  onToggle,
  onDelete,
  onFeedback,
}: {
  item: ContentItem;
  t: CampaignDictionary;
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
          {item.channel || t.card.campaignFallback}
        </span>
        <span className="pill-plum">{item.title || t.card.campaignFallback}</span>
        {item.channel === "SMS" && (
          <span className="pill-plum">{t.card.chars(item.body.length)}</span>
        )}
        {item.status === "used" && (
          <span className="ml-auto text-[11px] font-semibold uppercase tracking-wider text-rose-dark">
            {t.card.used}
          </span>
        )}
      </div>

      {isEmail ? (
        <div className="mt-4 rounded-xl bg-cream px-3.5 py-2.5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">
            {t.card.subjectLine}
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
            {t.card.cta}:
          </span>{" "}
          <span className="text-ink">{item.cta}</span>
        </p>
      )}

      {item.tips.length > 0 && (
        <details className="mt-4 rounded-xl bg-cream p-3.5">
          <summary className="cursor-pointer text-[11px] font-semibold uppercase tracking-wider text-muted">
            {t.card.tipsTitle}
          </summary>
          <ul className="mt-1.5 space-y-1.5 text-xs leading-relaxed text-ink">
            {item.tips.map((tip) => (
              <li key={tip} className="flex gap-2">
                <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-rose" />
                {tip}
              </li>
            ))}
          </ul>
        </details>
      )}

      <FeedbackPrompt item={item} onFeedback={onFeedback} />

      <div className="mt-auto flex flex-wrap items-center gap-1 pt-4">
        <CopyButton
          text={contentToText(item)}
          label={t.card.copyMessage}
          className="btn-secondary btn-sm"
        />
        <button
          type="button"
          onClick={() => onEdit(item)}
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
          {item.status === "used" ? t.card.markNew : t.card.markUsed}
        </button>
        <button
          type="button"
          onClick={() => onDelete(item)}
          className="btn-ghost btn-sm ml-auto text-rose-dark hover:bg-blush hover:text-rose-dark"
        >
          {t.card.delete}
        </button>
      </div>
    </article>
  );
}

export default function CampaignStudio({
  profileIncomplete,
  defaultOffer,
  initialUsage,
  planLabel,
  initialType,
}: {
  profileIncomplete: boolean;
  defaultOffer: string;
  initialUsage: { used: number; limit: number };
  planLabel: string;
  initialType?: CampaignTypeValue;
}) {
  const { locale } = useLocale();
  const t = getCampaignDictionary(locale);
  const [campaignType, setCampaignType] =
    useState<CampaignTypeValue>(initialType ?? "slow_day");
  const [channel, setChannel] = useState<CampaignChannel>(() =>
    initialType === "price_increase"
      ? "Email"
      : initialType && ["holiday", "new_service", "referral", "tech_spotlight", "add_on_upsell", "group_party"].includes(initialType)
        ? "Instagram DM"
        : "SMS",
  );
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

  const DEFAULT_CHANNEL: Record<CampaignTypeValue, CampaignChannel> = {
    slow_day: "SMS",
    cancellation_fill: "SMS",
    win_back: "SMS",
    rebook: "SMS",
    review_request: "SMS",
    holiday: "Instagram DM",
    new_service: "Instagram DM",
    referral: "Instagram DM",
    birthday: "SMS",
    january_prebook: "SMS",
    valentine_prebook: "SMS",
    price_increase: "Email",
    first_visit_followup: "SMS",
    tech_spotlight: "Instagram DM",
    add_on_upsell: "Instagram DM",
    hours_update: "SMS",
    group_party: "Instagram DM",
    mothers_day_prebook: "SMS",
    appointment_confirmation: "SMS",
    service_recovery: "SMS",
    tet_valentine: "SMS",
    tax_refund: "SMS",
    prom_prebook: "Instagram DM",
    graduation_prebook: "Instagram DM",
    summer_pedicure: "SMS",
    back_to_school: "SMS",
    halloween_prebook: "Instagram DM",
    thanksgiving_prebook: "Instagram DM",
    christmas_prebook: "Instagram DM",
    new_year_prebook: "Instagram DM",
    spring_break_prebook: "Instagram DM",
    fourth_of_july_prebook: "Instagram DM",
    labor_day_prebook: "Instagram DM",
    memorial_day_prebook: "Instagram DM",
    fathers_day_prebook: "Instagram DM",
    standing_appointment: "SMS",
    aftercare: "SMS",
    walkin_wait: "SMS",
    tech_callout: "SMS",
    late_arrival: "SMS",
    no_show: "SMS",
    running_behind: "SMS",
    double_booked: "SMS",
    weather_closure: "SMS",
    fully_booked: "SMS",
    tech_vacation: "SMS",
    tech_departure: "SMS",
    salon_move: "SMS",
    salon_anniversary: "SMS",
    retail_take_home: "SMS",
    new_neighbor_welcome: "SMS",
    just_engaged: "SMS",
    quinceanera: "SMS",
    baby_shower: "SMS",
    team_appreciation: "SMS",
    competition_team: "SMS",
    job_interview: "SMS",
    healthcare_nails: "SMS",
    mens_grooming: "SMS",
    senior_weekday: "SMS",
    snowbird_season: "SMS",
    vacation_trip: "SMS",
    new_mom_reset: "SMS",
    college_campus: "SMS",
    game_day: "SMS",
    galentine_party: "SMS",
    mardi_gras: "SMS",
  };

  async function generate(
    typeOverride?: CampaignTypeValue,
    channelOverride?: CampaignChannel,
  ) {
    setError("");
    setNotice("");
    setLoading(true);
    setLoadingStep(0);
    stepTimer.current = setInterval(() => {
      setLoadingStep((step) => (step + 1) % t.loading.steps.length);
    }, 1500);

    try {
      const res = await fetch("/api/generate/campaign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          campaignType: typeOverride ?? campaignType,
          channel: channelOverride ?? channel,
          offer,
          notes,
        }),
      });
      const data = (await res.json().catch(() => null)) as CampaignResponse | null;
      if (!res.ok) {
        if (data?.error === "limit_reached") {
          setLimitReached(true);
          if (data.usage) setUsage(data.usage);
        }
        setError(apiErrorText(locale, data, t.errors.generic));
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
        <h1 className="page-title">{t.header.title}</h1>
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
          </Link>
        </div>
      )}

      {initialType ? (
        <button
          type="button"
          disabled={loading || remaining === 0}
          onClick={() => void generate()}
          className="btn-primary min-h-14 w-full px-6 text-base disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? t.actions.writing : `${t.actions.write}: ${campaignTypeText(locale, campaignType)}`}
        </button>
      ) : (
      <section aria-label={locale === "vi" ? "Viết nhanh một chạm" : "One-tap messages"} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {([
          { type: "slow_day", en: "Fill a slow day", vi: "Lấp ngày vắng" },
          { type: "win_back", en: "Bring a client back", vi: "Kéo khách quay lại" },
          { type: "review_request", en: "Ask for a review", vi: "Xin review" },
          { type: "service_recovery", en: "Fix a chipped nail", vi: "Xử lý móng mẻ" },
        ] as const).map((action) => (
          <button
            key={action.type}
            type="button"
            disabled={loading || remaining === 0}
            onClick={() => {
              setCampaignType(action.type);
              setChannel(DEFAULT_CHANNEL[action.type]);
              void generate(action.type, DEFAULT_CHANNEL[action.type]);
            }}
            className="min-h-16 rounded-3xl border border-gold/50 bg-white px-5 py-4 text-left font-semibold transition hover:border-gold active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {locale === "vi" ? action.vi : action.en}
            <span className="mt-1 block text-xs font-medium text-muted">
              {locale === "vi" ? "Một chạm · tin sẵn sàng copy" : "One tap · ready to copy"}
            </span>
          </button>
        ))}
      </section>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void generate();
        }}
        className="card p-5 sm:p-6"
      >
        <details open={Boolean(initialType)}>
          <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 font-semibold">
            <span>{locale === "vi" ? "Việc khác / tùy chỉnh" : "Other job / customize"}</span>
            <span className="text-xs font-medium text-muted">
              {campaignTypeText(locale, campaignType)} · {channel}
            </span>
          </summary>
          <div className="mt-5 space-y-6">
        <fieldset>
          <legend className="label">{t.form.typeLegend}</legend>
          <div className="space-y-4">
            {CAMPAIGN_GROUPS.map((group) => (
              <div key={group.en}>
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted">
                  {locale === "vi" ? group.vi : group.en}
                </p>
                <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  {group.types.map((value) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => {
                        setCampaignType(value);
                        setChannel(DEFAULT_CHANNEL[value]);
                      }}
                      aria-pressed={campaignType === value}
                      className={`rounded-xl border px-4 py-3 text-left text-sm font-medium transition ${
                        campaignType === value
                          ? "border-plum bg-plum text-white shadow-sm"
                          : "border-line bg-white text-ink hover:border-rose"
                      }`}
                    >
                      {campaignTypeText(locale, value)}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend className="label">{t.form.channelLegend}</legend>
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
            {t.form.channelHints[CHANNEL_HINT_KEY[channel]]}
          </p>
        </fieldset>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <ChoiceChips
              label={t.form.offerLabel}
              value={offer}
              onChange={setOffer}
              options={localizedChoiceOptions("offer", locale === "vi")}
            />
            <details className="mt-2">
              <summary className="flex min-h-11 cursor-pointer list-none items-center text-sm font-semibold">
                {locale === "vi" ? "Ưu đãi khác (gõ tay)" : "Different offer (type it)"}
              </summary>
              <label htmlFor="offer" className="label">
                {t.form.offerLabel}
              </label>
              <input
                id="offer"
                type="text"
                className="input"
                maxLength={200}
                placeholder={t.form.offerPlaceholder}
                value={offer}
                onChange={(e) => setOffer(e.target.value)}
              />
            </details>
            <MarginWarning value={offer} locale={locale} />
            <p className="mt-1.5 flex justify-between text-xs text-muted">
              <span>{t.form.offerHint}</span>
              <span className="tabular-nums">{offer.length}/200</span>
            </p>
          </div>
          <div>
            <ChoiceChips
              label={t.form.notesLabel}
              value={notes}
              onChange={setNotes}
              options={localizedChoiceOptions("campaignNotes", locale === "vi")}
            />
            <details className="mt-2">
              <summary className="flex min-h-11 cursor-pointer list-none items-center text-sm font-semibold">
                {locale === "vi" ? "Ghi chú khác (gõ tay)" : "Different note (type it)"}
              </summary>
              <label htmlFor="campaign-notes" className="label">
                {t.form.notesLabel}
              </label>
              <textarea
                id="campaign-notes"
                className="input min-h-[44px] resize-y"
                rows={2}
                maxLength={400}
                placeholder={t.form.notesPlaceholder}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </details>
            <p className="mt-1.5 text-right text-xs tabular-nums text-muted">
              {notes.length}/400
            </p>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-xl border border-rose/40 bg-blush/60 px-4 py-3 text-sm text-rose-dark"
          >
            {error}
            {limitReached && (
              <Link href="/app/settings#plan" className="ml-2 font-semibold underline">
                {t.errors.seePlans}
              </Link>
            )}
          </div>
        )}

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
              ? t.usage.remaining(remaining)
              : t.usage.exhausted(usage.limit, planLabel)}
          </p>
        </div>
          </div>
        </details>
      </form>

      {loading && (
        <section className="space-y-4">
          <p aria-live="polite" className="flex items-center gap-2 text-sm font-medium text-rose-dark">
            <span className="h-2 w-2 animate-ping rounded-full bg-rose" />
            {t.loading.steps[loadingStep]}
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
          {noticeText(locale, notice)}
        </p>
      )}

      {!loading && campaigns.length > 0 && (
        <section className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-2xl font-semibold">
                {t.results.title(campaigns.length)}
              </h2>
              <p className="text-xs text-muted">
                {source === "ai"
                  ? t.results.savedByAi
                  : t.results.savedByTemplates}
              </p>
            </div>
            <span className="pill-rose inline-flex items-center gap-1 self-start sm:self-auto">
              <MegaphoneIcon className="h-3.5 w-3.5" /> {t.results.copyFromOwn}
            </span>
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            {campaigns.map((item) => (
              <CampaignCard
                key={item.id}
                item={item}
                t={t}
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

      {pendingItem && (
        <UndoDeleteToast message={t.toast.campaignRemoved} onUndo={undo} />
      )}
    </div>
  );
}
