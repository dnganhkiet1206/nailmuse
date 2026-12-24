import type { Metadata } from "next";
import { notFound } from "next/navigation";
import JoinForm from "@/components/JoinForm";
import { getJoinOfferBySlug, getLoyaltySettings } from "@/lib/db";
import { getRequestLocale } from "@/lib/locale.server";
import { getJoinDictionary } from "@/lib/messages/join";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const offer = getJoinOfferBySlug(slug);
  return {
    title: offer ? `Join ${offer.salonName}` : "Join",
    robots: { index: false, follow: false },
  };
}

export default async function JoinPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { slug } = await params;
  const offer = getJoinOfferBySlug(slug);
  if (!offer) notFound();
  const locale = await getRequestLocale();
  const t = getJoinDictionary(locale).page;
  const loyalty = getLoyaltySettings(offer.userId);
  const query = await searchParams;
  const source =
    typeof query.src === "string" ? query.src.replace(/[^a-z0-9_-]/gi, "").slice(0, 40) : "join_page";
  const safeLink = (value: string) => (/^https?:\/\//i.test(value.trim()) ? value.trim() : "");
  const bookingLink = safeLink(offer.bookingLink);
  const reviewLink = safeLink(offer.reviewLink);
  const menuLines = (offer.priceList || offer.services)
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, 24);
  const vi = locale === "vi";
  const actionClass =
    "flex min-h-14 items-center justify-center rounded-2xl border border-line bg-[#24161e] px-4 text-center text-sm font-semibold text-[#faf6ef] transition duration-150 hover:border-[#c9a45c] active:scale-[0.98]";
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center px-4 py-10">
      <p className="text-center text-sm uppercase tracking-widest text-[#e8c987]">
        {offer.salonName}
        {offer.city ? ` · ${offer.city}` : ""}
      </p>
      <h1 className="mt-2 text-center text-3xl font-semibold">
        {t.headline(offer.discountPercent)}
      </h1>
      {offer.hours.trim() && (
        <p className="mx-auto mt-2 max-w-sm text-center text-sm text-[#d8c9bd]">{offer.hours.trim()}</p>
      )}
      <nav
        aria-label={vi ? "Việc nhanh tại tiệm" : "Quick salon actions"}
        className="mt-5 grid grid-cols-2 gap-2"
      >
        {bookingLink && (
          <a href={bookingLink} target="_blank" rel="noreferrer" className={actionClass}>
            {vi ? "Đặt lịch" : "Book"}
          </a>
        )}
        {reviewLink && (
          <a href={reviewLink} target="_blank" rel="noreferrer" className={actionClass}>
            {vi ? "Đánh giá Google" : "Google review"}
          </a>
        )}
        <a href="#join" className={actionClass}>
          {loyalty.enabled
            ? vi
              ? "Thẻ điểm"
              : "Points card"
            : vi
              ? "Nhận ưu đãi"
              : "Get the offer"}
        </a>
      </nav>
      {menuLines.length > 0 && (
        <details className="mt-2">
          <summary className={`${actionClass} cursor-pointer list-none`}>
            {vi ? "Dịch vụ & giá" : "Services & prices"}
          </summary>
          <ul className="mt-2 space-y-1 rounded-2xl border border-line bg-[#24161e] p-4 text-sm text-[#e6d9ce]">
            {menuLines.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </details>
      )}
      {loyalty.enabled && (
        <p className="mx-auto mt-2 max-w-sm text-center text-sm font-medium text-[#e8c987]">
          {locale === "vi"
            ? `Đăng ký xong nhận thẻ điểm trong điện thoại: ${loyalty.pointsPerVisit} điểm mỗi lần ghé, đủ ${loyalty.rewardThreshold} điểm đổi ${loyalty.rewardPerk}.`
            : `Join and get a points card on your phone: ${loyalty.pointsPerVisit} point${loyalty.pointsPerVisit === 1 ? "" : "s"} per visit, ${loyalty.rewardThreshold} points earn ${loyalty.rewardPerk.charAt(0).toLowerCase()}${loyalty.rewardPerk.slice(1)}.`}
        </p>
      )}
      <div className="mt-6" id="join">
        {offer.enabled ? (
          <JoinForm
            slug={offer.slug}
            salonName={offer.salonName}
            discountPercent={offer.discountPercent}
            source={source || "join_page"}
          />
        ) : (
          <div className="card p-6 text-center text-sm">{t.disabled}</div>
        )}
      </div>
    </main>
  );
}
