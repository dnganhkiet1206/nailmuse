"use client";

import Link from "next/link";
import { useEffect } from "react";
import { BrandMark } from "@/components/AppShell";
import { useLocale } from "@/components/LocaleProvider";
import { getErrorsDictionary } from "@/lib/messages/errors";

export default function RootError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  const { locale } = useLocale();
  const t = getErrorsDictionary(locale);
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center noir-rays text-white px-4 text-center text-ink">
      <Link href="/" className="inline-flex">
        <BrandMark light />
      </Link>
      <p className="eyebrow mt-10">{t.rootError.eyebrow}</p>
      <h1 className="mt-2 max-w-xl font-display text-3xl font-semibold tracking-tight sm:text-4xl">
        {t.rootError.title}
      </h1>
      <p className="mt-3 max-w-md text-sm text-white/70">{t.rootError.body}</p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <button type="button" onClick={() => retry()} className="btn-primary">
          {t.rootError.retry}
        </button>
        <Link href="/" className="btn-secondary">
          {t.rootError.home}
        </Link>
      </div>
    </div>
  );
}
