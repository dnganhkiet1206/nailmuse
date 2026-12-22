import { redirect } from "next/navigation";
import WelcomeForm from "@/components/WelcomeForm";
import { getCurrentUser } from "@/lib/auth";
import { countContentByKind, getProfile } from "@/lib/db";
import { getRequestLocale } from "@/lib/locale.server";
import { getGrowthDictionary } from "@/lib/messages/growth";
import { needsOnboarding } from "@/lib/onboarding";

export async function generateMetadata() {
  const locale = await getRequestLocale();
  return { title: getGrowthDictionary(locale).welcome.title };
}

export default async function WelcomePage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const profile = getProfile(user.id);
  // Established salons never see onboarding again.
  if (!needsOnboarding(profile, countContentByKind(user.id))) redirect("/app");
  return <WelcomeForm profile={profile} />;
}
