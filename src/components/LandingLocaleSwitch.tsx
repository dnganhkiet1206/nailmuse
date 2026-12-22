"use client";

import Link from "next/link";
import type { Locale } from "@/lib/i18n";
import { persistLocaleCookie } from "./LocaleProvider";

/**
 * Landing page EN | VI links. `?lang=` keeps the server-rendered Vietnamese
 * page shareable and indexable; the click also saves the cookie so the
 * choice carries into the app.
 */
export default function LandingLocaleSwitch({ locale }: { locale: Locale }) {
  return (
    <nav
      aria-label="Language / Ngôn ngữ"
      className="mr-1 flex items-center rounded-full border border-white/10 bg-white/5 p-1 text-xs font-bold"
    >
      <Link
        href="/?lang=en"
        onClick={() => persistLocaleCookie("en")}
        aria-current={locale === "en" ? "true" : undefined}
        className={
          locale === "en" ? "inline-flex min-h-8 items-center rounded-full bg-gold px-3 py-1.5 text-plum" : "inline-flex min-h-8 items-center rounded-full px-3 py-1.5 text-white/60 transition hover:text-white"
        }
      >
        EN
      </Link>
      <Link
        href="/?lang=vi"
        onClick={() => persistLocaleCookie("vi")}
        aria-current={locale === "vi" ? "true" : undefined}
        className={
          locale === "vi" ? "inline-flex min-h-8 items-center rounded-full bg-gold px-3 py-1.5 text-plum" : "inline-flex min-h-8 items-center rounded-full px-3 py-1.5 text-white/60 transition hover:text-white"
        }
      >
        VI
      </Link>
    </nav>
  );
}
