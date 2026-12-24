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
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center px-4 py-10">
      <p className="text-center text-sm uppercase tracking-widest text-[#e8c987]">
        {offer.salonName}
        {offer.city ? ` · ${offer.city}` : ""}
      </p>
      <h1 className="mt-2 text-center text-3xl font-semibold">
        {t.headline(offer.discountPercent)}
      </h1>
      <p className="mx-auto mt-3 max-w-sm text-center text-sm opacity-80">
        {t.sub(offer.salonName)}
      </p>
      {loyalty.enabled && (
        <p className="mx-auto mt-2 max-w-sm text-center text-sm font-medium text-[#e8c987]">
          {locale === "vi"
            ? `Đăng ký xong nhận thẻ điểm trong điện thoại: ${loyalty.pointsPerVisit} điểm mỗi lần ghé, đủ ${loyalty.rewardThreshold} điểm đổi ${loyalty.rewardPerk}.`
            : `Join and get a points card on your phone: ${loyalty.pointsPerVisit} point${loyalty.pointsPerVisit === 1 ? "" : "s"} per visit, ${loyalty.rewardThreshold} points earn ${loyalty.rewardPerk.charAt(0).toLowerCase()}${loyalty.rewardPerk.slice(1)}.`}
        </p>
      )}
      <div className="mt-6">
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
