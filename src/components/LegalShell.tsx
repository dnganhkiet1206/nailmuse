import Link from "next/link";
import type { ReactNode } from "react";
import { BrandMark } from "./AppShell";
import { getRequestLocale } from "@/lib/locale.server";
import { getLegalDictionary } from "@/lib/messages/legal";

export default async function LegalShell({
  title,
  updated,
  children,
}: {
  title: string;
  updated?: string;
  children: ReactNode;
}) {
  const locale = await getRequestLocale();
  const t = getLegalDictionary(locale);
  const updatedText = updated ?? t.updatedDefault;
  return (
    <div className="min-h-dvh app-dark text-ink">
      <header className="border-b border-line app-dark/85">
        <div className="mx-auto flex h-16 max-w-3xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="inline-flex">
            <BrandMark />
          </Link>
          <Link
            href="/"
            className="inline-flex min-h-9 items-center text-sm font-medium text-muted transition hover:text-ink"
          >
            {t.backHome}
          </Link>
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
        <p className="eyebrow">{t.eyebrow}</p>
        <h1 className="mt-2 font-display text-4xl font-semibold tracking-tight">
          {title}
        </h1>
        <p className="mt-2 text-sm text-muted">{t.lastUpdated(updatedText)}</p>
        <div className="mt-5 rounded-2xl border border-rose/30 bg-blush/40 px-4 py-3 text-xs leading-relaxed text-ink">
          <strong>{t.templateNoticeLead}</strong> {t.templateNotice}
        </div>
        {locale === "vi" && (
          <p
            lang="vi"
            className="mt-3 rounded-2xl border border-line bg-white px-4 py-3 text-xs leading-relaxed text-muted"
          >
            {t.viNote}
          </p>
        )}
        <div className="mt-9 space-y-8 text-sm leading-relaxed text-muted [&_h2]:font-display [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:text-ink [&_li]:mt-1.5 [&_p]:mt-2 [&_strong]:font-semibold [&_strong]:text-white [&_ul]:mt-2 [&_ul]:list-disc [&_ul]:space-y-1 [&_ul]:pl-5">
          {children}
        </div>
        <div className="mt-12 border-t border-line pt-6 text-sm text-muted">
          {t.seeAlso}{" "}
          <Link href="/terms" className="font-medium text-rose-dark underline">
            {t.terms}
          </Link>{" "}
          ·{" "}
          <Link href="/privacy" className="font-medium text-rose-dark underline">
            {t.privacy}
          </Link>
        </div>
      </main>
    </div>
  );
}
