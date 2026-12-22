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
  const activeIndex = Math.max(0, modes.indexOf(current));
  return (
    <div className="space-y-6">
      <div
        role="tablist"
        aria-label={locale === "vi" ? labelVi : labelEn}
        className="relative flex gap-1 rounded-2xl border border-line bg-white p-1.5"
      >
        <span
          aria-hidden="true"
          className="absolute bottom-1.5 left-1.5 top-1.5 rounded-xl bg-gold transition-transform duration-300 ease-[var(--ease-spring)]"
          style={{
            width: `calc((100% - 0.75rem - ${(modes.length - 1) * 0.25}rem) / ${modes.length})`,
            transform: `translateX(calc(${activeIndex * 100}% + ${activeIndex * 0.25}rem))`,
          }}
        />
        {modes.map((mode) => (
          <button
            key={mode.id}
            type="button"
            role="tab"
            aria-selected={mode.id === current.id}
            onClick={() => setActive(mode.id)}
            className={`relative z-10 min-h-11 min-w-0 flex-1 rounded-xl px-2 sm:px-4 py-2.5 text-[13px] leading-tight sm:text-sm font-semibold transition-colors duration-300 active:scale-[0.98] ${
              mode.id === current.id
                ? "bg-gold text-plum"
                : "text-muted hover:text-ink"
            }`}
          >
            {locale === "vi" ? mode.vi : mode.en}
          </button>
        ))}
      </div>
      <div key={current.id} role="tabpanel" className="anim-panel">{current.content}</div>
    </div>
  );
}
