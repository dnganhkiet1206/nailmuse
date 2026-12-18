"use client";

import { useState } from "react";
import CopyButton from "@/components/CopyButton";

interface RescueItem {
  id: number;
  title: string;
  hook: string;
  body: string;
  hashtags: string[];
}

export default function RescueStudio() {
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
        setError(data?.message || "Something went wrong. Try again.");
        return;
      }
      setItems(data.items as RescueItem[]);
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
      aria-label="Fill my chair"
    >
      <p className="eyebrow">Empty chairs cost money</p>
      <h2 className="mt-1 text-xl font-semibold tracking-tight">
        Fill my chair — rescue bundle
      </h2>
      <p className="mt-1 text-sm text-muted">
        Slow day? Tell Polisha AI when chairs are open and get a post, a text
        message, and a story ready to send in one tap.
      </p>
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <div>
          <label className="label" htmlFor="rescue-when">
            When are chairs open?
          </label>
          <input
            id="rescue-when"
            className="input"
            value={when}
            maxLength={80}
            onChange={(e) => setWhen(e.target.value)}
            placeholder="today 2–5pm"
          />
        </div>
        <div>
          <label className="label" htmlFor="rescue-service">
            Service (optional)
          </label>
          <input
            id="rescue-service"
            className="input"
            value={service}
            maxLength={80}
            onChange={(e) => setService(e.target.value)}
            placeholder="Gel-X full set"
          />
        </div>
        <div>
          <label className="label" htmlFor="rescue-incentive">
            Incentive (optional)
          </label>
          <input
            id="rescue-incentive"
            className="input"
            value={incentive}
            maxLength={120}
            onChange={(e) => setIncentive(e.target.value)}
            placeholder="$10 off today only"
          />
        </div>
      </div>
      <button
        type="button"
        onClick={() => void generate()}
        disabled={busy || when.trim().length < 3}
        className="btn-primary mt-4 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {busy ? "Writing your bundle…" : "Fill my chair"}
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
