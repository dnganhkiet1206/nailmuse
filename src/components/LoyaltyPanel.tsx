"use client";

import { useState } from "react";
import ChoiceChips from "@/components/ChoiceChips";
import { useLocale } from "./LocaleProvider";
import { useTicketSplit } from "./useTicketSplit";
import { perkMarginWarning } from "@/lib/januaryRescue";
import { doubleDaysLabel, type LoyaltySettings } from "@/lib/loyalty";
import { LOW_COST_PERKS } from "@/lib/marginGuard";

const DAY_ORDER = [1, 2, 3, 4, 5, 6, 0]; // Mon..Sun
const DAY_LABELS = {
  en: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
  vi: ["CN", "T2", "T3", "T4", "T5", "T6", "T7"],
} as const;

/**
 * Owner loyalty setup, merged into Rebook next to the join QR: one tap
 * to turn on with safe defaults (1 point/visit, 8 points = free accent
 * nail, double Tue–Thu before noon). A %-off perk triggers the margin
 * warning with real numbers — the owner absorbs the whole discount
 * while techs are paid on full price — and needs explicit confirmation
 * (enforced again on the server).
 */
export default function LoyaltyPanel({
  initialSettings,
  onChange,
}: {
  initialSettings: LoyaltySettings;
  onChange?: (settings: LoyaltySettings) => void;
}) {
  const { locale } = useLocale();
  const vi = locale === "vi";
  const [settings, setSettings] = useState(initialSettings);
  const [perkDraft, setPerkDraft] = useState(initialSettings.rewardPerk);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [pendingMargin, setPendingMargin] = useState<Partial<LoyaltySettings> | null>(null);
  const { ticket, techPercent } = useTicketSplit();

  const warning = perkMarginWarning(perkDraft, ticket || 50, techPercent);

  async function save(patch: Partial<LoyaltySettings>, confirmMarginRisk = false) {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/profile/loyalty", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...patch, confirmMarginRisk }),
      });
      const json = (await res.json().catch(() => ({}))) as {
        settings?: LoyaltySettings;
        error?: string;
        message?: string;
      };
      if (!res.ok || !json.settings) {
        if (json.error === "margin_confirmation_required") {
          setPendingMargin(patch);
          setError(json.message ?? "");
        } else {
          setError(json.message ?? (vi ? "Chưa lưu được. Thử lại nhé." : "Could not save. Please try again."));
        }
        return;
      }
      setSettings(json.settings);
      setPerkDraft(json.settings.rewardPerk);
      setPendingMargin(null);
      onChange?.(json.settings);
    } catch {
      setError(vi ? "Chưa lưu được. Thử lại nhé." : "Could not save. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  const chip = (active: boolean) =>
    `min-h-11 rounded-full border px-3.5 text-sm font-semibold transition active:scale-[0.98] disabled:opacity-50 ${
      active ? "border-gold bg-gold/20" : "border-line bg-white"
    }`;

  return (
    <section className="card mb-6 p-5" aria-label={vi ? "Thẻ điểm khách quay lại" : "Loyalty points card"}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="max-w-xl">
          <h2 className="text-lg font-semibold">
            {vi ? "Thẻ điểm — lý do khách quay lại" : "Points card — a reason to come back"}
          </h2>
          <p className="mt-1 text-sm text-[#d8c9bd]">
            {vi
              ? "Tiệm nào cũng đẹp, khách cần lý do quay lại đúng tiệm bạn. Khách quét QR tham gia nhận thẻ điểm trong điện thoại; bạn cộng điểm 1 chạm ở danh sách dưới. Giờ vắng nhân đôi điểm thay giảm giá — giảm % thì chủ chịu toàn bộ, thợ ăn giá gốc."
              : "Every salon nearby is beautiful — clients need a reason to return to yours. They scan your join QR and get a points card on their phone; you add points in one tap below. Quiet hours double points instead of discounts — with a % off you absorb it all while your tech is paid on full price."}
          </p>
        </div>
        <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold">
          <input
            type="checkbox"
            checked={settings.enabled}
            disabled={busy}
            onChange={(e) => void save({ enabled: e.target.checked })}
            className="h-5 w-5 accent-[#c9a45c]"
          />
          {vi ? "Bật thẻ điểm" : "Points card on"}
        </label>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-medium">{vi ? "Điểm mỗi lần ghé" : "Points per visit"}</span>
            {[1, 2, 5].map((n) => (
              <button key={n} type="button" disabled={busy} aria-pressed={settings.pointsPerVisit === n}
                onClick={() => void save({ pointsPerVisit: n })} className={chip(settings.pointsPerVisit === n)}>
                {n}
              </button>
            ))}
            <span className="ml-2 text-sm font-medium">{vi ? "Đủ điểm đổi perk" : "Points to reward"}</span>
            {[5, 8, 10].map((n) => (
              <button key={n} type="button" disabled={busy} aria-pressed={settings.rewardThreshold === n}
                onClick={() => void save({ rewardThreshold: n })} className={chip(settings.rewardThreshold === n)}>
                {n}
              </button>
            ))}
          </div>

          <div>
            <ChoiceChips
              label={vi ? "Perk khi đủ điểm (ưu tiên chi phí thấp)" : "Reward perk (low-cost wins)"}
              value={perkDraft}
              onChange={(value) => { setPerkDraft(value); setPendingMargin(null); void save({ rewardPerk: value }); }}
              options={LOW_COST_PERKS.map((perk) => ({
                value: perk.en,
                label: vi ? perk.vi : perk.en,
              }))}
            />
            <details className="mt-2">
              <summary className="flex min-h-11 cursor-pointer list-none items-center text-sm font-semibold">
                {vi ? "Perk khác (gõ tay)" : "Different perk (type it)"}
              </summary>
              <label className="label" htmlFor="loyalty-perk">
                {vi ? "Perk khi đủ điểm" : "Reward perk"}
              </label>
              <div className="flex gap-2">
                <input
                  id="loyalty-perk"
                  className="input flex-1"
                  value={perkDraft}
                  maxLength={80}
                  onChange={(e) => { setPerkDraft(e.target.value); setPendingMargin(null); }}
                />
                <button type="button" disabled={busy || perkDraft.trim() === settings.rewardPerk}
                  onClick={() => void save({ rewardPerk: perkDraft.trim() })}
                  className="btn-secondary shrink-0 disabled:opacity-50">
                  {vi ? "Lưu perk" : "Save perk"}
                </button>
              </div>
            </details>
            {warning && (
              <div className="mt-3 rounded-2xl border border-rose/40 bg-blush/60 p-3 text-sm" role="alert">
                <p className="font-semibold">
                  {vi
                    ? `Perk này là giảm ${warning.discountPercent}%: chủ chỉ giữ $${warning.ownerKeeps.toFixed(2)} (${warning.ownerKeepsPercent}% giá gốc) vì thợ ăn giá gốc. Perk chi phí thấp giữ nguyên phần của chủ.`
                    : `This perk is ${warning.discountPercent}% off: you keep only $${warning.ownerKeeps.toFixed(2)} (${warning.ownerKeepsPercent}% of full price) because your tech is paid on full price. A low-cost perk keeps your share whole.`}
                </p>
                {pendingMargin && (
                  <div className="mt-2 flex flex-wrap gap-2">
                    <button type="button" disabled={busy}
                      onClick={() => void save(pendingMargin, true)}
                      className="btn-secondary btn-sm">
                      {vi ? "Hiểu rồi — vẫn lưu giảm giá này" : "I understand — save this discount anyway"}
                    </button>
                    <button type="button" disabled={busy}
                      onClick={() => { setPendingMargin(null); setPerkDraft(settings.rewardPerk); setError(""); }}
                      className="btn-ghost btn-sm">
                      {vi ? "Huỷ" : "Cancel"}
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="space-y-3">
          <div>
            <span className="text-sm font-medium">
              {vi ? "Nhân đôi điểm ngày vắng, trước" : "Double points on slow days, before"}
            </span>
            <ChoiceChips
              label={vi ? "Giờ kết thúc nhân đôi" : "Double-points end hour"}
              value={String(settings.doubleUntilHour)}
              onChange={(value) => void save({ doubleUntilHour: Number(value) })}
              options={[
                { value: "0", label: vi ? "Tắt nhân đôi" : "No doubling" },
                ...[10, 11, 12, 13, 14].map((h) => ({
                  value: String(h),
                  label: h === 12 ? "12pm" : h < 12 ? `${h}am` : `${h - 12}pm`,
                })),
              ]}
            />
            <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label={vi ? "Ngày nhân đôi" : "Double-points days"}>
              {DAY_ORDER.map((day) => {
                const active = settings.doubleDays.includes(day);
                return (
                  <button key={day} type="button" disabled={busy} aria-pressed={active}
                    onClick={() => void save({
                      doubleDays: active
                        ? settings.doubleDays.filter((d) => d !== day)
                        : [...settings.doubleDays, day],
                    })}
                    className={chip(active)}>
                    {DAY_LABELS[vi ? "vi" : "en"][day]}
                  </button>
                );
              })}
            </div>
            <p className="mt-2 text-xs text-[#d8c9bd]">
              {settings.doubleDays.length > 0 && settings.doubleUntilHour > 0
                ? vi
                  ? `Khách ghé ${doubleDaysLabel(settings.doubleDays, "vi")} trước ${settings.doubleUntilHour}h được gấp đôi điểm — lấp ghế vắng bằng điểm, không bằng giảm giá chủ chịu.`
                  : `Visits ${doubleDaysLabel(settings.doubleDays)} before ${settings.doubleUntilHour === 12 ? "12pm" : `${settings.doubleUntilHour}h`} earn double — fill quiet chairs with points, not discounts you absorb.`
                : vi
                  ? "Đang tắt nhân đôi. Bật lại cho khung vắng Tue–Thu trước 12h để kéo khách vào giờ trống."
                  : "Doubling is off. Turn it on for Tue–Thu before 12pm to pull clients into empty chairs."}
            </p>
          </div>
          <p className="rounded-2xl border border-line p-3 text-xs leading-relaxed text-[#e6d9ce]">
            {vi
              ? "Thông báo đẩy & perk theo vị trí: chưa bật (chưa có nhà cung cấp/VAPID) và không theo dõi vị trí khách. Khách tick đồng ý trên thẻ điểm thì lựa chọn được ghi vào sổ consent để bật sau — không hứa push miễn phí. Điểm không phải tiền: không cọc, không gift card, không gói trả trước."
              : "Push reminders & nearby perks: not turned on yet (no provider/VAPID) and client location is never tracked. When a client opts in on her card, the choice is recorded in the consent ledger for later — no free-push promises. Points are not money: no deposits, gift cards or prepaid packages."}
          </p>
        </div>
      </div>

      {error && !pendingMargin && (
        <p role="alert" className="mt-3 text-sm text-[#f0a8b8]">{error}</p>
      )}
    </section>
  );
}
