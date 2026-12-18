"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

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

  async function start() {
    setPending(true);
    setError("");
    try {
      const res = await fetch("/api/auth/demo", { method: "POST" });
      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as {
          message?: string;
        } | null;
        setError(data?.message || "Could not open the demo right now. Please try again.");
        setPending(false);
        return;
      }
      router.push("/app");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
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
