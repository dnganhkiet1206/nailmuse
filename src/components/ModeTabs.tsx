"use client";

import { useState, type ReactNode } from "react";
import { useLocale } from "./LocaleProvider";

export interface Mode {
  id: string;
  en: string;
  vi: string;
  content: ReactNode;
}

/** One screen, one primary task: only the active mode is rendered. */
export default function ModeTabs({
  modes,
  labelEn,
  labelVi,
  initialMode,
}: {
  modes: Mode[];
  labelEn: string;
  labelVi: string;
  initialMode?: string;
}) {
  const { locale } = useLocale();
  const [active, setActive] = useState(
    modes.some((m) => m.id === initialMode) ? initialMode : modes[0]?.id,
  );
  const current = modes.find((m) => m.id === active) ?? modes[0];
  return (
    <div className="space-y-6">
      <div
        role="tablist"
        aria-label={locale === "vi" ? labelVi : labelEn}
        className="flex flex-wrap gap-1 rounded-2xl border border-line bg-white p-1.5"
      >
        {modes.map((mode) => (
          <button
            key={mode.id}
            type="button"
            role="tab"
            aria-selected={mode.id === current.id}
            onClick={() => setActive(mode.id)}
            className={`min-h-11 flex-1 whitespace-nowrap rounded-xl px-4 py-2.5 text-sm font-semibold transition duration-150 active:scale-[0.98] ${
              mode.id === current.id
                ? "bg-plum text-white"
                : "text-muted hover:bg-sand hover:text-ink"
            }`}
          >
            {locale === "vi" ? mode.vi : mode.en}
          </button>
        ))}
      </div>
      <div role="tabpanel">{current.content}</div>
    </div>
  );
}
