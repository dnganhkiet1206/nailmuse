import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CardOptIn from "@/components/CardOptIn";
import TiltCard from "@/components/TiltCard";
import { getLoyaltyCardByToken } from "@/lib/db";
import { getRequestLocale } from "@/lib/locale.server";
import { doubleDaysLabel, loyaltyProgress, stampProgress, visitsToPerk } from "@/lib/loyalty";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ token: string }>;
}): Promise<Metadata> {
  const { token } = await params;
  const card = getLoyaltyCardByToken(token);
  return {
    title: card ? `${card.salonName || "Salon"} points card` : "Points card",
    robots: { index: false, follow: false },
    referrer: "no-referrer",
    manifest: `/card/${token}/manifest.webmanifest`,
    appleWebApp: {
      capable: true,
      title: "Points Card",
      statusBarStyle: "black-translucent",
    },
  };
}

function hourLabel(hour: number, vi: boolean): string {
  if (hour === 12) return vi ? "12h trưa" : "12pm";
  if (hour === 0) return vi ? "0h" : "12am";
  return hour < 12 ? `${hour}${vi ? "h sáng" : "am"}` : `${hour - 12}${vi ? "h chiều" : "pm"}`;
}

/**
 * The client's points card — no app, no account. One unguessable link
 * (only its hash is stored) shows the balance, progress to the perk,
 * the double-points slow window, and how to save it to the phone.
 */
