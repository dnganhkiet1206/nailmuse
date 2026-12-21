"use client";

import { useState } from "react";
import Link from "next/link";
import { useLocale } from "./LocaleProvider";
import { apiErrorText } from "@/lib/messages/common";
import { nextSeasons } from "@/lib/seasons";
import { getSeasonalDictionary } from "@/lib/messages/seasonal";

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
