import { redirect } from "next/navigation";
import CalendarStudio from "@/components/CalendarStudio";
import PhotoCaptionStudio from "@/components/PhotoCaptionStudio";
import SeasonalStrip from "@/components/SeasonalStrip";
import { getCurrentUser } from "@/lib/auth";
import { getProfile, getUsage } from "@/lib/db";
import { todayIso } from "@/lib/dates";
import { isTone } from "@/lib/options";
import { monthKey, monthlyLimit, planName } from "@/lib/plans";
import { getLocale } from "@/lib/locale";

export const metadata = { title: "Content calendar" };

export default async function CreatePage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const profile = getProfile(user.id);
  const used = getUsage(user.id, monthKey());
  const limit = monthlyLimit(user.plan);
  const locale = await getLocale();

  return (
    <>
      <PhotoCaptionStudio locale={locale} />
      <SeasonalStrip />
      <CalendarStudio
      salonName={profile.salonName}
      defaultTone={isTone(profile.tone) ? profile.tone : "friendly"}
      defaultStartDate={todayIso()}
      initialUsage={{ used, limit }}
        planLabel={planName(user.plan)}
        locale={locale}
      />
    </>
  );
}
