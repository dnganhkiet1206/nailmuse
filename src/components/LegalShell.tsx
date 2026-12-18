import Link from "next/link";
import type { ReactNode } from "react";
import { BrandMark } from "./AppShell";

export default function LegalShell({
  title,
  updated = "December 16, 2026",
  children,
}: {
  title: string;
  updated?: string;
  children: ReactNode;
}) {
  return (
    <div className="min-h-screen bg-cream text-ink">
      <header className="border-b border-line bg-cream/85">
        <div className="mx-auto flex h-16 max-w-3xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="inline-flex">
            <BrandMark />
          </Link>
          <Link
            href="/"
            className="text-sm font-medium text-muted transition hover:text-ink"
          >
            ← Back to home
          </Link>
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
        <p className="eyebrow">Legal</p>
        <h1 className="mt-2 font-display text-4xl font-semibold tracking-tight">
          {title}
        </h1>
        <p className="mt-2 text-sm text-muted">Last updated: {updated}</p>
        <div className="mt-5 rounded-2xl border border-rose/30 bg-blush/40 px-4 py-3 text-xs leading-relaxed text-plum">
          <strong>Template notice:</strong> this page is a plain-language
          starting point, not legal advice. Before launching publicly, have a
          qualified attorney review it and replace the placeholders with your
          legal business name, mailing address and contact email.
        </div>
        <div className="mt-9 space-y-8 text-sm leading-relaxed text-muted [&_h2]:font-display [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:text-ink [&_li]:mt-1.5 [&_p]:mt-2 [&_strong]:font-semibold [&_strong]:text-ink [&_ul]:mt-2 [&_ul]:list-disc [&_ul]:space-y-1 [&_ul]:pl-5">
          {children}
        </div>
        <div className="mt-12 border-t border-line pt-6 text-sm text-muted">
          See also:{" "}
          <Link href="/terms" className="font-medium text-rose-dark underline">
            Terms of Service
          </Link>{" "}
          ·{" "}
          <Link href="/privacy" className="font-medium text-rose-dark underline">
            Privacy Policy
          </Link>
        </div>
      </main>
    </div>
  );
}
