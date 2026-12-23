"use client";

import { useState } from "react";
import ReviewLinkInline from "@/components/ReviewLinkInline";
import CopyButton from "@/components/CopyButton";
import { useLocale } from "./LocaleProvider";
import { apiErrorText, noticeText } from "@/lib/messages/common";
import { getBoosterDictionary } from "@/lib/messages/booster";

interface KitItem {
  id: number;
  title: string;
  hook: string;
  body: string;
  hashtags: string[];
}

export default function ReviewBoosterStudio({
  hasReviewLink,
}: {
  hasReviewLink: boolean;
}) {
  const { locale } = useLocale();
  const t = getBoosterDictionary(locale);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [items, setItems] = useState<KitItem[]>([]);
  const [hasLink, setHasLink] = useState(hasReviewLink);

  async function generate() {
    if (busy) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const res = await fetch("/api/generate/booster", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: "{}",
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !Array.isArray(data?.items)) {
        setError(apiErrorText(locale, data, t.errors.fallback));
        return;
      }
      setItems(data.items as KitItem[]);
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
      <p className="eyebrow">{t.eyebrow}</p>
      <h1 className="mt-1 text-xl font-semibold tracking-tight">{t.title}</h1>
      <p className="mt-1 text-sm text-muted">{t.body}</p>
      {!hasLink ? (
        <>
          <p className="mt-2 text-sm text-rose-dark">
            {t.missingLinkLead} {t.missingLinkRest}
          </p>
          <ReviewLinkInline onSaved={() => setHasLink(true)} />
        </>
      ) : (
        !hasReviewLink && (
          <p className="mt-2 text-sm font-semibold text-ink" role="status">
            {locale === "vi" ? "Đã lưu link review — bộ kit sẽ dùng link này." : "Review link saved — the kit will use it."}
          </p>
        )
      )}
      <button
        type="button"
        onClick={() => void generate()}
        disabled={busy}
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
              .map((item) => `${item.title}\n${item.body}\n\n${item.hashtags.join(" ")}`.trim())
              .join("\n\n---\n\n")}
            label={locale === "vi" ? "Copy cả bộ" : "Copy whole kit"}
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
              <p className="mt-1 whitespace-pre-line text-sm text-ink">
                {item.body}
              </p>
              {item.hashtags.length > 0 && (
                <p className="mt-2 text-xs font-medium text-rose-dark">
                  {item.hashtags.join(" ")}
                </p>
              )}
              <div className="mt-3">
                <CopyButton
                  text={`${item.body}\n\n${item.hashtags.join(" ")}`.trim()}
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
