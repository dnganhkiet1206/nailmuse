import { redirect } from "next/navigation";
import CampaignStudio from "@/components/CampaignStudio";
import RescueStudio from "@/components/RescueStudio";
import { getCurrentUser } from "@/lib/auth";
import { getProfile, getUsage } from "@/lib/db";
import { monthKey, monthlyLimit, planName } from "@/lib/plans";
import { getLocale } from "@/lib/locale";

export const metadata = { title: "Campaigns" };

export default async function CampaignsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const profile = getProfile(user.id);
  const used = getUsage(user.id, monthKey());
  const limit = monthlyLimit(user.plan);
  const locale = await getLocale();

  return (
    <>
      <RescueStudio />
      <CampaignStudio
      salonName={profile.salonName}
      defaultOffer={profile.offer}
      initialUsage={{ used, limit }}
      planLabel={planName(user.plan)}
        locale={locale}
      />
    </>
  );
}
