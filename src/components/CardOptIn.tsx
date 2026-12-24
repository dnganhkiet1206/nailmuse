"use client";

import { useState } from "react";
import { useLocale } from "./LocaleProvider";

/**
 * Push / nearby-perk opt-ins on the points card. Both start unchecked
 * and are separate permissions. Saving records consent in the ledger
 * only — push is not configured yet (no provider) and location is
 * never collected or tracked; the copy says exactly that.
 */
export default function CardOptIn({
  token,
  initialPush,
  initialLocation,
}: {
  token: string;
  initialPush: boolean;
  initialLocation: boolean;
}) {
  const { locale } = useLocale();
  const vi = locale === "vi";
  const [push, setPush] = useState(initialPush);
  const [location, setLocation] = useState(initialLocation);
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function save() {
    if (busy) return;
    setBusy(true);
    setError("");
    setSaved(false);
    try {
      const res = await fetch(`/api/card/${token}/opt-in`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ push, locationPerks: location }),
      });
      const json = (await res.json().catch(() => ({}))) as {
        pushOptIn?: boolean;
        locationOptIn?: boolean;
      };
      if (!res.ok) throw new Error("save");
      setPush(Boolean(json.pushOptIn));
      setLocation(Boolean(json.locationOptIn));
      setSaved(true);
    } catch {
      setError(vi ? "Chưa lưu được. Thử lại nhé." : "Could not save. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="card p-5" aria-label={vi ? "Thông báo" : "Reminders"}>
      <h2 className="text-base font-semibold">
        {vi ? "Nhắc điểm & giờ vắng" : "Points & quiet-hour reminders"}
      </h2>
      <label className="mt-3 flex cursor-pointer items-start gap-3 text-sm leading-relaxed">
        <input
          type="checkbox"
          checked={push}
          onChange={(e) => { setPush(e.target.checked); setSaved(false); }}
          className="mt-1 h-5 w-5 shrink-0 accent-[#c9a45c]"
        />
        <span>
          {vi
            ? "Đồng ý nhận thông báo đẩy khi tiệm bật tính năng này (nhân đôi điểm, perk sắp hết hạn)."
            : "Yes, send me push reminders when the salon turns them on (double points, a reward waiting)."}
        </span>
      </label>
      <label className="mt-3 flex cursor-pointer items-start gap-3 text-sm leading-relaxed">
        <input
          type="checkbox"
          checked={location}
          onChange={(e) => { setLocation(e.target.checked); setSaved(false); }}
          className="mt-1 h-5 w-5 shrink-0 accent-[#c9a45c]"
        />
        <span>
          {vi
            ? "Đồng ý nhận perk khi ở gần tiệm nếu tiệm bật tính năng này sau này."
            : "Yes, let me know about small perks when I'm near the salon, if the salon enables that later."}
        </span>
      </label>
      <p className="mt-3 text-xs opacity-80">
        {vi
          ? "Nói thật: thông báo đẩy chưa bật (chưa có nhà cung cấp) và vị trí của bạn không được thu thập hay theo dõi. Tick ở đây chỉ ghi lại lựa chọn của bạn cho khi tiệm bật — bỏ tick bất cứ lúc nào."
          : "Honestly: push reminders are not turned on yet (no provider configured) and your location is not collected or tracked. Ticking a box only records your choice for when the salon enables it — untick anytime."}
      </p>
      <button type="button" onClick={() => void save()} disabled={busy} className="btn-primary mt-4 w-full">
        {busy
          ? vi ? "Đang lưu…" : "Saving…"
          : saved
            ? vi ? "Đã lưu lựa chọn" : "Choices saved"
            : vi ? "Lưu lựa chọn" : "Save my choices"}
      </button>
      {error && (
        <p role="alert" className="mt-2 text-sm text-[#f0a8b8]">{error}</p>
      )}
    </section>
  );
}
