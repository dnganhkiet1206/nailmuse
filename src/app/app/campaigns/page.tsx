import { redirect } from "next/navigation";
import CampaignStudio from "@/components/CampaignStudio";
import RescueStudio from "@/components/RescueStudio";
import { getCurrentUser } from "@/lib/auth";
import { getProfile, getUsage } from "@/lib/db";
import { getRequestLocale } from "@/lib/locale.server";
import { getMetaDictionary } from "@/lib/messages/meta";
import { monthKey, monthlyLimit, planName } from "@/lib/plans";
import { hasSalonCore } from "@/lib/profile";

export async function generateMetadata() {
  const locale = await getRequestLocale();
  return { title: getMetaDictionary(locale).campaigns };
}

export default async function CampaignsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const profile = getProfile(user.id);
  const used = getUsage(user.id, monthKey());
  const limit = monthlyLimit(user.plan);

  return (
    <>
      <RescueStudio />
      <CampaignStudio
        profileIncomplete={!hasSalonCore(profile)}
        defaultOffer={profile.offer}
        initialUsage={{ used, limit }}
        planLabel={planName(user.plan)}
      />
    </>
  );
}
