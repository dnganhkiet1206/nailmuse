"use client";

import { useState } from "react";
import ChoiceChips from "@/components/ChoiceChips";
import CopyButton from "./CopyButton";
import { useLocale } from "./LocaleProvider";
import {
  ATTRIBUTION_SOURCES,
  type PresentedCampaignLink,
} from "@/lib/attribution";

const money = (cents: number) =>
  `$${(cents / 100).toLocaleString("en-US", { maximumFractionDigits: 0 })}`;

const SOURCE_LABEL: Record<string, { en: string; vi: string }> = {
  instagram: { en: "Instagram", vi: "Instagram" },
  facebook: { en: "Facebook", vi: "Facebook" },
  google: { en: "Google", vi: "Google" },
  sms: { en: "SMS", vi: "SMS" },
  email: { en: "Email", vi: "Email" },
  in_salon: { en: "In salon / QR", vi: "Tại tiệm / QR" },
  other: { en: "Other", vi: "Khác" },
};

/**
 * Attribution trung thực: mỗi số gắn nhãn nguồn — lượt bấm (hệ thống quan
 * sát, không phải đặt lịch), lượt đặt (bạn tự ghi), tiền (ước tính).
 * Tạo link 1 chạm: tên + kênh, đích là booking link đã lưu.
 */
