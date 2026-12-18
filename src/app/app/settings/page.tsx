import { redirect } from "next/navigation";
import AccountPanel from "@/components/AccountPanel";
import PasswordForm from "@/components/PasswordForm";
import SettingsForm from "@/components/SettingsForm";
import { isAiConfigured } from "@/lib/ai";
import { getCurrentUser } from "@/lib/auth";
import { getProfile, getUsage } from "@/lib/db";
import { isDemoEmail } from "@/lib/demo";
import { PAGE_STRINGS } from "@/lib/i18n";
import { getLocale } from "@/lib/locale";
import { monthKey, monthlyLimit, planName } from "@/lib/plans";

export const metadata = { title: "Salon settings" };

export default async function SettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ billing?: string }>;
}) {
  const { billing } = await searchParams;
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const profile = getProfile(user.id);
  const used = getUsage(user.id, monthKey());
  const limit = monthlyLimit(user.plan);
  const aiOn = isAiConfigured();
  const isDemo = isDemoEmail(user.email);
  const s = PAGE_STRINGS[await getLocale()];

  return (
    <div className="space-y-8">
      <header>
        <p className="eyebrow">{s.settingsEyebrow}</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
          {s.settingsTitle}
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-muted">
          {s.settingsBody}
        </p>
      </header>

      <p className="rounded-2xl border border-line bg-white px-4 py-3 text-xs text-muted">
        <span className="font-semibold text-ink">Writing mode:</span>{" "}
        {aiOn
          ? "Live AI writing is on — drafts are written fresh from your salon profile."
          : "Drafts are written from built-in nail salon templates tuned to your profile."}
      </p>

      {billing === "success" && (
        <p
          role="status"
          className="rounded-2xl border border-plum/20 bg-blush/60 px-4 py-3 text-sm text-plum"
        >
          <span className="font-semibold">Payment received.</span> Your new
          plan activates within a few seconds — if the plan below still shows
          the old one, refresh this page.
        </p>
      )}
      {billing === "cancelled" && (
        <p
          role="status"
          className="rounded-2xl border border-line bg-white px-4 py-3 text-sm text-muted"
        >
          Checkout cancelled — no charge was made and your plan is unchanged.
        </p>
      )}

      <nav
        aria-label="Settings sections"
        className="flex flex-wrap gap-2"
      >
        <a href="#profile" className="chip">Salon profile</a>
        <a href="#password" className="chip">Password</a>
        <a href="#plan" className="chip">Plan &amp; billing</a>
      </nav>

      <section id="profile" className="scroll-mt-24">
        <SettingsForm initialProfile={profile} />
      </section>

      <section id="password" className="scroll-mt-24">
        <PasswordForm isDemo={isDemo} />
      </section>

      <section id="plan" className="scroll-mt-24">
      <AccountPanel
        email={user.email}
        plan={user.plan}
        planLabel={planName(user.plan)}
        limit={limit}
        used={used}
        isDemo={isDemo}
      />
      </section>
    </div>
  );
}
