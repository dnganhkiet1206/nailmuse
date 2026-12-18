"use client";

import Link from "next/link";
import { useEffect } from "react";
import { BrandMark } from "@/components/AppShell";

export default function RootError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-cream px-4 text-center text-ink">
      <Link href="/" className="inline-flex">
        <BrandMark />
      </Link>
      <p className="eyebrow mt-10">Something went wrong</p>
      <h1 className="mt-2 max-w-xl font-display text-3xl font-semibold tracking-tight sm:text-4xl">
        We hit a snag on our side
      </h1>
      <p className="mt-3 max-w-md text-sm text-muted">
        Your salon data is safe. Try again — if it keeps happening, go back home
        and reload the page.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <button type="button" onClick={() => retry()} className="btn-primary">
          Try again
        </button>
        <Link href="/" className="btn-secondary">
          Back to home
        </Link>
      </div>
    </div>
  );
}
