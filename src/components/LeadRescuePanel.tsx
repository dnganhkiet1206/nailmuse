"use client";

import { useMemo, useState } from "react";
import CopyButton from "@/components/CopyButton";
import { useLocale } from "./LocaleProvider";
import { todayIso } from "@/lib/dates";
import {
  LEAD_CHANNELS,
  LEAD_MAX_TOUCHES,
  buildLeadMessage,
  leadAgeDays,
  leadQueueToday,
  leadWaiting,
  type Lead,
  type LeadChannel,
} from "@/lib/leadRescue";

const CHANNEL_LABEL: Record<LeadChannel, { en: string; vi: string }> = {
  instagram: { en: "Instagram DM", vi: "Instagram DM" },
  facebook: { en: "Facebook DM", vi: "Facebook DM" },
  sms: { en: "Text", vi: "Tin nhắn SMS" },
  call: { en: "Called", vi: "Đã gọi" },
  google: { en: "Google", vi: "Google" },
  other: { en: "Other", vi: "Khác" },
};

/**
 * Lead Rescue: khách hỏi giá/DM/gọi rồi im lặng. Việc hôm nay lên
 * đầu — mỗi thẻ là một cuộc trò chuyện đang chờ trả lời trong đúng
 * kênh khách đã liên hệ trước. Chủ copy tin, tự gửi, đánh dấu một
 * chạm; tối đa 3 lần nhắc rồi dừng. Không gửi tự động.
 */
