import { redirect } from "next/navigation";
import CalendarStudio from "@/components/CalendarStudio";
import ModeTabs from "@/components/ModeTabs";
import PhotoCaptionStudio from "@/components/PhotoCaptionStudio";
import SeasonalStrip from "@/components/SeasonalStrip";
import { getCurrentUser } from "@/lib/auth";
import { getProfile, getUsage, effectiveMonthlyLimit } from "@/lib/db";
import { todayIso } from "@/lib/dates";
import { isTone } from "@/lib/options";
import { monthKey, planName } from "@/lib/plans";
import { getRequestLocale } from "@/lib/locale.server";
import { getMetaDictionary } from "@/lib/messages/meta";
import { hasSalonCore } from "@/lib/profile";

export async function generateMetadata() {
  const locale = await getRequestLocale();
  return { title: getMetaDictionary(locale).contentCalendar };
}

export default async function CreatePage({
  searchParams,
}: {
  searchParams: Promise<{ mode?: string }>;
}) {
  const { mode } = await searchParams;
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const profile = getProfile(user.id);
  const used = getUsage(user.id, monthKey());
  const limit = effectiveMonthlyLimit(user.id, user.plan);

  return (
    <ModeTabs
      initialMode={mode}
      labelEn="Create modes"
      labelVi="Chế độ tạo bài"
      modes={[
        {
          id: "week",
          en: "Plan my week",
          vi: "Lên lịch tuần",
          content: (
            <CalendarStudio
              profileIncomplete={!hasSalonCore(profile)}
              defaultTone={isTone(profile.tone) ? profile.tone : "friendly"}
              defaultStartDate={todayIso()}
              initialUsage={{ used, limit }}
              planLabel={planName(user.plan)}
            />
          ),
        },
        {
          id: "photo",
          en: "Create from photo",
          vi: "Từ ảnh",
          content: <PhotoCaptionStudio />,
        },
        {
          id: "seasonal",
          en: "Seasonal content",
          vi: "Theo mùa",
          content: <SeasonalStrip />,
        },
      ]}
    />
  );
}
