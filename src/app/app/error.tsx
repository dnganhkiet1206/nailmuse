"use client";

import Link from "next/link";
import { useEffect } from "react";
import { useLocale } from "@/components/LocaleProvider";
import { getErrorsDictionary } from "@/lib/messages/errors";

export default function AppError({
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
    <div className="card flex flex-col items-center px-6 py-14 text-center">
      <span className="pill-rose">{t.appError.eyebrow}</span>
      <h1 className="mt-4 text-3xl font-semibold tracking-tight">
        {t.appError.title}
      </h1>
      <p className="mt-2 max-w-md text-sm text-muted">{t.appError.body}</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <button type="button" onClick={() => retry()} className="btn-primary">
          {t.appError.retry}
        </button>
        <Link href="/app" className="btn-secondary">
          {t.appError.back}
        </Link>
      </div>
    </div>
  );
}
