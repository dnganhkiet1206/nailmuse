import { redirect } from "next/navigation";
import WelcomeForm from "@/components/WelcomeForm";
import { getCurrentUser } from "@/lib/auth";
import { countContentByKind, getProfile } from "@/lib/db";
import { getRequestLocale } from "@/lib/locale.server";
import { getGrowthDictionary } from "@/lib/messages/growth";
import { needsOnboarding } from "@/lib/onboarding";
import { hasSalonCore } from "@/lib/profile";
import { activationNextHref, isActivationSource } from "@/lib/freeToolActivation";

export async function generateMetadata() {
  const locale = await getRequestLocale();
  return { title: getGrowthDictionary(locale).welcome.title };
}

export default async function WelcomePage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string; plan?: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const profile = getProfile(user.id);
  // Established salons never see onboarding again.
  const { from, plan } = await searchParams;
  const nextHref = activationNextHref(from) ?? (plan === "starter" || plan === "pro" ? "/app/settings#plan" : null);
  if (!needsOnboarding(profile, countContentByKind(user.id))) {
    redirect(nextHref ?? "/app");
  }
  // Activation arrivals with a core profile go straight to their
  // destination; welcome must never loop them back for a forced week.
  if (nextHref && hasSalonCore(profile)) {
    redirect(nextHref);
  }
  return (
    <WelcomeForm
      profile={profile}
      nextHref={nextHref ?? undefined}
      activationSource={isActivationSource(from) ? from : undefined}
    />
  );
}
