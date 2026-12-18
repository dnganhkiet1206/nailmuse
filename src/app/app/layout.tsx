import { redirect } from "next/navigation";
import AppShell from "@/components/AppShell";
import { getCurrentUser } from "@/lib/auth";
import { getProfile } from "@/lib/db";
import { isDemoEmail } from "@/lib/demo";
import { planName } from "@/lib/plans";
import { aiRequiresVerification } from "@/lib/verification";

export const metadata = { robots: { index: false, follow: false } };

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const profile = getProfile(user.id);

  return (
    <AppShell
      email={user.email}
      planLabel={planName(user.plan)}
      salonName={profile.salonName}
      isDemo={isDemoEmail(user.email)}
      needsVerification={!user.isGuest && aiRequiresVerification(user.emailVerified)}
    >
      {children}
    </AppShell>
  );
}
