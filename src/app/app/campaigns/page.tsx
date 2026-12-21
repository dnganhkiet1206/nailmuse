import { redirect } from "next/navigation";
import CampaignStudio from "@/components/CampaignStudio";
import ModeTabs from "@/components/ModeTabs";
import RescueStudio from "@/components/RescueStudio";
import { getCurrentUser } from "@/lib/auth";
import { getProfile, getUsage, effectiveMonthlyLimit } from "@/lib/db";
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

  const profile = getProfile(user.id);
  const used = getUsage(user.id, monthKey());
  const limit = effectiveMonthlyLimit(user.id, user.plan);

  return (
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
  );
}
