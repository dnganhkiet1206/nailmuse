"use client";

import { useEffect, useRef, useState } from "react";
import { useTicketSplit } from "./useTicketSplit";
import { useLocale } from "./LocaleProvider";
import type { MoneyReport as Report, OutcomeKind } from "@/lib/db";

const money = (cents: number) =>
  `$${(cents / 100).toLocaleString("en-US", { maximumFractionDigits: 0 })}`;

export default function MoneyReport({
  week,
  month,
}: {
  week: Report;
  month: Report;
}) {
  const { locale } = useLocale();
  const vi = locale === "vi";
  const [period, setPeriod] = useState<"week" | "month">("month");
  const [reports, setReports] = useState({ week, month });
  const [ticket, setTicket] = useState(
    month.avgTicketCents ? String(month.avgTicketCents / 100) : "",
  );
  // Same ticket the margin surfaces use: saving here updates them, and a
  // ticket typed there prefills here when the server has none yet.
  const { ticket: sharedTicket, setTicket: setSharedTicket } =
    useTicketSplit(month.avgTicketCents ? month.avgTicketCents / 100 : 0);
  const prefilled = useRef(false);
  useEffect(() => {
    if (!prefilled.current && !month.avgTicketCents && sharedTicket > 0) {
      prefilled.current = true;
      setTicket(String(sharedTicket));
    }
  }, [sharedTicket, month.avgTicketCents]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const r = reports[period];

  async function post(body: Record<string, unknown>) {
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (res.ok) {
        const data = (await res.json()) as { report: Report; week?: Report };
        setReports((prev) => ({
          month: data.report,
          week: data.week ?? prev.week,
        }));
      } else {
        setError(vi ? "Chưa lưu được. Thử lại nhé." : "Could not save. Please try again.");
      }
    } catch {
      setError(vi ? "Chưa lưu được. Kiểm tra mạng rồi thử lại." : "Could not save. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  const stats = [
    { label: vi ? "Bài đã đăng" : "Posts published", value: r.postsPublished },
    { label: vi ? "Ghế trống đã lấp" : "Chairs filled", value: r.chairsFilled },
    { label: vi ? "Khách cũ quay lại" : "Clients returned", value: r.clientsReturned },
    { label: vi ? "Review Google nhận được" : "Google reviews", value: r.reviewsReceived },
  ];
  const logButtons: { kind: OutcomeKind; label: string }[] = [
    { kind: "chair_filled", label: vi ? "+ Lấp 1 ghế" : "+ Chair filled" },
    { kind: "client_returned", label: vi ? "+ Khách quay lại" : "+ Client returned" },
    { kind: "review_received", label: vi ? "+ Review mới" : "+ New review" },
  ];

  return (
    <section
      aria-label={vi ? "Báo cáo kết quả tiền" : "Money results report"}
      className="card space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold tracking-tight">
            {vi ? "Kết quả tiền của tiệm" : "Your money results"}
          </h2>
          <p className="mt-0.5 text-sm text-muted">
            {vi
              ? "Số bạn tự ghi khi có kết quả — bấm một chạm, bấm nhầm thì hoàn tác."
              : "Numbers you log yourself — one tap per result, undo if you mistap."}
          </p>
        </div>
        <div className="flex rounded-full border border-line p-1" role="tablist">
          {(["week", "month"] as const).map((p) => (
            <button
              key={p}
              type="button"
              role="tab"
              aria-selected={period === p}
              onClick={() => setPeriod(p)}
              className={`min-h-11 rounded-full px-4 text-sm font-semibold transition duration-150 active:scale-[0.98] ${
                period === p ? "bg-gold text-plum" : "text-muted hover:text-ink"
              }`}
            >
              {p === "week" ? (vi ? "7 ngày" : "7 days") : vi ? "30 ngày" : "30 days"}
            </button>
          ))}
        </div>
      </div>

      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-2xl border border-line p-4">
            <dd className="font-display text-3xl font-semibold tabular-nums">{s.value}</dd>
            <dt className="mt-1 text-sm text-muted">{s.label}</dt>
          </div>
        ))}
      </dl>

      <div className="flex flex-wrap items-center gap-3">
        <p className="text-base">
          <span className="font-display text-2xl font-semibold text-gold">
            {r.avgTicketCents > 0 ? money(r.estimatedGrossCents) : "—"}
          </span>{" "}
          <span className="text-muted">
            {vi
              ? "ước tính doanh thu gộp (ghế lấp + khách quay lại × giá vé; chưa trừ phần thợ/chi phí)"
              : "estimated gross revenue (chairs + returning clients × average ticket; before tech split/costs)"}
          </span>
        </p>
      </div>

      {Object.values(r.rescueBooked).some((n) => n > 0) ? (
        <p className="text-sm text-muted">
          {vi ? "Từ danh sách cứu lịch: " : "From your rescue list: "}
          {([
            ["prebook", vi ? "chốt tại ghế" : "pre-booked at chair"],
            ["due", vi ? "đến kỳ" : "due"],
            ["overdue", vi ? "quá kỳ" : "overdue"],
            ["lapsed", vi ? "vắng 60–90 ngày" : "gone 60–90 days"],
          ] as const)
            .filter(([bucket]) => r.rescueBooked[bucket] > 0)
            .map(([bucket, label]) => `${r.rescueBooked[bucket]} ${label}`)
            .join(" · ")}
          {vi ? " — đã tính trong khách quay lại ở trên." : " — already counted in clients returned above."}
        </p>
      ) : null}

      {r.leadBooked > 0 ? (
        <p className="text-sm text-muted">
          {vi
            ? `Lead hỏi giá/DM đã đặt qua Lead Rescue: ${r.leadBooked} — đã tính trong khách quay lại ở trên.`
            : `Price/DM leads booked through Lead Rescue: ${r.leadBooked} — already counted in clients returned above.`}
        </p>
      ) : null}

      {r.firstVisitReturned > 0 ? (
        <p className="text-sm text-muted">
          {vi
            ? `Khách lần đầu quay lại lần hai: ${r.firstVisitReturned} — đã tính trong khách quay lại ở trên.`
            : `First-time clients who came back for visit two: ${r.firstVisitReturned} — already counted in clients returned above.`}
        </p>
      ) : null}

      {r.cancellationFilled > 0 ? (
        <p className="text-sm text-muted">
          {vi
            ? `Ghế huỷ đã lấp từ hàng đợi mời từng người: ${r.cancellationFilled} — đã tính trong khách quay lại ở trên.`
            : `Cancelled chairs filled from your one-by-one queue: ${r.cancellationFilled} — already counted in clients returned above.`}
        </p>
      ) : null}

      <div className="flex flex-wrap gap-2">
        {logButtons.map((b) => (
          <button
            key={b.kind}
            type="button"
            disabled={busy}
            onClick={() => post({ kind: b.kind })}
            className="btn-secondary min-h-12 transition duration-150 active:scale-[0.98] disabled:opacity-60"
          >
            {b.label}
          </button>
        ))}
        <button
          type="button"
          disabled={busy}
          onClick={() => post({ undo: true })}
          className="btn-ghost min-h-12 transition duration-150 active:scale-[0.98] disabled:opacity-60"
        >
          {vi ? "Hoàn tác" : "Undo"}
        </button>
        <label className="flex min-h-12 items-center gap-2 text-sm text-muted">
          {vi ? "Giá vé trung bình $" : "Average ticket $"}
          <input
            inputMode="decimal"
            value={ticket}
            onChange={(e) => setTicket(e.target.value.replace(/[^0-9.]/g, ""))}
            onBlur={() => {
              if (!ticket.trim()) return;
              const v = Number(ticket);
              if (Number.isFinite(v) && v > 0) { setSharedTicket(v); post({ avgTicketDollars: v }); }
            }}
            placeholder="45"
            className="w-20 rounded-full border border-line bg-transparent px-3 py-2 text-ink"
          />
        </label>
      </div>
      {error ? (
        <p role="alert" className="text-sm font-medium text-rose-300">{error}</p>
      ) : null}
    </section>
  );
}
