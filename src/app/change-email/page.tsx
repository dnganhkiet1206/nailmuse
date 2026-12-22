"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { LogoMark } from "@/components/icons";
import LocaleSwitch from "@/components/LocaleSwitch";
import { useLocale } from "@/components/LocaleProvider";
import { apiErrorText } from "@/lib/messages/common";
import { getAuthDictionary } from "@/lib/messages/auth";

/**
 * Display-only decode of the signed token's payload so the owner sees
 * which address they are confirming. The server re-verifies the
 * signature, expiry and single-use row before anything changes.
 */
function emailFromToken(token: string): string {
  try {
    const payloadPart = token.split(".")[1] || "";
    const binary = atob(payloadPart.replace(/-/g, "+").replace(/_/g, "/"));
    const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
    const payload = JSON.parse(new TextDecoder().decode(bytes)) as {
      email?: unknown;
    };
    return typeof payload.email === "string" ? payload.email : "";
  } catch {
    return "";
  }
}

function ChangeEmailInner() {
  const params = useSearchParams();
  const { locale } = useLocale();
  const t = getAuthDictionary(locale);
  const [token] = useState(() => params.get("token") ?? "");
  const [state, setState] = useState<"idle" | "working" | "done" | "error">(
    token ? "idle" : "error",
  );
  const [newEmail, setNewEmail] = useState(() => emailFromToken(token));
  const [errorData, setErrorData] = useState<{
    error?: string;
    message?: string;
  } | null>(null);
  const [networkError, setNetworkError] = useState(false);
  const stripped = useRef(false);

  // Keep the token out of the address bar/history once read. Confirmation
  // still requires the button below, so mail scanners that prefetch the
  // link cannot complete the change on their own.
  useEffect(() => {
    if (stripped.current) return;
    stripped.current = true;
    if (token) window.history.replaceState(null, "", "/change-email");
  }, [token]);

  async function confirm() {
    setState("working");
    setNetworkError(false);
    try {
      const res = await fetch("/api/account/email/confirm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token }),
      });
      const data = (await res.json().catch(() => null)) as {
        ok?: boolean;
        email?: string;
        error?: string;
        message?: string;
      } | null;
      if (!res.ok || !data?.ok) {
        setErrorData(data);
        setState("error");
        return;
      }
      if (data.email) setNewEmail(data.email);
      setState("done");
    } catch {
      setNetworkError(true);
      setState("error");
    }
  }

  const errorMessage = networkError
    ? t.changeEmail.networkError
    : apiErrorText(locale, errorData, t.changeEmail.invalidFallback);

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
            ? t.changeEmail.titleDone
            : state === "error"
              ? t.changeEmail.titleError
              : t.changeEmail.title}
        </h1>
        <p className="mt-3 text-sm text-muted" role="status">
          {state === "done"
            ? t.changeEmail.done(newEmail)
            : state === "error"
              ? errorMessage
              : t.changeEmail.body(newEmail)}
        </p>
        {(state === "idle" || state === "working") && (
          <button
            type="button"
            onClick={confirm}
            disabled={state === "working"}
            className="btn-primary mt-8 px-6 py-3"
          >
            {state === "working"
              ? t.changeEmail.confirming
              : t.changeEmail.confirm}
          </button>
        )}
        {state === "done" && (
          <Link href="/login" className="btn-primary mt-8 px-6 py-3">
            {t.changeEmail.logIn}
          </Link>
        )}
        {state === "error" && (
          <Link href="/app/settings" className="btn-primary mt-8 px-6 py-3">
            {t.changeEmail.openSettings}
          </Link>
        )}
      </div>
    </main>
  );
}

export default function ChangeEmailPage() {
  return (
    <Suspense>
      <ChangeEmailInner />
    </Suspense>
  );
}
