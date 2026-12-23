"use client";

import { useState } from "react";
import { useLocale } from "./LocaleProvider";
import { apiErrorText } from "@/lib/messages/common";

/**
 * Paste-and-save the Google review link right where it is missing
 * (ReviewBooster, post-booked review prompt) instead of sending the
 * owner to Settings and losing the moment. Partial profile update:
 * only reviewLink is sent, nothing else is touched.
 */
export default function ReviewLinkInline({
  onSaved,
}: {
  onSaved: (link: string) => void;
}) {
  const { locale } = useLocale();
  const vi = locale === "vi";
  const [value, setValue] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function save() {
    const link = value.trim();
    if (!link || busy) return;
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reviewLink: link }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setError(apiErrorText(locale, data, vi ? "Chưa lưu được link. Thử lại nhé." : "Could not save the link. Try again."));
        return;
      }
      onSaved(link.startsWith("http") ? link : `https://${link}`);
    } catch {
      setError(vi ? "Chưa lưu được link. Kiểm tra mạng rồi thử lại." : "Could not save the link. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mt-3">
      <label className="label" htmlFor="review-link-inline">
        {vi ? "Dán link Google review của tiệm" : "Paste your Google review link"}
      </label>
      <div className="flex flex-wrap gap-2">
        <input
          id="review-link-inline"
          type="url"
          inputMode="url"
          className="input min-w-56 flex-1"
          placeholder="https://g.page/r/…"
          value={value}
          maxLength={300}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") void save(); }}
        />
        <button
          type="button"
          onClick={() => void save()}
          disabled={busy || !value.trim()}
          className="btn-primary disabled:cursor-not-allowed disabled:opacity-50"
        >
          {busy ? (vi ? "Đang lưu…" : "Saving…") : vi ? "Lưu link" : "Save link"}
        </button>
      </div>
      {error && (
        <p className="mt-2 text-sm text-rose-dark" role="alert">{error}</p>
      )}
    </div>
  );
}
