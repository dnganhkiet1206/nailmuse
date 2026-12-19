"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { LogoMark } from "@/components/icons";
import LocaleSwitch from "@/components/LocaleSwitch";
import { useLocale } from "@/components/LocaleProvider";
import { apiErrorText } from "@/lib/messages/common";
import { getAuthDictionary } from "@/lib/messages/auth";

function VerifyInner() {
  const params = useSearchParams();
  const token = params.get("token") ?? "";
  const { locale } = useLocale();
  const t = getAuthDictionary(locale);
  const [state, setState] = useState<"working" | "done" | "error">(
    token ? "working" : "error",
  );
  const [errorData, setErrorData] = useState<{
    error?: string;
    message?: string;
  } | null>(null);
  const [networkError, setNetworkError] = useState(false);
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    // Opening /verify-email without a link shows the fallback message below
    // instead of calling the API.
    if (!token) return;
    fetch("/api/auth/verify-email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token }),
    })
      .then(async (res) => {
        if (res.ok) {
          setState("done");
          return;
        }
        const data = (await res.json().catch(() => null)) as {
          error?: string;
          message?: string;
        } | null;
        setErrorData(data);
        setState("error");
      })
      .catch(() => {
        setNetworkError(true);
        setState("error");
      });
  }, [token]);

  const message = networkError
    ? t.verify.networkError
    : apiErrorText(locale, errorData, t.verify.invalidFallback);

  return (
    <main className="relative flex min-h-dvh items-center justify-center px-4 py-12">
      <div className="absolute right-4 top-4 z-20">
        <LocaleSwitch />
      </div>
      <div className="w-full max-w-md text-center">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-plum text-white">
          <LogoMark className="h-6 w-6" />
        </span>
        <h1 className="mt-6 font-display text-3xl font-semibold tracking-tight">
          {state === "done"
            ? t.verify.titleDone
            : state === "error"
              ? t.verify.titleError
              : t.verify.titleWorking}
        </h1>
        <p className="mt-3 text-sm text-muted" role="status">
          {state === "done"
            ? t.verify.done
            : state === "error"
              ? message
              : t.verify.working}
        </p>
        {state !== "working" && (
          <Link href="/app" className="btn-primary mt-8 px-6 py-3">
            {t.verify.openApp}
          </Link>
        )}
      </div>
    </main>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense>
      <VerifyInner />
    </Suspense>
  );
}
