"use client";

import { useMemo, useState } from "react";
import CopyButton from "@/components/CopyButton";
import { useLocale } from "./LocaleProvider";
import type { RebookClient } from "./RebookStudio";
import {
  buildSecondVisitText,
  secondVisitDueDays,
  secondVisitQueue,
  secondVisitWaiting,
} from "@/lib/firstVisitJourney";
import { stampProgress, visitsToPerk, type LoyaltySettings } from "@/lib/loyalty";
import type { RebookChannel } from "@/lib/rebook-segments";

/**
 * Khách lần đầu → khách quen: hàng đợi nhắc refill lần ghé thứ hai.
 * Một việc chính, tin soạn sẵn một chạm sao chép, chủ tự gửi trong
 * kênh khách đã đồng ý. Đặt lịch thì ghi vào báo cáo tiền.
 */
export default function FirstVisitPanel({
  clients,
  salonName,
  bookingLink,
  loyalty,
  channel,
  timeA,
  timeB,
  onTimeAChange,
  onTimeBChange,
  onAct,
}: {
  clients: RebookClient[];
  salonName: string;
  bookingLink: string;
  loyalty: LoyaltySettings;
  channel: RebookChannel;
  timeA: string;
  timeB: string;
  onTimeAChange: (value: string) => void;
  onTimeBChange: (value: string) => void;
  onAct: (
    client: RebookClient,
    action: "contacted" | "booked",
    source?: "first_visit",
  ) => void;
}) {
  const { locale } = useLocale();
  const vi = locale === "vi";
  const [doneName, setDoneName] = useState("");
  const [now] = useState(() => new Date());

  const queue = useMemo(
    () =>
      secondVisitQueue(clients, channel, now).filter((client) =>
        channel === "sms" ? Boolean(client.phone) : Boolean(client.email),
      ),
    [clients, channel, now],
  );
  const waiting = useMemo(
    () => secondVisitWaiting(clients, channel, now),
    [clients, channel, now],
  );

  return (
    <section
      aria-label={vi ? "Khách lần đầu thành khách quen" : "First visit to regular"}
      className="liquid-glass shader-aura rounded-3xl p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-display text-xl font-semibold tracking-tight">
          {vi ? "Khách lần đầu → khách quen" : "First visit → regular"}
        </h2>
      </div>

      {doneName ? (
        <div className="mt-4 rounded-2xl border border-gold/50 bg-gold/10 p-4" role="status">
          <p className="text-sm font-semibold">
            {vi
              ? `${doneName} đã đặt lịch lần hai — kết quả đã ghi vào báo cáo tiền. Đóng dấu khi khách tới để hành trình tiếp tục.`
              : `${doneName} booked visit two — logged in your money report. Stamp her card when she arrives to keep the journey going.`}
          </p>
          <button
            type="button"
            onClick={() => setDoneName("")}
            className="btn-secondary mt-3 min-h-12"
          >
            {vi ? "Xem khách tiếp theo" : "See the next client"}
          </button>
        </div>
      ) : queue.length === 0 ? (
        <p className="mt-3 text-sm text-muted" role="status">
          {waiting > 0
            ? vi
              ? `${waiting} khách sắp đến kỳ nhưng chưa nhắn được ở kênh này.`
              : `${waiting} nearing refill, not messageable on this channel yet.`
            : vi
              ? "Chưa ai tới kỳ refill. Đóng dấu khách mới ở danh sách dưới."
              : "Nobody due for refill yet. Stamp new clients below."}
        </p>
      ) : (
        <>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <input
              className="input"
              value={timeA}
              maxLength={40}
              onChange={(e) => onTimeAChange(e.target.value)}
              placeholder={vi ? "Giờ trống thật 1 (Thu 2pm)" : "Real open time 1 (Thu 2pm)"}
              aria-label={vi ? "Giờ trống thật 1 cho khách lần đầu" : "Real open time 1 for first-time clients"}
            />
            <input
              className="input"
              value={timeB}
              maxLength={40}
              onChange={(e) => onTimeBChange(e.target.value)}
              placeholder={vi ? "Giờ trống thật 2 (Fri 11am)" : "Real open time 2 (Fri 11am)"}
              aria-label={vi ? "Giờ trống thật 2 cho khách lần đầu" : "Real open time 2 for first-time clients"}
            />
          </div>
          <div className="mt-4 space-y-3">
            {queue.map((client, index) => {
              const due = secondVisitDueDays(client, now);
              const dueLabel =
                due > 0
                  ? vi
                    ? `refill trong ${due} ngày`
                    : `refill in ${due} day${due === 1 ? "" : "s"}`
                  : due === 0
                    ? vi
                      ? "refill hôm nay"
                      : "refill today"
                    : vi
                      ? `trễ refill ${-due} ngày`
                      : `${-due} day${due === -1 ? "" : "s"} past refill`;
              const stamps = stampProgress(client.loyaltyPoints ?? 0, loyalty);
              const visitsLeft = visitsToPerk(client.loyaltyPoints ?? 0, loyalty);
              const text = buildSecondVisitText({
                salon: salonName,
                clientName: client.name,
                service: client.service,
                timeA,
                timeB,
                bookingLink,
                channel,
                loyaltyPoints: client.loyaltyPoints ?? 0,
                loyalty,
              });
              if (index > 0) {
                return (
                  <p key={client.id} className="flex flex-wrap items-baseline gap-x-2 text-sm text-muted">
                    <span className="font-semibold text-ink">
                      {index + 1}. {client.name}
                    </span>
                    <span>
                      {client.service} · {dueLabel}
                    </span>
                  </p>
                );
              }
              return (
                <div key={client.id} className="rounded-2xl border border-gold/50 bg-gold/10 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="text-sm">
                      <span className="font-semibold">1. {client.name}</span>
                      <span className="text-muted">
                        {" "}
                        · {client.service} · {dueLabel}
                      </span>
                    </p>
                    {loyalty.enabled && (
                      <span
                        className="flex items-center gap-1"
                        role="img"
                        aria-label={
                          vi
                            ? `Đã có ${stamps.filled} trên ${stamps.total} dấu, còn ${visitsLeft} lần ghé tới perk`
                            : `${stamps.filled} of ${stamps.total} stamps, ${visitsLeft} visits to the perk`
                        }
                      >
                        {Array.from({ length: stamps.total }, (_, i) => (
                          <span
                            key={i}
                            aria-hidden="true"
                            className={`stamp-slot ${i < stamps.filled ? "stamp-slot-filled" : ""}`}
                            style={{ width: "1.4rem", height: "1.4rem", fontSize: "0.65rem" }}
                          >
                            {i < stamps.filled ? "✓" : i + 1}
                          </span>
                        ))}
                      </span>
                    )}
                  </div>
                  <p className="mt-2 text-sm leading-relaxed">{text}</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <CopyButton
                      text={text}
                      label={vi ? "Sao chép tin refill" : "Copy refill text"}
                      className="btn-primary min-h-12"
                    />
                    <button
                      type="button"
                      onClick={() => onAct(client, "contacted")}
                      className="btn-secondary min-h-12"
                    >
                      {vi ? "Đã gửi — người kế" : "Sent — next person"}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setDoneName(client.name);
                        onAct(client, "booked", "first_visit");
                      }}
                      className="btn-secondary min-h-12"
                    >
                      {vi ? "Đã đặt lịch lần hai" : "Booked visit two"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
}
