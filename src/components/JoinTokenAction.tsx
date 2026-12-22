"use client";

import { useState } from "react";
import { useLocale } from "./LocaleProvider";
import { getJoinDictionary } from "@/lib/messages/join";

export default function JoinTokenAction({
  mode,
  token,
}: {
  mode: "confirm" | "unsubscribe";
  token: string;
}) {
  const { locale } = useLocale();
  const dict = getJoinDictionary(locale);
  const t = mode === "confirm" ? dict.confirm : dict.unsubscribe;
  const [state, setState] = useState<"idle" | "busy" | "done" | "invalid">("idle");
  const [code, setCode] = useState("");
  const [percent, setPercent] = useState(0);

  async function act() {
    if (state === "busy") return;
    setState("busy");
    try {
      const res = await fetch(`/api/join/${mode}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token }),
      });
      const json = (await res.json().catch(() => ({}))) as {
        discountCode?: string;
        discountPercent?: number;
      };
      if (!res.ok) {
        setState("invalid");
        return;
      }
      setCode(json.discountCode ?? "");
      setPercent(json.discountPercent ?? 0);
      setState("done");
    } catch {
      setState("invalid");
    }
  }

  return (
    <div className="card anim-panel p-6 text-center">
      <h1 className="text-xl font-semibold">{t.title}</h1>
      {state === "done" ? (
        <>
          <p className="mt-2 text-sm opacity-80">
            {mode === "confirm" ? dict.confirm.doneBody(percent) : dict.unsubscribe.done}
          </p>
          {code && (
            <p className="mt-4 text-2xl font-bold tracking-widest text-[#e8c987]">{code}</p>
          )}
        </>
      ) : state === "invalid" ? (
        <p role="alert" className="mt-2 text-sm text-[#f0a8b8]">
          {t.invalid}
        </p>
      ) : (
        <>
          <p className="mt-2 text-sm opacity-80">{t.body}</p>
          <button
            type="button"
            onClick={act}
            disabled={state === "busy" || !token}
            className="btn-primary mt-5 w-full"
          >
            {t.button}
          </button>
        </>
      )}
    </div>
  );
}
