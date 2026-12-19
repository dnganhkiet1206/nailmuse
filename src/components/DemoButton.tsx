"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useLocale } from "./LocaleProvider";
import { apiErrorText, getCommonDictionary } from "@/lib/messages/common";
import { getAuthDictionary } from "@/lib/messages/auth";

export default function DemoButton({
  label = "Try the live demo",
  pendingLabel = "Opening demo…",
  className = "btn-secondary px-6 py-3 text-base",
  errorClassName = "text-xs text-rose-dark",
}: {
  label?: string;
  pendingLabel?: string;
  className?: string;
  errorClassName?: string;
}) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const { locale } = useLocale();
  const t = getAuthDictionary(locale);
  const common = getCommonDictionary(locale);

  async function start() {
    setPending(true);
    setError("");
    try {
      const res = await fetch("/api/auth/demo", { method: "POST" });
      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as {
          error?: string;
          message?: string;
        } | null;
        setError(apiErrorText(locale, data, t.form.demoError));
        setPending(false);
        return;
      }
      router.push("/app");
      router.refresh();
    } catch {
      setError(common.errors.network);
      setPending(false);
    }
  }

  return (
    <span className="inline-flex flex-col items-start gap-1">
      <button type="button" onClick={start} disabled={pending} className={className}>
        {pending ? pendingLabel : label}
      </button>
      {error && (
        <span role="alert" className={errorClassName}>
          {error}
        </span>
      )}
    </span>
  );
}
