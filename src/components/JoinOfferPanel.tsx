"use client";

import { useEffect, useState } from "react";
import CopyButton from "./CopyButton";
import { useLocale } from "./LocaleProvider";
import { getJoinDictionary } from "@/lib/messages/join";
import {
  computeMargin,
  DEFAULT_OWNER_FLOOR_PERCENT,
  LOW_COST_PERKS,
  OWNER_FLOOR_OPTIONS,
  SPLIT_OPTIONS,
} from "@/lib/marginGuard";

import type { JoinOfferPayload as OfferPayload } from "@/lib/joinOffer";
import { useTicketSplit } from "./useTicketSplit";

const money = (n: number) =>
  `$${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const LEVEL_STYLE = {
  ok: { text: "text-[#a7d7b5]", border: "border-[#3f5a46]" },
  caution: { text: "text-[#e8c987]", border: "border-[#6b5527]" },
  danger: { text: "text-[#f0a8b8]", border: "border-[#7a3a4a]" },
} as const;

export default function JoinOfferPanel({ initialOffer = null }: { initialOffer?: OfferPayload | null }) {
  const { locale } = useLocale();
  const t = getJoinDictionary(locale).panel;
  const [offer, setOffer] = useState<OfferPayload | null>(initialOffer);
  const [error, setError] = useState("");
  // Ticket/split come from the one shared source (MoneyReport/Rebook too).
  const { ticket, setTicket, splitId, setSplitId } = useTicketSplit();
  const [floor, setFloor] = useState<number>(DEFAULT_OWNER_FLOOR_PERCENT);
  // A dangerous discount is staged here, never saved on first tap.
  const [pending, setPending] = useState<{ percent: number; enable: boolean } | null>(null);
  const [perkCopied, setPerkCopied] = useState(false);

  useEffect(() => {
    // Device-local margin inputs load after mount (SSR has no localStorage).
    try {
      const saved = JSON.parse(localStorage.getItem("polisha-margin") || "{}") as {
        floor?: number;
      };
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (saved.floor && (OWNER_FLOOR_OPTIONS as readonly number[]).includes(saved.floor)) setFloor(saved.floor);
    } catch { /* defaults stand */ }
  }, []);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("polisha-margin") || "{}") as Record<string, unknown>;
      localStorage.setItem("polisha-margin", JSON.stringify({ ...saved, floor }));
    } catch { /* private mode */ }
  }, [floor]);

  useEffect(() => {
    if (initialOffer) return;
    let live = true;
    fetch("/api/profile/join")
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error("load"))))
      .then((json: OfferPayload) => {
        if (live) setOffer(json);
      })
      .catch(() => {
        if (live) setError(t.saveFailed);
      });
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function save(patch: Partial<Pick<OfferPayload, "enabled" | "discountPercent">> & { confirmMarginRisk?: boolean }) {
    if (!offer) return;
    const previous = offer;
    setOffer({ ...offer, ...patch });
    setPending(null);
    setError("");
    try {
      const res = await fetch("/api/profile/join", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      if (!res.ok) throw new Error("save");
      setOffer((await res.json()) as OfferPayload);
    } catch {
      setOffer(previous);
      setError(t.saveFailed);
    }
  }

  if (!offer) return null;

  const split = SPLIT_OPTIONS.find((s) => s.id === splitId) ?? SPLIT_OPTIONS[1];
  const shownPercent = pending?.percent ?? offer.discountPercent;
  const margin = computeMargin({
    ticket,
    discountPercent: shownPercent,
    techPercent: split.techPercent,
    floorPercent: floor,
  });
  const level = LEVEL_STYLE[margin.level];
  const percentOptions = [...new Set([5, 10, 15, 20, 25, 30, offer.discountPercent])].sort(
    (a, b) => a - b,
  );

  function choosePercent(percent: number) {
    const m = computeMargin({ ticket, discountPercent: percent, techPercent: split.techPercent, floorPercent: floor });
    if (m.level === "danger" || percent > 20) {
      // Not blocked — but the owner must confirm with the real numbers visible.
      setPending({ percent, enable: false });
    } else {
      void save({ discountPercent: percent });
    }
  }

  function toggleEnabled(enabled: boolean) {
    if (enabled && (margin.level === "danger" || offer!.discountPercent > 20) && !pending) {
      setPending({ percent: offer!.discountPercent, enable: true });
      return;
    }
    void save({ enabled });
  }

  async function copyPerk(en: string) {
    try {
      await navigator.clipboard.writeText(en);
      setPerkCopied(true);
    } catch { /* clipboard unavailable */ }
  }

  return (
    <section className="card mb-6 p-5" aria-label={t.title}>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-xl">
          <h2 className="text-lg font-semibold">{t.title}</h2>
          <p className="mt-1 text-sm text-[#d8c9bd]">{t.body}</p>
          <p className="mt-2 text-sm font-medium text-[#e8c987]">
            {t.counts(offer.counts.confirmed, offer.counts.pending)}
          </p>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={offer.qrDataUrl}
          alt={locale === "vi" ? "Mã QR để khách quét đăng ký nhận ưu đãi của tiệm" : "QR code clients scan to join your salon offer list"}
          width={112}
          height={112}
          className="rounded-xl bg-white p-1"
        />
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <label className="flex cursor-pointer items-center gap-2 text-sm font-medium">
          <input
            type="checkbox"
            checked={offer.enabled}
            onChange={(event) => toggleEnabled(event.target.checked)}
            className="h-5 w-5 accent-[#c9a45c]"
          />
          {t.enable}
        </label>
        <label className="flex items-center gap-2 text-sm">
          {t.discount}
          <select
            className="input w-auto"
            value={shownPercent}
            onChange={(event) => choosePercent(Number(event.target.value))}
          >
            {percentOptions.map((percent) => (
              <option key={percent} value={percent}>
                {percent}%
              </option>
            ))}
          </select>
        </label>
        <CopyButton text={offer.url} label={t.copyLink} />
        <a
          href={offer.qrDataUrl}
          download="polisha-join-qr.png"
          className="btn-secondary btn-sm"
        >
          {t.downloadQr}
        </a>
      </div>
      <div className={`mt-4 rounded-2xl border ${level.border} p-4`}>
        <h3 className="text-sm font-semibold">{t.marginTitle}</h3>
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          <label className="block text-sm">
            <span className="mb-1.5 block font-medium">{t.ticket}</span>
            <input
              type="number"
              min={1}
              max={1000}
              inputMode="decimal"
              className="input"
              value={ticket}
              onChange={(e) => setTicket(Math.max(0, Number(e.target.value) || 0))}
            />
          </label>
          <div className="text-sm">
            <span className="mb-1.5 block font-medium">{t.split}</span>
            <div className="flex gap-2" role="group" aria-label={t.split}>
              {SPLIT_OPTIONS.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  aria-pressed={splitId === s.id}
                  onClick={() => setSplitId(s.id)}
                  className={`chip flex-1 justify-center ${splitId === s.id ? "chip-active" : ""}`}
                >
                  {s.id}
                </button>
              ))}
            </div>
          </div>
          <div className="text-sm">
            <span className="mb-1.5 block font-medium">{t.floor}</span>
            <div className="flex gap-2" role="group" aria-label={t.floor}>
              {OWNER_FLOOR_OPTIONS.map((f) => (
                <button
                  key={f}
                  type="button"
                  aria-pressed={floor === f}
                  onClick={() => setFloor(f)}
                  className={`chip flex-1 justify-center ${floor === f ? "chip-active" : ""}`}
                >
                  {f}%
                </button>
              ))}
            </div>
          </div>
        </div>

        <dl className="mt-4 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
          <div>
            <dt className="text-[#d8c9bd]">{t.clientPays}</dt>
            <dd className="text-lg font-semibold tabular-nums">{money(margin.clientPays)}</dd>
          </div>
          <div>
            <dt className="text-[#d8c9bd]">{t.techGets(split.techPercent)}</dt>
            <dd className="text-lg font-semibold tabular-nums">{money(margin.techGets)}</dd>
          </div>
          <div>
            <dt className="text-[#d8c9bd]">{t.youKeep}</dt>
            <dd className={`text-lg font-semibold tabular-nums ${level.text}`}>
              {money(margin.ownerKeeps)}
            </dd>
          </div>
          <div>
            <dt className="text-[#d8c9bd]">{t.youKeepPct(margin.ownerKeepsPercent)}</dt>
            <dd className="text-lg font-semibold tabular-nums">{t.floorOfTicket(floor)}</dd>
          </div>
        </dl>
        <p className="mt-2 text-sm text-[#e6d9ce]">
          {t.youGiveUp(money(margin.ownerLossVsNoDiscount))} {t.beforeCosts}{" "}
          {t.maxSafe(Math.max(0, margin.maxDiscountForFloor))}.
        </p>
        <p
          role={margin.level === "danger" ? "alert" : undefined}
          className={`mt-1 text-sm font-medium ${level.text}`}
        >
          {margin.level === "danger"
            ? t.danger(floor)
            : margin.level === "caution"
              ? t.caution(floor)
              : t.ok}
        </p>

        <p className="mt-3 text-xs text-[#d8c9bd]">{perkCopied ? t.perkCopied : t.perkInstead}</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {margin.recommendedDiscountPercent > 0 && (
            <button
              type="button"
              className="chip flex-1 justify-center sm:flex-none sm:px-4"
              onClick={() => choosePercent(margin.recommendedDiscountPercent)}
            >
              {t.useSafe(margin.recommendedDiscountPercent)}
            </button>
          )}
          {LOW_COST_PERKS.map((perk) => (
            <button
              key={perk.id}
              type="button"
              className="chip flex-1 justify-center sm:flex-none sm:px-4"
              onClick={() => copyPerk(perk.en)}
              title={t.perkInstead}
            >
              {locale === "vi" ? perk.vi : perk.en}
            </button>
          ))}
        </div>
        {pending && (
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <p className={`w-full text-sm font-medium ${LEVEL_STYLE.danger.text}`}>
              {t.confirmHint}
            </p>
            <button
              type="button"
              className="btn-secondary btn-sm flex-1 justify-center sm:flex-none"
              onClick={() =>
                save({
                  confirmMarginRisk: true,
                  discountPercent: pending.percent,
                  ...(pending.enable ? { enabled: true } : {}),
                })
              }
            >
              {t.confirmDanger(pending.percent)}
            </button>
            <button
              type="button"
              className="btn-secondary btn-sm flex-1 justify-center sm:flex-none"
              onClick={() => setPending(null)}
            >
              {t.cancel}
            </button>
          </div>
        )}
      </div>

      <p className="mt-3 break-all text-xs text-[#d8c9bd]">{offer.url}</p>
      <p className="mt-1 text-xs text-[#d8c9bd]">{t.note}</p>
      {error && (
        <p role="alert" className="mt-2 text-sm text-[#f0a8b8]">
          {error}
        </p>
      )}
    </section>
  );
}