export default async function CardPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const card = getLoyaltyCardByToken(token);
  if (!card) notFound();
  const locale = await getRequestLocale();
  const vi = locale === "vi";
  const { settings } = card;
  const progress = loyaltyProgress(card.balance, settings.rewardThreshold);
  const stamps = stampProgress(card.balance, settings);
  const visitsLeft = visitsToPerk(card.balance, settings);
  const firstName = card.clientName.split(" ")[0] || "";
  const doubleWindow =
    settings.enabled && settings.doubleDays.length > 0 && settings.doubleUntilHour > 0
      ? `${doubleDaysLabel(settings.doubleDays, vi ? "vi" : "en")} · ${
          vi ? "trước" : "before"
        } ${hourLabel(settings.doubleUntilHour, vi)}`
      : "";

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center gap-4 px-4 py-10">
      <TiltCard className="liquid-glass shader-aura anim-panel rounded-3xl p-6 text-center" ariaLabel={vi ? "Thẻ điểm" : "Points card"}>
        <p className="liquid-metal-text text-sm font-semibold uppercase tracking-widest">
          {card.salonName || (vi ? "Tiệm của bạn" : "Your salon")}
          {card.city ? ` · ${card.city}` : ""}
        </p>
        <h1 className="mt-2 text-2xl font-semibold">
          {firstName
            ? vi ? `Thẻ điểm của ${firstName}` : `${firstName}'s points card`
            : vi ? "Thẻ điểm của bạn" : "Your points card"}
        </h1>

        <p className="mt-5 text-6xl font-bold tabular-nums text-[#e8c987]">
          {progress.balance}
        </p>
        <p className="mt-1 text-sm opacity-80">
          {vi
            ? `điểm · đổi ${progress.threshold} điểm lấy: ${settings.rewardPerk}`
            : `points · ${progress.threshold} points earn: ${settings.rewardPerk}`}
        </p>

        <div
          className="mt-5 flex flex-wrap items-center justify-center gap-2"
          role="img"
          aria-label={
            vi
              ? `Đã có ${stamps.filled} trên ${stamps.total} dấu tới perk`
              : `${stamps.filled} of ${stamps.total} stamps toward your reward`
          }
        >
          {Array.from({ length: stamps.total }, (_, i) => (
            <span
              key={i}
              aria-hidden="true"
              className={`stamp-slot ${i < stamps.filled ? "stamp-slot-filled" : ""}`}
            >
              {i < stamps.filled ? "✓" : i + 1}
            </span>
          ))}
        </div>
        <p className="mt-2 text-sm font-medium">
          {progress.canRedeem
            ? vi
              ? "Perk đã sẵn sàng — đưa thẻ này ở lần ghé tới để đổi."
              : "Your reward is ready — show this card on your next visit to redeem it."
            : vi
              ? `Còn ${visitsLeft} lần ghé nữa là tới perk.`
              : `${visitsLeft} more visit${visitsLeft === 1 ? "" : "s"} to your reward.`}
        </p>

        {doubleWindow && (
          <p className="mt-4 rounded-2xl border border-[#6b5527] px-4 py-3 text-sm">
            <span className="font-semibold text-[#e8c987]">
              {vi ? "Nhân đôi điểm" : "Double points"}
            </span>{" "}
            {vi
              ? `vào giờ vắng ${doubleWindow} — ghé lúc tiệm vắng, điểm về nhanh gấp đôi.`
              : `during quiet hours, ${doubleWindow} — come when it's calm and points land twice as fast.`}
          </p>
        )}

        {!settings.enabled && (
          <p className="mt-4 text-sm opacity-80">
            {vi
              ? "Tiệm đang tạm dừng cộng điểm mới — điểm bạn đã có vẫn được giữ và đổi bình thường."
              : "The salon has paused new points for now — points you already earned stay yours and can still be redeemed."}
          </p>
        )}

        {card.bookingLink && (
          <a
            href={card.bookingLink}
            target="_blank"
            rel="noreferrer noopener"
            className="btn-primary mt-5 w-full"
          >
            {vi ? "Đặt lịch ghé tiệm" : "Book your next visit"}
          </a>
        )}
      </TiltCard>

      <section className="card p-5" aria-label={vi ? "Lưu thẻ vào điện thoại" : "Save this card"}>
        <h2 className="text-base font-semibold">
          {vi ? "Lưu thẻ vào điện thoại" : "Save this card to your phone"}
        </h2>
        <p className="mt-2 text-sm leading-relaxed opacity-90">
          {vi
            ? "Không cần cài app. iPhone: bấm nút Chia sẻ trong Safari → “Thêm vào MH chính”. Android: bấm menu Chrome → “Thêm vào màn hình chính”. Thẻ điểm sẽ nằm cạnh các app của bạn."
            : "No app needed. iPhone: tap Share in Safari → “Add to Home Screen”. Android: tap the Chrome menu → “Add to Home screen”. Your points card sits next to your apps."}
        </p>
        <p className="mt-2 text-xs opacity-70">
          {vi
            ? "Giữ link này riêng cho bạn — ai có link cũng xem được điểm. Mất link thì hỏi tiệm cấp link mới (link cũ sẽ hết hiệu lực)."
            : "Keep this link private — anyone with it can see your points. Lost it? Ask the salon for a fresh link (the old one stops working)."}
        </p>
      </section>

      {card.events.length > 0 && (
        <section className="card p-5" aria-label={vi ? "Lịch sử điểm" : "Points history"}>
          <h2 className="text-base font-semibold">{vi ? "Lịch sử điểm" : "Points history"}</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {card.events.map((event, i) => (
              <li key={`${event.createdAt}-${i}`} className="flex items-baseline justify-between gap-3">
                <span className="opacity-90">
                  {event.kind === "redeem"
                    ? vi ? "Đã đổi perk" : "Reward redeemed"
                    : vi ? "Cộng điểm ghé tiệm" : "Visit points"}
                  <span className="opacity-60"> · {event.localDate || event.createdAt.slice(0, 10)}</span>
                </span>
                <span className={`font-semibold tabular-nums ${event.points > 0 ? "text-[#a7d7b5]" : "text-[#f0a8b8]"}`}>
                  {event.points > 0 ? `+${event.points}` : event.points}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <CardOptIn token={token} initialPush={card.pushOptIn} initialLocation={card.locationOptIn} />

      <p className="text-center text-xs opacity-60">
        {vi
          ? "Điểm là quà của tiệm — bạn không trả tiền trước cho điểm, cọc hay gói nào."
          : "Points are the salon's gift — you never pay upfront for points, deposits or packages."}
      </p>
    </main>
  );
}
