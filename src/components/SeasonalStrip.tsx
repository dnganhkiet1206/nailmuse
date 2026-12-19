"use client";

import { useState } from "react";
import Link from "next/link";
import { useLocale } from "./LocaleProvider";
import { apiErrorText } from "@/lib/messages/common";
import {
  getSeasonalDictionary,
  type SeasonalDictionary,
} from "@/lib/messages/seasonal";

/** US nail-season moments salons actually book around. */
const SEASONS: {
  key: keyof SeasonalDictionary["seasons"];
  name: string;
  month: number;
  day: number;
  theme: string;
}[] = [
  { key: "valentines", name: "Valentine's Day", month: 2, day: 14, theme: "pink/red sets, couples' pedicures, gift cards" },
  { key: "springBreak", name: "Spring break", month: 3, day: 20, theme: "bright colors, vacation-ready sets, pedicure season opening" },
  { key: "mothersDay", name: "Mother's Day", month: 5, day: 10, theme: "mom-and-me appointments, gift cards, soft elegant sets" },
  { key: "prom", name: "Prom & graduation", month: 5, day: 25, theme: "prom sets, group bookings, chrome and French tips" },
  { key: "summer", name: "Summer", month: 6, day: 21, theme: "neon, fruit art, pedicures, sandal season" },
  { key: "backToSchool", name: "Back to school", month: 8, day: 20, theme: "teacher sets, fresh-start colors, student specials" },
  { key: "halloween", name: "Halloween", month: 10, day: 31, theme: "spooky-cute art, black/orange sets, party nails" },
  { key: "thanksgiving", name: "Thanksgiving", month: 11, day: 26, theme: "warm browns, family-photo-ready sets, gratitude posts" },
  { key: "christmas", name: "Christmas & New Year", month: 12, day: 25, theme: "red/gold sets, party nails, gift cards, NYE sparkle" },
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
  const { locale } = useLocale();
  const t = getSeasonalDictionary(locale);
  const [busy, setBusy] = useState<string>("");
  const [done, setDone] = useState<string>("");
  const [error, setError] = useState("");
  const seasons = nextSeasons();

  async function generate(name: string, label: string, theme: string) {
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
        setError(apiErrorText(locale, data, t.errors.fallback));
        return;
      }
      setDone(label);
    } catch {
      setError(t.errors.network);
    } finally {
      setBusy("");
    }
  }

  return (
    <section className="card mb-8 p-5 sm:p-6" aria-label={t.sectionLabel}>
      <p className="eyebrow">{t.eyebrow}</p>
      <h2 className="mt-1 text-xl font-semibold tracking-tight">{t.title}</h2>
      <p className="mt-1 text-sm text-muted">{t.body}</p>
      <div className="mt-4 flex flex-wrap gap-2">
        {seasons.map((s) => {
          const label = t.seasons[s.key] ?? s.name;
          return (
            <button
              key={s.key}
              type="button"
              disabled={Boolean(busy)}
              onClick={() => void generate(s.name, label, s.theme)}
              className="btn-secondary disabled:cursor-not-allowed disabled:opacity-50"
            >
              {busy === s.name
                ? t.writing
                : `${label} · ${s.date.toLocaleDateString("en-US", { month: "short", day: "numeric" })}`}
            </button>
          );
        })}
      </div>
      {done && (
        <p className="mt-3 text-sm text-ink" role="status">
          {t.donePrefix(done)}{" "}
          <Link href="/app/library" className="font-semibold underline">
            {t.libraryLink}
          </Link>
          {t.doneSuffix}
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
