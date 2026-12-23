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
  searchParams: Promise<{ mode?: string; plan?: string }>;
}) {
  const { mode, plan } = await searchParams;
  // Dashboard weekly-plan CTA carries its theme over: goal + notes are
  // prefilled so the owner does not re-decide what the plan already chose.
  const planPreset = {
    fill_and_return: {
      goal: "fill_slow_days" as const,
      notes: "Follow this week's plan: fill quiet weekday chairs and bring regulars back.",
    },
    showcase_and_reviews: {
      goal: "grow_instagram" as const,
      notes: "Follow this week's plan: showcase fresh work and ask for honest Google reviews.",
    },
    seasonal: {
      goal: "holiday" as const,
      notes: "Follow this week's seasonal plan.",
    },
    steady_growth: {
      goal: "more_bookings" as const,
      notes: "Follow this week's steady-growth plan.",
    },
  }[plan ?? ""];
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
              initialGoal={planPreset?.goal}
              initialNotes={planPreset?.notes ?? ""}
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
