"use client";

import { useState } from "react";

export default function WaitlistForm({ vi }: { vi: boolean }) {
  const [email, setEmail] = useState("");
  const [salonName, setSalonName] = useState("");
  const [state, setState] = useState<"idle" | "busy" | "done" | "error">("idle");
  const [errMsg, setErrMsg] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (state === "busy") return;
    setState("busy");
    try {
      const res = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, salonName, website: "" }),
      });
      if (res.ok) { setState("done"); return; }
      const d = await res.json().catch(() => null);
      setErrMsg(
        d?.error === "rate_limited"
          ? vi ? "Gửi hơi nhanh, chờ một phút rồi thử lại nhé." : "Too many tries — wait a minute and retry."
          : d?.error === "disposable_email"
            ? vi ? "Hãy dùng email thật của tiệm nhé." : "Please use your salon's real email."
            : vi ? "Email chưa hợp lệ, thử lại nhé." : "That email looks invalid — try again.",
      );
      setState("error");
    } catch {
      setErrMsg(vi ? "Mất kết nối, thử lại nhé." : "Connection lost — try again.");
      setState("error");
    }
  }

  if (state === "done") {
    return (
      <p role="status" className="rounded-xl bg-blush/60 px-4 py-3 text-sm font-semibold text-ink">
        {vi
          ? "Đã ghi danh. Tụi mình sẽ email khi mở đợt dùng thử cho tiệm của bạn."
          : "You're on the list. We'll email you when your salon's trial spot opens."}
      </p>
    );
  }
  return (
    <form onSubmit={submit} className="grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
      <label className="sr-only" htmlFor="wl-email">Email</label>
      <input id="wl-email" type="email" required value={email}
        onChange={(e) => setEmail(e.target.value)} className="input"
        placeholder={vi ? "Email của bạn" : "Your email"} autoComplete="email" />
      <label className="sr-only" htmlFor="wl-salon">
        {vi ? "Tên tiệm và thành phố" : "Salon name and city"}
      </label>
      <input id="wl-salon" type="text" value={salonName}
        onChange={(e) => setSalonName(e.target.value)} className="input"
        placeholder={vi ? "Tên tiệm (không bắt buộc)" : "Salon name (optional)"} />
      <button type="submit" disabled={state === "busy"} className="btn-primary">
        {state === "busy"
          ? vi ? "Đang gửi…" : "Joining…"
          : vi ? "Giữ chỗ dùng thử" : "Reserve my trial"}
      </button>
      {state === "error" && (
        <p role="alert" className="text-sm text-rose-dark sm:col-span-3">
          {errMsg}
        </p>
      )}
    </form>
  );
}
