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
  onAct,
}: {
  clients: RebookClient[];
  salonName: string;
  bookingLink: string;
  loyalty: LoyaltySettings;
  onAct: (
    client: RebookClient,
    action: "contacted" | "booked",
    source?: "first_visit",
  ) => void;
}) {
  const { locale } = useLocale();
  const vi = locale === "vi";
  const [channel, setChannel] = useState<RebookChannel>("sms");
  const [timeA, setTimeA] = useState("");
  const [timeB, setTimeB] = useState("");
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
        <span
          role="group"
          aria-label={vi ? "Kênh nhắn tin" : "Message channel"}
          className="inline-flex overflow-hidden rounded-full border border-line"
        >
          {(["sms", "email"] as RebookChannel[]).map((value) => (
            <button
              key={value}
              type="button"
              aria-pressed={channel === value}
              onClick={() => setChannel(value)}
              className={`min-h-11 px-4 py-2 text-sm font-semibold transition duration-150 ${
                channel === value ? "bg-plum text-white" : "bg-white text-ink"
              }`}
            >
              {value === "sms" ? "SMS" : "Email"}
            </button>
          ))}
        </span>
      </div>
      <p className="mt-1 text-sm text-muted">
        {vi
          ? "Khách lần đầu ưng tiệm nhưng 3 tuần sau móng dài ra là lúc họ dễ đặt tiệm khác. Nhắc refill đúng kỳ kèm dấu tiến độ — xuất hiện trước đối thủ, không giảm giá."
          : "First-time clients love the visit, but three weeks later, as nails grow out, they book whoever shows up first. Remind them at refill time with their stamp progress — show up before competitors, no discount needed."}
      </p>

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
        <p className="mt-4 text-sm text-muted">
          {waiting > 0
            ? vi
              ? `Có ${waiting} khách lần đầu sắp đến kỳ refill nhưng chưa nhắn được ở kênh này (chưa đồng ý hoặc vừa nhắc). Không nhắn người chưa đồng ý — mời họ quét QR thẻ điểm tại quầy.`
              : `${waiting} first-time client${waiting === 1 ? " is" : "s are"} nearing refill time but can't be messaged on this channel yet (no consent or just reminded). Never message without consent — invite her to scan the points-card QR at the counter.`
            : vi
              ? "Chưa có khách lần đầu nào tới kỳ refill. Đóng dấu cho khách mới ở danh sách bên dưới, tới kỳ hệ thống tự xếp hàng tại đây."
              : "No first-time client is due for a refill yet. Stamp new clients in the list below and they'll queue here right on cycle."}
        </p>
      ) : (
        <>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <input
              className="input"
              value={timeA}
              maxLength={40}
              onChange={(e) => setTimeA(e.target.value)}
              placeholder={vi ? "Giờ trống thật 1 (Thu 2pm)" : "Real open time 1 (Thu 2pm)"}
              aria-label={vi ? "Giờ trống thật 1 cho khách lần đầu" : "Real open time 1 for first-time clients"}
            />
            <input
              className="input"
              value={timeB}
              maxLength={40}
              onChange={(e) => setTimeB(e.target.value)}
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
                  <p className="mt-2 text-xs text-muted">
                    {vi
                      ? "Bạn tự gửi tin đã sao chép. “Đã gửi” ghi mốc để không nhắc lại trong 7 ngày; khách đặt lịch thì kết quả vào báo cáo tiền."
                      : "You send the copied text yourself. “Sent” logs the contact so she isn't reminded again for 7 days; a booking lands in your money report."}
                  </p>
                </div>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
}
