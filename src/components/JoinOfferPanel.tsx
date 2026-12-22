"use client";

import { useEffect, useState } from "react";
import CopyButton from "./CopyButton";
import { useLocale } from "./LocaleProvider";
import { getJoinDictionary } from "@/lib/messages/join";

interface OfferPayload {
  slug: string;
  discountPercent: number;
  enabled: boolean;
  url: string;
  qrDataUrl: string;
  counts: { confirmed: number; pending: number };
}

export default function JoinOfferPanel() {
  const { locale } = useLocale();
  const t = getJoinDictionary(locale).panel;
  const [offer, setOffer] = useState<OfferPayload | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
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

  async function save(patch: Partial<Pick<OfferPayload, "enabled" | "discountPercent">>) {
    if (!offer) return;
    const previous = offer;
    setOffer({ ...offer, ...patch });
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
  return (
    <section className="card anim-panel mb-6 p-5" aria-label={t.title}>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-xl">
          <h2 className="text-lg font-semibold">{t.title}</h2>
          <p className="mt-1 text-sm opacity-80">{t.body}</p>
          <p className="mt-2 text-sm font-medium text-[#e8c987]">
            {t.counts(offer.counts.confirmed, offer.counts.pending)}
          </p>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={offer.qrDataUrl}
          alt="QR"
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
            onChange={(event) => save({ enabled: event.target.checked })}
            className="h-5 w-5 accent-[#c9a45c]"
          />
          {t.enable}
        </label>
        <label className="flex items-center gap-2 text-sm">
          {t.discount}
          <select
            className="input"
            value={offer.discountPercent}
            onChange={(event) => save({ discountPercent: Number(event.target.value) })}
          >
            {[10, 15, 20, 25, 30].map((percent) => (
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
      <p className="mt-3 break-all text-xs opacity-70">{offer.url}</p>
      <p className="mt-1 text-xs opacity-70">{t.note}</p>
      {error && (
        <p role="alert" className="mt-2 text-sm text-[#f0a8b8]">
          {error}
        </p>
      )}
    </section>
  );
}
