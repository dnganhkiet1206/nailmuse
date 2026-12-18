"use client";

import { useState } from "react";
import Link from "next/link";

/** US nail-season moments salons actually book around. */
const SEASONS = [
  { name: "Valentine's Day", month: 2, day: 14, theme: "pink/red sets, couples' pedicures, gift cards" },
  { name: "Spring break", month: 3, day: 20, theme: "bright colors, vacation-ready sets, pedicure season opening" },
  { name: "Mother's Day", month: 5, day: 10, theme: "mom-and-me appointments, gift cards, soft elegant sets" },
  { name: "Prom & graduation", month: 5, day: 25, theme: "prom sets, group bookings, chrome and French tips" },
  { name: "Summer", month: 6, day: 21, theme: "neon, fruit art, pedicures, sandal season" },
  { name: "Back to school", month: 8, day: 20, theme: "teacher sets, fresh-start colors, student specials" },
  { name: "Halloween", month: 10, day: 31, theme: "spooky-cute art, black/orange sets, party nails" },
  { name: "Thanksgiving", month: 11, day: 26, theme: "warm browns, family-photo-ready sets, gratitude posts" },
  { name: "Christmas & New Year", month: 12, day: 25, theme: "red/gold sets, party nails, gift cards, NYE sparkle" },
];

function nextSeasons(now = new Date()) {
  return SEASONS.map((s) => {
    let date = new Date(now.getFullYear(), s.month - 1, s.day);
    if (date.getTime() < now.getTime() - 14 * 86400000) {
      date = new Date(now.getFullYear() + 1, s.month - 1, s.day);
    }
    return { ...s, date };
  })
    .sort((a, b) => a.date.getTime() - b.date.getTime())
    .slice(0, 3);
}

export default function SeasonalStrip() {
  const [busy, setBusy] = useState<string>("");
  const [done, setDone] = useState<string>("");
  const [error, setError] = useState("");
  const seasons = nextSeasons();

  async function generate(name: string, theme: string) {
    if (busy) return;
    setBusy(name);
    setError("");
    setDone("");
    try {
      const res = await fetch("/api/generate/calendar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          goal: "holiday",
          platforms: ["Instagram", "Facebook", "Google Business Profile"],
          days: 7,
          notes: `${name} season: ${theme}. Build anticipation, remind clients to book early before chairs fill.`,
        }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setError(data?.message || "Something went wrong. Try again.");
        return;
      }
      setDone(name);
    } catch {
      setError("Network error. Check your connection and try again.");
    } finally {
      setBusy("");
    }
  }

  return (
    <section className="card mb-8 p-5 sm:p-6" aria-label="Seasonal campaigns">
      <p className="eyebrow">Booked-out seasons start early</p>
      <h2 className="mt-1 text-xl font-semibold tracking-tight">
        One-tap seasonal week
      </h2>
      <p className="mt-1 text-sm text-muted">
        The next money seasons for nail salons. One tap writes a 7-post week
        that gets clients booking before your chairs fill.
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        {seasons.map((s) => (
          <button
            key={s.name}
            type="button"
            disabled={Boolean(busy)}
            onClick={() => void generate(s.name, s.theme)}
            className="btn-secondary disabled:cursor-not-allowed disabled:opacity-50"
          >
            {busy === s.name
              ? "Writing…"
              : `${s.name} · ${s.date.toLocaleDateString("en-US", { month: "short", day: "numeric" })}`}
          </button>
        ))}
      </div>
      {done && (
        <p className="mt-3 text-sm text-ink" role="status">
          Your {done} week is ready in the{" "}
          <Link href="/app/library" className="font-semibold underline">
            Library
          </Link>
          .
        </p>
      )}
      {error && (
        <p className="mt-2 text-sm text-rose-dark" role="alert">
          {error}
        </p>
      )}
    </section>
  );
}
