import { redirect } from "next/navigation";
import ModeTabs from "@/components/ModeTabs";
import ReviewBoosterStudio from "@/components/ReviewBoosterStudio";
import ReviewReplyStudio from "@/components/ReviewReplyStudio";
import { getCurrentUser } from "@/lib/auth";
import { getProfile, getUsage, effectiveMonthlyLimit } from "@/lib/db";
import { monthKey, planName } from "@/lib/plans";
import { getRequestLocale } from "@/lib/locale.server";
import { getMetaDictionary } from "@/lib/messages/meta";
import { hasSalonIdentity } from "@/lib/profile";

export async function generateMetadata() {
  const locale = await getRequestLocale();
  return { title: getMetaDictionary(locale).reviewReplies };
}

export default async function ReviewsPage({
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
      labelEn="Review modes"
      labelVi="Chế độ review"
      modes={[
        {
          id: "reply",
          en: "Reply to a review",
          vi: "Trả lời review",
          content: (
            <ReviewReplyStudio
              profileIncomplete={!hasSalonIdentity(profile)}
              initialUsage={{ used, limit }}
              planLabel={planName(user.plan)}
            />
          ),
        },
        {
          id: "kit",
          en: "Review request kit",
          vi: "Bộ xin review",
          content: (
            <ReviewBoosterStudio hasReviewLink={Boolean(profile.reviewLink)} />
          ),
        },
      ]}
    />
  );
}
