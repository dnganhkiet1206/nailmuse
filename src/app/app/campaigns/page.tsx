import { redirect } from "next/navigation";
import AttributionPanel from "@/components/AttributionPanel";
import CampaignStudio from "@/components/CampaignStudio";
import ModeTabs from "@/components/ModeTabs";
import RescueStudio from "@/components/RescueStudio";
import { getCurrentUser } from "@/lib/auth";
import { presentCampaignLink } from "@/lib/attribution";
import { getAvgTicketCents, getProfile, getUsage, effectiveMonthlyLimit, listCampaignLinks } from "@/lib/db";
import { siteUrl } from "@/lib/site";
import { getRequestLocale } from "@/lib/locale.server";
import { getMetaDictionary } from "@/lib/messages/meta";
import { monthKey, planName } from "@/lib/plans";
import { hasSalonCore } from "@/lib/profile";
import { isCampaignType } from "@/lib/options";

export async function generateMetadata() {
  const locale = await getRequestLocale();
  return { title: getMetaDictionary(locale).campaigns };
}

export default async function CampaignsPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string }>;
}) {
  const { type } = await searchParams;
  const initialType = type && isCampaignType(type) ? type : undefined;
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const locale = await getRequestLocale();
  const profile = getProfile(user.id);
  const used = getUsage(user.id, monthKey());
  const limit = effectiveMonthlyLimit(user.id, user.plan);

  const avgTicketCents = getAvgTicketCents(user.id);
  const trackingLinks = listCampaignLinks(user.id).map((l) =>
    presentCampaignLink(l, siteUrl(), avgTicketCents),
  );

  return (
    <div className="space-y-8">
    <ModeTabs
      labelEn="Campaign tasks"
      labelVi="Việc cần làm"
      initialMode={initialType ? "campaign" : undefined}
      modes={[
        {
          id: "fill",
          en: "Fill open appointments",
          vi: "Lấp ghế trống",
          content: <RescueStudio />,
        },
        {
          id: "campaign",
          en: "Bring clients back & more",
          vi: "Kéo khách quay lại & hơn nữa",
          content: (
            <CampaignStudio
              profileIncomplete={!hasSalonCore(profile)}
              defaultOffer={profile.offer}
              initialUsage={{ used, limit }}
              planLabel={planName(user.plan)}
              initialType={initialType}
            />
          ),
        },
      ]}
    />
    <details className="card p-5">
      <summary className="cursor-pointer font-semibold">
        {/* Attribution is reference data, not the main task on this screen. */}
        {locale === "vi" ? "Link theo dõi & kết quả" : "Tracking links & results"}
      </summary>
      <div className="mt-4">
        <AttributionPanel
          initialLinks={trackingLinks}
          hasBookingLink={Boolean(profile.bookingLink.trim())}
        />
      </div>
    </details>
    </div>
  );
}
