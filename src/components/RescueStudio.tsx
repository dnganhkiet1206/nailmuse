"use client";

import { useState } from "react";
import MarginWarning from "./MarginWarning";
import CopyButton from "@/components/CopyButton";
import { useLocale } from "./LocaleProvider";
import { apiErrorText, noticeText } from "@/lib/messages/common";
import { getRescueDictionary } from "@/lib/messages/rescue";

interface RescueItem {
  id: number;
  title: string;
  hook: string;
  body: string;
  hashtags: string[];
}

export default function RescueStudio() {
  const { locale } = useLocale();
  const t = getRescueDictionary(locale);
  const [when, setWhen] = useState("today 2–5pm");
  const [service, setService] = useState("");
  const [incentive, setIncentive] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [items, setItems] = useState<RescueItem[]>([]);

  async function generate() {
    if (busy) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const res = await fetch("/api/generate/rescue", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ when, service, incentive }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !Array.isArray(data?.items)) {
        setError(apiErrorText(locale, data, t.errors.fallback));
        return;
      }
      setItems(data.items as RescueItem[]);
      if (data.notice) setNotice(String(data.notice));
    } catch {
      setError(t.errors.network);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section
      className="card mb-8 border-gold/40 p-5 sm:p-6"
      aria-label={t.sectionLabel}
    >
      <h1 className="text-xl font-semibold tracking-tight">{t.title}</h1>
      <div className="mt-4 grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
        <div>
          <label className="label" htmlFor="rescue-when">
            {t.form.whenLabel}
          </label>
          <input
            id="rescue-when"
            className="input"
            value={when}
            maxLength={80}
            onChange={(e) => setWhen(e.target.value)}
            placeholder={t.form.whenPlaceholder}
          />
        </div>
        <details className="sm:col-span-2">
          <summary className="min-h-11 cursor-pointer text-sm font-semibold">
            {locale === "vi" ? "Dịch vụ & perk (không bắt buộc)" : "Service & perk (optional)"}
          </summary>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="rescue-service">
            {t.form.serviceLabel}
          </label>
          <input
            id="rescue-service"
            className="input"
            value={service}
            maxLength={80}
            onChange={(e) => setService(e.target.value)}
            placeholder={t.form.servicePlaceholder}
          />
        </div>
        <div>
          <label className="label" htmlFor="rescue-incentive">
            {t.form.incentiveLabel}
          </label>
          <input
            id="rescue-incentive"
            className="input"
            value={incentive}
            maxLength={120}
            onChange={(e) => setIncentive(e.target.value)}
            placeholder={t.form.incentivePlaceholder}
          />
          <MarginWarning value={incentive} locale={locale} />
        </div>
          </div>
        </details>
      </div>
      <button
        type="button"
        onClick={() => void generate()}
        disabled={busy || when.trim().length < 3}
        className="btn-primary mt-4 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {busy ? t.submitting : t.submit}
      </button>
      {error && (
        <p className="mt-2 text-sm text-rose-dark" role="alert">
          {error}
        </p>
      )}
      {notice && <p className="meta-line mt-3">{noticeText(locale, notice)}</p>}
      {items.length > 1 && (
        <div className="mt-5">
          <CopyButton
            text={items
              .map((item) => `${item.title}\n${item.hook}\n\n${item.body}\n\n${item.hashtags.join(" ")}`.trim())
              .join("\n\n---\n\n")}
            label={locale === "vi" ? "Copy cả bộ" : "Copy whole bundle"}
            className="btn-secondary"
          />
        </div>
      )}
      {items.length > 0 && (
        <div className="mt-5 grid gap-3 lg:grid-cols-3" aria-live="polite">
          {items.map((item) => (
            <article
              key={item.id}
              className="rounded-2xl border border-line bg-white p-4"
            >
              <p className="meta-line">{item.title}</p>
              <p className="mt-1 font-semibold">{item.hook}</p>
              <p className="mt-1 whitespace-pre-line text-sm text-muted">
                {item.body}
              </p>
              {item.hashtags.length > 0 && (
                <p className="mt-2 text-xs font-medium text-rose-dark">
                  {item.hashtags.join(" ")}
                </p>
              )}
              <div className="mt-3">
                <CopyButton
                  text={`${item.hook}\n\n${item.body}\n\n${item.hashtags.join(" ")}`.trim()}
                  label={t.copy}
                />
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
