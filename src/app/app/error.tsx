"use client";

import Link from "next/link";
import { useEffect } from "react";

export default function AppError({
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
    <div className="card flex flex-col items-center px-6 py-14 text-center">
      <span className="pill-rose">Something went wrong</span>
      <h1 className="mt-4 font-display text-3xl font-semibold tracking-tight">
        That page hit a snag
      </h1>
      <p className="mt-2 max-w-md text-sm text-muted">
        Your saved content is safe. Try loading the page again — if it keeps
        failing, head back to the overview.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <button type="button" onClick={() => retry()} className="btn-primary">
          Try again
        </button>
        <Link href="/app" className="btn-secondary">
          Back to overview
        </Link>
      </div>
    </div>
  );
}
