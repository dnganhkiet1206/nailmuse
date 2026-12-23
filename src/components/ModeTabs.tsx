"use client";

import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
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
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  // APG tabs pattern: roving tabindex + Arrow/Home/End, kích hoạt ngay
  // khi di chuyển (automatic activation) như click chuột.
  function onTabKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let next: number | null = null;
    if (event.key === "ArrowRight") next = (index + 1) % modes.length;
    else if (event.key === "ArrowLeft") next = (index - 1 + modes.length) % modes.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = modes.length - 1;
    if (next === null) return;
    event.preventDefault();
    setActive(modes[next].id);
    tabRefs.current[next]?.focus();
  }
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
        {modes.map((mode, index) => (
          <button
            key={mode.id}
            ref={(el) => {
              tabRefs.current[index] = el;
            }}
            id={`${uid}-tab-${mode.id}`}
            type="button"
            role="tab"
            aria-selected={mode.id === current.id}
            aria-controls={`${uid}-panel-${mode.id}`}
            tabIndex={mode.id === current.id ? 0 : -1}
            onKeyDown={(event) => onTabKeyDown(event, index)}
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
      <div
        key={current.id}
        id={`${uid}-panel-${current.id}`}
        role="tabpanel"
        aria-labelledby={`${uid}-tab-${current.id}`}
        className="anim-panel"
      >
        {current.content}
      </div>
    </div>
  );
}
