"use client";

import { useEffect } from "react";
import "./globals.css";

export default function GlobalError({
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
    <html lang="en">
      <body className="flex min-h-dvh items-center justify-center bg-[#160d12] px-4 text-center text-white antialiased">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-rose-dark">
            Polisha AI
          </p>
          <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight">
            Something went wrong
          </h1>
          <p className="mx-auto mt-3 max-w-md text-sm text-white/70">
            Polisha AI ran into an unexpected problem. Your data is safe — please
            try again.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => retry()}
              className="btn-primary"
            >
              Try again
            </button>
            {/* global-error replaces the root layout, so a full-page <a> is safer than <Link>. */}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a href="/" className="btn-secondary">
              Back to home
            </a>
          </div>
        </div>
      </body>
    </html>
  );
}
