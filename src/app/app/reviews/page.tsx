import { redirect } from "next/navigation";
import ReviewBoosterStudio from "@/components/ReviewBoosterStudio";
import ReviewReplyStudio from "@/components/ReviewReplyStudio";
import { getCurrentUser } from "@/lib/auth";
import { getProfile, getUsage } from "@/lib/db";
import { monthKey, monthlyLimit, planName } from "@/lib/plans";
import { getRequestLocale } from "@/lib/locale.server";
import { getMetaDictionary } from "@/lib/messages/meta";
import { hasSalonIdentity } from "@/lib/profile";

export async function generateMetadata() {
  const locale = await getRequestLocale();
  return { title: getMetaDictionary(locale).reviewReplies };
}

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
        profileIncomplete={!hasSalonIdentity(profile)}
        initialUsage={{ used, limit }}
        planLabel={planName(user.plan)}
      />
    </>
  );
}
