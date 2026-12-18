import { redirect } from "next/navigation";
import AccountPanel from "@/components/AccountPanel";
import PasswordForm from "@/components/PasswordForm";
import SettingsForm from "@/components/SettingsForm";
import { isAiConfigured } from "@/lib/ai";
import { getCurrentUser } from "@/lib/auth";
import { getProfile, getUsage } from "@/lib/db";
import { isDemoEmail } from "@/lib/demo";
import { monthKey, monthlyLimit, planName } from "@/lib/plans";

export const metadata = { title: "Salon settings" };

export default async function SettingsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const profile = getProfile(user.id);
  const used = getUsage(user.id, monthKey());
  const limit = monthlyLimit(user.plan);
  const aiOn = isAiConfigured();
  const isDemo = isDemoEmail(user.email);

  return (
    <div className="space-y-8">
      <header>
        <p className="eyebrow">Salon settings</p>
        <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
          Tell NailMuse about your salon
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-muted">
          The more NailMuse knows, the more every caption and campaign sounds
          like your salon — not a generic template.
        </p>
      </header>

      <p className="rounded-2xl border border-line bg-white px-4 py-3 text-xs text-muted">
        <span className="font-semibold text-ink">Writing mode:</span>{" "}
        {aiOn
          ? "Live AI is switched on for this app."
          : "Built-in templates are being used because no AI_API_KEY is configured. Add one to .env.local to switch on live AI writing."}
      </p>

      <SettingsForm initialProfile={profile} />

      <PasswordForm isDemo={isDemo} />

      <AccountPanel
        email={user.email}
        plan={user.plan}
        planLabel={planName(user.plan)}
        limit={limit}
        used={used}
        isDemo={isDemo}
      />
    </div>
  );
}
