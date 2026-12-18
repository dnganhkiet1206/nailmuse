"use client";

import { useEffect } from "react";

/**
 * The root layout renders <html lang="en"> and cannot see ?lang=vi, so the
 * Vietnamese landing syncs the document language client-side for screen
 * readers and translation tools. Restores "en" on unmount.
 */
export default function HtmlLang({ lang }: { lang: string }) {
  useEffect(() => {
    const previous = document.documentElement.lang;
    document.documentElement.lang = lang;
    return () => {
      document.documentElement.lang = previous;
    };
  }, [lang]);
  return null;
}
