"use client";

import { useEffect } from "react";
import { persistLocaleCookie } from "./LocaleProvider";
import type { Locale } from "@/lib/i18n";

/**
 * Landing pages resolve their locale from ?lang= or Accept-Language, which
 * the root layout cannot see. Sync <html lang>, persist the choice for the
 * app, and let LocaleProvider take over on in-app navigation.
 */
export default function HtmlLang({ lang }: { lang: Locale }) {
  useEffect(() => {
    document.documentElement.lang = lang;
    persistLocaleCookie(lang);
  }, [lang]);
  return null;
}
