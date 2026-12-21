"use client";

import { useState } from "react";

export default function WaitlistForm({ vi }: { vi: boolean }) {
  const [email, setEmail] = useState("");
  const [salonName, setSalonName] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState<"idle" | "busy" | "done" | "error">("idle");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (state === "busy") return;
    setState("busy");
    try {
      const res = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, salonName, city, website: "" }),
      });
      setState(res.ok ? "done" : "error");
    } catch {
      setState("error");
    }
  }

  if (state === "done") {
    return (
      <p role="status" className="rounded-xl bg-blush/60 px-4 py-3 text-sm font-semibold text-plum">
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
      <input type="hidden" value={city} onChange={(e) => setCity(e.target.value)} />
      <button type="submit" disabled={state === "busy"} className="btn-primary">
        {state === "busy"
          ? vi ? "Đang gửi…" : "Joining…"
          : vi ? "Giữ chỗ dùng thử" : "Reserve my trial"}
      </button>
      {state === "error" && (
        <p role="alert" className="text-sm text-rose-dark sm:col-span-3">
          {vi ? "Email chưa hợp lệ, thử lại nhé." : "That email looks invalid — try again."}
        </p>
      )}
    </form>
  );
}
