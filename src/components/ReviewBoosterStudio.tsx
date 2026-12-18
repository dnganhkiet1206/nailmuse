"use client";

import { useState } from "react";
import Link from "next/link";
import CopyButton from "@/components/CopyButton";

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
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [items, setItems] = useState<KitItem[]>([]);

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
        setError(data?.message || "Something went wrong. Try again.");
        return;
      }
      setItems(data.items as KitItem[]);
      if (data.notice) setNotice(String(data.notice));
    } catch {
      setError("Network error. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section
      className="card mb-8 border-gold/40 p-5 sm:p-6"
      aria-label="Review booster"
    >
      <p className="eyebrow">More reviews, more bookings</p>
      <h2 className="mt-1 text-xl font-semibold tracking-tight">
        Review Booster kit
      </h2>
      <p className="mt-1 text-sm text-muted">
        One tap writes your counter card, a thank-you text, and a thank-you
        post — all asking every happy client the same honest way, with your
        Google review link included.
      </p>
      {!hasReviewLink && (
        <p className="mt-2 text-sm text-rose-dark">
          Add your Google review link in{" "}
          <Link href="/app/settings" className="font-semibold underline">
            Salon settings
          </Link>{" "}
          first so clients land straight on the review form.
        </p>
      )}
      <button
        type="button"
        onClick={() => void generate()}
        disabled={busy}
        className="btn-primary mt-4 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {busy ? "Writing your kit…" : "Write my Review Booster kit"}
      </button>
      {error && (
        <p className="mt-2 text-sm text-rose-dark" role="alert">
          {error}
        </p>
      )}
      {notice && <p className="meta-line mt-3">{notice}</p>}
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
                  label="Copy"
                />
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
