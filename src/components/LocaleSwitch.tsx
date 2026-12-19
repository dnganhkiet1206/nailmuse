"use client";

import { useLocale } from "./LocaleProvider";

/**
 * Compact EN | VI segmented switch for the app and auth pages. Saves the
 * choice in a cookie and refreshes server-rendered text immediately.
 */
export default function LocaleSwitch({
  tone = "default",
}: {
  tone?: "default" | "light";
}) {
  const { locale, setLocale } = useLocale();
  const light = tone === "light";
  const idle = light
    ? "text-white/75 hover:text-white"
    : "text-muted hover:text-ink";
  const active = light ? "bg-white text-plum shadow-sm" : "bg-plum text-white shadow-sm";
  const button =
    "min-h-8 min-w-9 rounded-full px-2.5 py-1 text-xs font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose";
  return (
    <div
      role="group"
      aria-label="Language / Ngôn ngữ"
      className={`inline-flex items-center gap-0.5 rounded-full border p-0.5 ${
        light ? "border-white/25" : "border-line bg-white/70"
      }`}
    >
      <button
        type="button"
        onClick={() => setLocale("en")}
        aria-pressed={locale === "en"}
        lang="en"
        className={`${button} ${locale === "en" ? active : idle}`}
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => setLocale("vi")}
        aria-pressed={locale === "vi"}
        lang="vi"
        className={`${button} ${locale === "vi" ? active : idle}`}
      >
        VI
      </button>
    </div>
  );
}
