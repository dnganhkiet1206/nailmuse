import { redirect } from "next/navigation";
import ReviewBoosterStudio from "@/components/ReviewBoosterStudio";
import ReviewReplyStudio from "@/components/ReviewReplyStudio";
import { getCurrentUser } from "@/lib/auth";
import { getProfile, getUsage } from "@/lib/db";
import { getLocale } from "@/lib/locale";
import { monthKey, monthlyLimit, planName } from "@/lib/plans";

export const metadata = { title: "Review replies" };

export default async function ReviewsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const profile = getProfile(user.id);
  const used = getUsage(user.id, monthKey());
  const limit = monthlyLimit(user.plan);

  return (
    <>
      <ReviewBoosterStudio hasReviewLink={Boolean(profile.reviewLink)} />
      <ReviewReplyStudio
      salonName={profile.salonName}
      initialUsage={{ used, limit }}
      planLabel={planName(user.plan)}
        locale={await getLocale()}
      />
    </>
  );
}
