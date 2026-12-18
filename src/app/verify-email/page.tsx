"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { LogoMark } from "@/components/icons";

function VerifyInner() {
  const params = useSearchParams();
  const token = params.get("token") ?? "";
  const [state, setState] = useState<"working" | "done" | "error">("working");
  const [message, setMessage] = useState("");
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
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
          message?: string;
        } | null;
        setMessage(data?.message || "This verification link is invalid or expired.");
        setState("error");
      })
      .catch(() => {
        setMessage("Network error. Please try the link again.");
        setState("error");
      });
  }, [token]);

  return (
    <main className="flex min-h-dvh items-center justify-center px-4 py-12">
      <div className="w-full max-w-md text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-plum via-[#5c2a47] to-rose text-white shadow-md">
          <LogoMark className="h-8 w-8" />
        </span>
        <h1 className="mt-6 font-display text-3xl font-semibold tracking-tight">
          {state === "done"
            ? "Email verified"
            : state === "error"
              ? "Link not valid"
              : "Verifying your email…"}
        </h1>
        <p className="mt-3 text-sm text-muted" role="status">
          {state === "done"
            ? "Live AI writing is unlocked for your salon. Welcome to NailMuse."
            : state === "error"
              ? message
              : "One moment while we confirm your address."}
        </p>
        {state !== "working" && (
          <Link href="/app" className="btn-primary mt-8 px-6 py-3">
            Open NailMuse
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
