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
      className="mr-1 flex items-center gap-1 text-sm font-medium"
    >
      <Link
        href="/?lang=en"
        onClick={() => persistLocaleCookie("en")}
        aria-current={locale === "en" ? "true" : undefined}
        className={
          locale === "en" ? "text-ink" : "text-muted transition hover:text-ink"
        }
      >
        EN
      </Link>
      <span aria-hidden="true" className="text-muted">
        |
      </span>
      <Link
        href="/?lang=vi"
        onClick={() => persistLocaleCookie("vi")}
        aria-current={locale === "vi" ? "true" : undefined}
        className={
          locale === "vi" ? "text-ink" : "text-muted transition hover:text-ink"
        }
      >
        VI
      </Link>
    </nav>
  );
}