export default function AttributionPanel({
  initialLinks,
  hasBookingLink,
}: {
  initialLinks: PresentedCampaignLink[];
  hasBookingLink: boolean;
}) {
  const { locale } = useLocale();
  const vi = locale === "vi";
  const [links, setLinks] = useState(initialLinks);
  const [name, setName] = useState("");
  const [source, setSource] = useState<string>("instagram");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function post(body: Record<string, unknown>) {
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/attribution", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = (await res.json().catch(() => null)) as {
        links?: PresentedCampaignLink[];
        error?: string;
      } | null;
      if (!res.ok || !data?.links) {
        setError(
          data?.error === "no_booking_link"
            ? vi
              ? "Thêm link đặt lịch trong Cài đặt trước nhé."
              : "Add your booking link in Settings first."
            : vi
              ? "Chưa làm được. Thử lại nhé."
              : "Could not do that. Please try again.",
        );
        return false;
      }
      setLinks(data.links);
      return true;
    } catch {
      setError(vi ? "Chưa làm được. Kiểm tra mạng rồi thử lại." : "Could not do that. Check your connection.");
      return false;
    } finally {
      setBusy(false);
    }
  }

  return (
    <section
      aria-label={vi ? "Đo hiệu quả campaign" : "Campaign tracking"}
      className="card space-y-4"
    >
      <div>
        <h2 className="text-xl font-semibold tracking-tight">
          {vi ? "Link theo dõi campaign" : "Campaign tracking links"}
        </h2>
        <p className="mt-0.5 text-sm text-muted">
          {vi
            ? "Chia sẻ link này thay cho link đặt lịch thường. Polisha đếm lượt bấm và gắn mã campaign — số nào là quan sát, tự ghi hay ước tính đều ghi rõ, không thổi phồng."
            : "Share this link instead of your plain booking link. Polisha counts clicks and tags the campaign — every number is labelled observed, self-reported, or estimated. No inflated claims."}
        </p>
      </div>

      {!hasBookingLink ? (
        <p className="rounded-xl border border-line px-4 py-3 text-sm text-muted">
          {vi
            ? "Thêm link đặt lịch trong Cài đặt để tạo link theo dõi."
            : "Add your booking link in Settings to create tracking links."}{" "}
          <a href="/app/settings#profile" className="font-semibold text-rose-dark underline underline-offset-4">
            {vi ? "Mở Cài đặt" : "Open Settings"}
          </a>
        </p>
      ) : (
        <div className="flex flex-wrap items-end gap-2">
          <div className="min-w-44 flex-1">
            <ChoiceChips
              label={vi ? "Tên campaign" : "Campaign name"}
              value={name}
              onChange={setName}
              options={[
                { value: "January fill", label: vi ? "Lấp ghế tháng 1" : "January fill" },
                { value: "Slow-day fill", label: vi ? "Lấp ngày vắng" : "Slow-day fill" },
                { value: "Regulars first pick", label: vi ? "Khách quen chọn trước" : "Regulars first pick" },
                { value: "New designs", label: vi ? "Mẫu mới" : "New designs" },
                { value: "Review ask", label: vi ? "Xin review" : "Review ask" },
              ]}
            />
            <details className="mt-1">
              <summary className="flex min-h-11 cursor-pointer list-none items-center text-sm font-semibold">
                {vi ? "Tên khác (gõ tay)" : "Different name (type it)"}
              </summary>
              <label className="text-sm text-muted">
                {vi ? "Tên campaign" : "Campaign name"}
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  maxLength={80}
                  placeholder={vi ? "Vd: Lấp ghế tháng 1" : "e.g. January fill"}
                  className="input mt-1"
                />
              </label>
            </details>
          </div>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label={vi ? "Kênh" : "Channel"}>
            {ATTRIBUTION_SOURCES.map((s) => (
              <button
                key={s}
                type="button"
                aria-pressed={source === s}
                onClick={() => setSource(s)}
                className={`min-h-11 rounded-full border px-3 text-sm font-semibold transition duration-150 active:scale-[0.98] ${
                  source === s
                    ? "border-plum bg-plum text-white"
                    : "border-line text-muted hover:text-ink"
                }`}
              >
                {vi ? SOURCE_LABEL[s].vi : SOURCE_LABEL[s].en}
              </button>
            ))}
          </div>
          <button
            type="button"
            disabled={busy}
            onClick={async () => {
              if (await post({ name: name.trim() || "Campaign", source })) setName("");
            }}
            className="btn-primary min-h-12 px-5 transition duration-150 active:scale-[0.98] disabled:opacity-60"
          >
            {vi ? "Tạo link theo dõi" : "Create tracking link"}
          </button>
        </div>
      )}

      {error ? (
        <p role="alert" className="text-sm font-medium text-rose-300">{error}</p>
      ) : null}

      {links.length > 0 && (
        <ul className="space-y-3">
          {links.map((link) => (
            <li key={link.code} className="rounded-2xl border border-line p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-semibold">
                  {link.name}{" "}
                  <span className="text-sm font-normal text-muted">
                    · {vi ? SOURCE_LABEL[link.source]?.vi ?? link.source : SOURCE_LABEL[link.source]?.en ?? link.source}
                    {" · "}
                    {vi ? "mã" : "code"} <code>{link.code}</code>
                  </span>
                </p>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => post({ action: "delete", code: link.code })}
                  className="btn-ghost min-h-11 px-3 text-sm disabled:opacity-60"
                >
                  {vi ? "Xoá" : "Delete"}
                </button>
              </div>
              <p className="mt-1 break-all text-sm text-muted">{link.trackingUrl}</p>
              <dl className="mt-3 grid grid-cols-3 gap-3">
                <div>
                  <dd className="font-display text-2xl font-semibold tabular-nums">
                    {link.summary.clicks.value}
                  </dd>
                  <dt className="text-xs text-muted">
                    {vi ? "lượt bấm · hệ thống quan sát" : "clicks · system-observed"}
                  </dt>
                </div>
                <div>
                  <dd className="font-display text-2xl font-semibold tabular-nums">
                    {link.summary.bookings.value}
                  </dd>
                  <dt className="text-xs text-muted">
                    {vi ? "lượt đặt · bạn tự ghi" : "bookings · you logged"}
                  </dt>
                </div>
                <div>
                  <dd className="font-display text-2xl font-semibold tabular-nums">
                    {link.summary.estimate ? money(link.summary.estimate.cents) : "—"}
                  </dd>
                  <dt className="text-xs text-muted">
                    {vi ? "ước tính (lượt đặt × vé TB)" : "estimate (bookings × avg ticket)"}
                  </dt>
                </div>
              </dl>
              <p className="mt-2 text-xs text-muted">
                {vi
                  ? "Lượt bấm không phải lượt đặt. Khi khách nhắc mã campaign, bấm +1 để ghi lượt đặt thật."
                  : "Clicks are not bookings. When a client mentions the campaign code, tap +1 to log a real booking."}
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <CopyButton text={link.trackingUrl} label={vi ? "Copy link theo dõi" : "Copy tracking link"} />
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => post({ action: "log_booking", code: link.code })}
                  className="btn-secondary min-h-11 transition duration-150 active:scale-[0.98] disabled:opacity-60"
                >
                  {vi ? "+1 lượt đặt (tự ghi)" : "+1 booking (self-reported)"}
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