export default function LeadRescuePanel({
  initialLeads,
  salonName = "",
  bookingLink = "",
  maxOpenLeads = 25,
}: {
  initialLeads: Lead[];
  salonName?: string;
  bookingLink?: string;
  maxOpenLeads?: number;
}) {
  const { locale } = useLocale();
  const vi = locale === "vi";
  const [leads, setLeads] = useState<Lead[]>(initialLeads);
  const [today] = useState(() => todayIso());
  const [name, setName] = useState("");
  const [channel, setChannel] = useState<LeadChannel>("instagram");
  const [contact, setContact] = useState("");
  const [service, setService] = useState("");
  const [priceText, setPriceText] = useState("");
  const [openTimes, setOpenTimes] = useState("");
  const [busy, setBusy] = useState(false);
  const [busyId, setBusyId] = useState(0);
  const [note, setNote] = useState("");
  const [error, setError] = useState("");

  const queue = useMemo(() => leadQueueToday(leads, today), [leads, today]);
  const waiting = useMemo(() => leadWaiting(leads, today), [leads, today]);
  const done = useMemo(
    () => leads.filter((l) => l.status !== "open"),
    [leads],
  );
  const openCount = leads.filter((l) => l.status === "open").length;

  function upsert(lead: Lead) {
    setLeads((prev) => {
      const idx = prev.findIndex((l) => l.id === lead.id);
      if (idx === -1) return [...prev, lead];
      const next = [...prev];
      next[idx] = lead;
      return next;
    });
  }

  async function addLead() {
    if (!name.trim() || busy) return;
    setBusy(true);
    setError("");
    setNote("");
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name, channel, contact, service, priceText, openTimes,
          localDate: today,
        }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.lead) {
        setError(
          data?.error === "lead_opted_out"
            ? vi
              ? "Người này đã opt-out/STOP — không thêm vào hàng nhắc."
              : "This person already opted out — she won't be added to any reminder queue."
            : data?.error === "lead_limit_reached"
              ? vi
                ? `Gói hiện tại giữ tối đa ${maxOpenLeads} lead đang mở. Đóng lead xong rồi hoặc nâng gói ở Cài đặt.`
                : `Your plan holds up to ${maxOpenLeads} open leads. Close finished leads or upgrade in Settings.`
              : vi
                ? "Chưa thêm được. Kiểm tra tên rồi thử lại."
                : "Could not add. Check the name and try again.",
        );
        return;
      }
      upsert(data.lead as Lead);
      setNote(
        data.duplicate
          ? vi
            ? `${data.lead.name} đã có trong danh sách — không tạo trùng.`
            : `${data.lead.name} is already on your list — no duplicate created.`
          : vi
            ? `Đã thêm ${data.lead.name} — việc hôm nay ở ngay dưới.`
            : `Added ${data.lead.name} — she's in today's queue below.`,
      );
      setName("");
      setContact("");
      setService("");
      setPriceText("");
      setOpenTimes("");
    } catch {
      setError(vi ? "Chưa thêm được. Kiểm tra mạng rồi thử lại." : "Could not add. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  async function act(lead: Lead, action: "sent" | "booked" | "closed" | "opted-out" | "reopen") {
    setBusyId(lead.id);
    setError("");
    setNote("");
    try {
      const res = await fetch(`/api/leads/${lead.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, localDate: today }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.lead) {
        setError(
          data?.error === "lead_exhausted"
            ? vi
              ? "Đã nhắc đủ 3 lần — dừng tại đây, không nhắc thêm."
              : "Already reminded 3 times — done here, no more reminders."
            : vi
              ? "Chưa lưu được. Thử lại nhé."
              : "Could not save. Please try again.",
        );
        return;
      }
      upsert(data.lead as Lead);
      if (action === "booked") {
        setNote(
          vi
            ? `${lead.name} đã đặt lịch — kết quả đã ghi vào báo cáo tiền.`
            : `${lead.name} booked — logged in your money report.`,
        );
      } else if (action === "sent" && data.recorded) {
        setNote(
          (data.lead as Lead).status === "closed"
            ? vi
              ? `Đã gửi lần cuối cho ${lead.name} — đủ 3 lần, dừng nhắc.`
              : `Last reminder sent to ${lead.name} — 3 touches done, no more.`
            : vi
              ? `Đã ghi lần nhắc cho ${lead.name}. Đến hạn tiếp: ${(data.lead as Lead).nextDueDate}.`
              : `Reminder logged for ${lead.name}. Next due: ${(data.lead as Lead).nextDueDate}.`,
        );
      }
    } catch {
      setError(vi ? "Chưa lưu được. Kiểm tra mạng rồi thử lại." : "Could not save. Check your connection and try again.");
    } finally {
      setBusyId(0);
    }
  }

  async function remove(lead: Lead) {
    setBusyId(lead.id);
    setError("");
    try {
      const res = await fetch(`/api/leads/${lead.id}`, { method: "DELETE" });
      if (!res.ok) {
        setError(vi ? "Chưa xoá được. Thử lại nhé." : "Could not delete. Please try again.");
        return;
      }
      setLeads((prev) => prev.filter((l) => l.id !== lead.id));
    } catch {
      setError(vi ? "Chưa xoá được. Kiểm tra mạng rồi thử lại." : "Could not delete. Check your connection and try again.");
    } finally {
      setBusyId(0);
    }
  }

  const ageLabel = (lead: Lead) => {
    const age = leadAgeDays(lead.askedDate, today);
    return age === 0
      ? vi ? "hỏi hôm nay" : "asked today"
      : age === 1
        ? vi ? "hỏi hôm qua" : "asked yesterday"
        : vi ? `hỏi ${age} ngày trước` : `asked ${age} days ago`;
  };
  const touchLabel = (lead: Lead) =>
    lead.touches === 0
      ? vi ? "chưa trả lời" : "not answered yet"
      : vi
        ? `đã nhắc ${lead.touches}/${LEAD_MAX_TOUCHES}`
        : `reminded ${lead.touches}/${LEAD_MAX_TOUCHES}`;

  const exampleText = buildLeadMessage({
    salon: salonName || "Luxe Nails",
    lead: {
      name: "Mai",
      channel: "instagram",
      service: "gel-X set",
      priceText: "$55",
      openTimes: "Thu 2pm or Sat 11am",
      touches: 0,
    },
    bookingLink,
  });

  return (
    <section
      id="lead-rescue"
      aria-label={vi ? "Lead Rescue — khách hỏi giá chưa đặt" : "Lead Rescue — price inquiries not yet booked"}
      className="scroll-mt-24 rounded-3xl border border-gold/40 bg-white p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-display text-xl font-semibold tracking-tight">
          {vi ? "Lead Rescue — việc hôm nay" : "Lead Rescue — today's queue"}
        </h2>
        <p className="meta-line" role="status">
          {queue.length > 0
            ? vi
              ? `${queue.length} lead cần trả lời hôm nay · ${openCount}/${maxOpenLeads} đang mở`
              : `${queue.length} lead${queue.length === 1 ? "" : "s"} to answer today · ${openCount}/${maxOpenLeads} open`
            : vi
              ? `Không có lead đến hạn hôm nay · ${openCount}/${maxOpenLeads} đang mở`
              : `No leads due today · ${openCount}/${maxOpenLeads} open`}
        </p>
      </div>
      <p className="mt-1 text-sm text-muted">
        {vi
          ? "Khách hỏi giá/DM/gọi rồi im lặng là lead ấm nhất. Thêm trong vài giây, trả lời trong đúng kênh họ đã liên hệ — tối đa 3 lần nhắc rồi dừng, không gửi tự động."
          : "A price question, DM or call that went quiet is your warmest lead. Add her in seconds, reply in the channel she used — up to 3 reminders, then stop. Nothing sends automatically."}
      </p>

      {/* Thêm lead cực nhanh: tên + kênh là đủ, còn lại tuỳ chọn. */}
      <div className="mt-4 rounded-2xl border border-line p-4">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="label" htmlFor="lead-name">{vi ? "Tên khách" : "Her name"}</label>
            <input
              id="lead-name"
              className="input"
              value={name}
              maxLength={80}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") void addLead(); }}
              placeholder={vi ? "Mai" : "Mai"}
              autoComplete="off"
            />
          </div>
          <div>
            <label className="label" htmlFor="lead-contact">
              {vi ? "Liên hệ (tuỳ chọn)" : "Contact (optional)"}
            </label>
            <input
              id="lead-contact"
              className="input"
              value={contact}
              maxLength={120}
              onChange={(e) => setContact(e.target.value)}
              placeholder="@mai.nails / (713) 555-0100"
              autoComplete="off"
            />
          </div>
          <div>
            <label className="label" htmlFor="lead-service">{vi ? "Hỏi dịch vụ gì" : "Asked about"}</label>
            <input
              id="lead-service"
              className="input"
              value={service}
              maxLength={80}
              onChange={(e) => setService(e.target.value)}
              placeholder="gel-X set"
              autoComplete="off"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label" htmlFor="lead-price">{vi ? "Giá của bạn" : "Your price"}</label>
              <input
                id="lead-price"
                className="input"
                value={priceText}
                maxLength={30}
                onChange={(e) => setPriceText(e.target.value)}
                placeholder="$55"
                autoComplete="off"
              />
            </div>
            <div>
              <label className="label" htmlFor="lead-times">{vi ? "Giờ trống thật" : "Real open times"}</label>
              <input
                id="lead-times"
                className="input"
                value={openTimes}
                maxLength={60}
                onChange={(e) => setOpenTimes(e.target.value)}
                placeholder="Thu 2pm"
                autoComplete="off"
              />
            </div>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="text-sm font-semibold" id="lead-channel-label">
            {vi ? "Họ liên hệ qua:" : "She reached out via:"}
          </span>
          <span role="group" aria-labelledby="lead-channel-label" className="flex flex-wrap gap-1">
            {LEAD_CHANNELS.map((value) => (
              <button
                key={value}
                type="button"
                aria-pressed={channel === value}
                onClick={() => setChannel(value)}
                className={`min-h-11 rounded-full border px-3 text-sm font-semibold transition active:scale-[0.98] ${
                  channel === value ? "border-plum bg-plum text-white" : "border-line bg-white text-ink"
                }`}
              >
                {CHANNEL_LABEL[value][vi ? "vi" : "en"]}
              </button>
            ))}
          </span>
          <button
            type="button"
            onClick={() => void addLead()}
            disabled={busy || !name.trim()}
            className="btn-primary ml-auto min-h-12 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {busy ? (vi ? "Đang thêm…" : "Adding…") : vi ? "+ Thêm lead" : "+ Add lead"}
          </button>
        </div>
        <p className="mt-2 text-xs text-muted">
          {vi
            ? "Giá/giờ chỉ là chữ bạn gõ — để trống thì tin không bịa số. Trùng người + kênh sẽ không tạo lead thứ hai."
            : "Price and times are only your own words — leave them blank and the text invents nothing. Same person + channel never creates a second lead."}
        </p>
      </div>

      {note && (
        <p className="mt-3 rounded-2xl border border-gold/50 bg-gold/10 px-4 py-3 text-sm font-medium" role="status">
          {note}
        </p>
      )}
      {error && (
        <p className="mt-3 rounded-2xl border border-rose/40 bg-blush/60 px-4 py-3 text-sm font-medium" role="alert">
          {error}
        </p>
      )}

      {queue.length === 0 && leads.length === 0 ? (
        <div className="mt-4 rounded-2xl border border-line p-4">
          <p className="text-sm font-semibold">
            {vi ? "Ví dụ — lead đầu tiên của bạn sẽ trông như này:" : "Example — your first lead will look like this:"}
          </p>
          <div className="mt-3 flex items-start gap-3">
            <span aria-hidden="true" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-plum font-display text-base font-semibold text-white">
              M
            </span>
            <div className="min-w-0">
              <p className="text-sm">
                <span className="font-semibold">Mai</span>
                <span className="text-muted"> · Instagram DM · {vi ? "hỏi hôm nay · chưa trả lời" : "asked today · not answered yet"}</span>
              </p>
              <p className="mt-2 rounded-2xl rounded-tl-md border border-line bg-blush/40 p-3 text-sm leading-relaxed">
                {exampleText}
              </p>
              <p className="mt-2 text-xs text-muted">
                {vi
                  ? "Một chạm copy, dán vào đúng cuộc trò chuyện gốc, rồi đánh dấu Đã gửi. Nhắc nhẹ hôm sau, chào ấm lần cuối — đủ 3 lần là dừng."
                  : "One tap to copy, paste into the original thread, mark Sent. A gentle nudge tomorrow, one warm last hello — then it stops at 3."}
              </p>
            </div>
          </div>
        </div>
      ) : queue.length === 0 ? (
        <p className="mt-4 text-sm text-muted" role="status">
          {vi
            ? "Hôm nay xong việc lead. Lead đang chờ nhịp ở dưới sẽ tự lên hàng khi đến hạn."
            : "Lead queue clear for today. Waiting leads below join the queue when they come due."}
        </p>
      ) : (
        <ul className="mt-4 space-y-3" aria-label={vi ? "Lead cần trả lời hôm nay" : "Leads to answer today"}>
          {queue.map((lead) => {
            const message = buildLeadMessage({ salon: salonName, lead, bookingLink });
            const facts = [lead.service, lead.priceText, lead.openTimes, lead.contact]
              .filter(Boolean)
              .join(" · ");
            return (
              <li key={lead.id} className="rounded-2xl border border-gold/50 bg-gold/10 p-4">
                <div className="flex items-start gap-3">
                  <span aria-hidden="true" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-plum font-display text-base font-semibold text-white">
                    {lead.name.trim().charAt(0).toUpperCase() || "?"}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm">
                      <span className="font-semibold">{lead.name}</span>
                      <span className="text-muted">
                        {" "}· {CHANNEL_LABEL[lead.channel][vi ? "vi" : "en"]} · {ageLabel(lead)} · {touchLabel(lead)}
                      </span>
                    </p>
                    {facts && <p className="mt-0.5 text-sm text-muted">{facts}</p>}
                    <p className="mt-2 rounded-2xl rounded-tl-md border border-line bg-white p-3 text-sm leading-relaxed">
                      {message}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <CopyButton
                        text={message}
                        label={vi ? "Copy tin nhắn" : "Copy text"}
                        ariaLabel={vi ? `Copy tin nhắn cho ${lead.name}` : `Copy text for ${lead.name}`}
                        className="btn-primary min-h-12"
                      />
                      <button
                        type="button"
                        disabled={busyId === lead.id}
                        onClick={() => void act(lead, "sent")}
                        className="btn-secondary min-h-12 disabled:opacity-50"
                        aria-label={vi ? `Đánh dấu đã gửi cho ${lead.name}` : `Mark sent to ${lead.name}`}
                      >
                        {vi ? "Đã gửi" : "Sent"}
                      </button>
                      <button
                        type="button"
                        disabled={busyId === lead.id}
                        onClick={() => void act(lead, "booked")}
                        className="btn-secondary min-h-12 disabled:opacity-50"
                        aria-label={vi ? `${lead.name} đã đặt lịch` : `${lead.name} booked`}
                      >
                        {vi ? "Đã đặt lịch" : "She booked"}
                      </button>
                      <button
                        type="button"
                        disabled={busyId === lead.id}
                        onClick={() => void act(lead, "closed")}
                        className="btn-ghost min-h-12 disabled:opacity-50"
                        aria-label={vi ? `${lead.name} không còn nhu cầu` : `${lead.name} no longer needs it`}
                      >
                        {vi ? "Không còn nhu cầu" : "No longer needs it"}
                      </button>
                      <button
                        type="button"
                        disabled={busyId === lead.id}
                        onClick={() => void act(lead, "opted-out")}
                        className="btn-ghost min-h-12 text-rose-dark disabled:opacity-50"
                        aria-label={vi ? `${lead.name} đã nói STOP — không nhắc nữa` : `${lead.name} said STOP — never remind again`}
                      >
                        STOP
                      </button>
                    </div>
                    <p className="mt-2 text-xs text-muted">
                      {vi
                        ? `Gửi trong đúng ${CHANNEL_LABEL[lead.channel].vi} họ đã liên hệ. “Đã gửi” bắt đầu nhịp nhắc kế tiếp; đủ ${LEAD_MAX_TOUCHES} lần là dừng hẳn.`
                        : `Send it in the same ${CHANNEL_LABEL[lead.channel].en} thread she started. “Sent” starts the next reminder clock; it stops for good at ${LEAD_MAX_TOUCHES}.`}
                    </p>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {waiting.length > 0 && (
        <div className="mt-4">
          <h3 className="text-sm font-semibold">
            {vi ? `Đang chờ nhịp (${waiting.length})` : `Waiting for their next nudge (${waiting.length})`}
          </h3>
          <ul className="mt-2 space-y-1">
            {waiting.map((lead) => (
              <li key={lead.id} className="flex flex-wrap items-baseline gap-x-2 text-sm text-muted">
                <span className="font-semibold text-ink">{lead.name}</span>
                <span>
                  {CHANNEL_LABEL[lead.channel][vi ? "vi" : "en"]} · {touchLabel(lead)} ·{" "}
                  {vi ? `đến hạn ${lead.nextDueDate}` : `due ${lead.nextDueDate}`}
                </span>
                <button
                  type="button"
                  disabled={busyId === lead.id}
                  onClick={() => void act(lead, "booked")}
                  className="btn-ghost btn-sm disabled:opacity-50"
                  aria-label={vi ? `${lead.name} đã đặt lịch` : `${lead.name} booked`}
                >
                  {vi ? "Đã đặt" : "Booked"}
                </button>
                <button
                  type="button"
                  disabled={busyId === lead.id}
                  onClick={() => void act(lead, "closed")}
                  className="btn-ghost btn-sm disabled:opacity-50"
                  aria-label={vi ? `Đóng lead ${lead.name}` : `Close lead ${lead.name}`}
                >
                  {vi ? "Đóng" : "Close"}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {done.length > 0 && (
        <details className="mt-4">
          <summary className="cursor-pointer text-sm font-semibold text-ink">
            {vi ? `Đã xong (${done.length})` : `Done (${done.length})`}
          </summary>
          <ul className="mt-2 space-y-1">
            {done.map((lead) => (
              <li key={lead.id} className="flex flex-wrap items-baseline gap-x-2 text-sm text-muted">
                <span className="font-semibold text-ink">{lead.name}</span>
                <span>
                  {lead.status === "booked"
                    ? vi ? "đã đặt lịch" : "booked"
                    : lead.status === "opted_out"
                      ? vi ? "đã STOP — không nhắc nữa" : "opted out — never reminded again"
                      : lead.touches >= LEAD_MAX_TOUCHES
                        ? vi ? "đủ 3 lần nhắc — đã dừng" : "3 reminders sent — stopped"
                        : vi ? "đã đóng" : "closed"}
                  {" "}· {CHANNEL_LABEL[lead.channel][vi ? "vi" : "en"]}
                </span>
                {lead.status === "closed" && lead.touches < LEAD_MAX_TOUCHES && (
                  <button
                    type="button"
                    disabled={busyId === lead.id}
                    onClick={() => void act(lead, "reopen")}
                    className="btn-ghost btn-sm disabled:opacity-50"
                    aria-label={vi ? `Mở lại lead ${lead.name}` : `Reopen lead ${lead.name}`}
                  >
                    {vi ? "Mở lại" : "Reopen"}
                  </button>
                )}
                <button
                  type="button"
                  disabled={busyId === lead.id}
                  onClick={() => void remove(lead)}
                  className="btn-ghost btn-sm text-rose-dark disabled:opacity-50"
                  aria-label={vi ? `Xoá lead ${lead.name}` : `Delete lead ${lead.name}`}
                >
                  {vi ? "Xoá" : "Delete"}
                </button>
              </li>
            ))}
          </ul>
        </details>
      )}

      <p className="mt-4 text-xs text-muted">
        {vi ? (
          <>
            Dữ liệu lead nằm trong bản xuất toàn bộ tài khoản;{" "}
            <a href="/api/leads/export" className="font-semibold text-rose-dark hover:underline" download>
              tải CSV lead
            </a>{" "}
            hoặc xoá từng lead ở mục Đã xong. Xoá tài khoản xoá luôn lead.
          </>
        ) : (
          <>
            Leads ride in your full account export;{" "}
            <a href="/api/leads/export" className="font-semibold text-rose-dark hover:underline" download>
              download the leads CSV
            </a>{" "}
            or delete a lead under Done. Deleting your account deletes leads too.
          </>
        )}
      </p>
    </section>
  );
}
