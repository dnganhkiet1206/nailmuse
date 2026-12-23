import { redirect } from "next/navigation";
import { after } from "next/server";
import AccountPanel from "@/components/AccountPanel";
import EmailChangeForm from "@/components/EmailChangeForm";
import PasswordForm from "@/components/PasswordForm";
import PublishingPanel from "@/components/PublishingPanel";
import SettingsForm from "@/components/SettingsForm";
import { isAiConfigured } from "@/lib/ai";
import { getCurrentUser } from "@/lib/auth";
import { getProfile, getUsage, hasUsedTrial, referralBonus, referralCount, effectiveMonthlyLimit, listConnectedAccounts, listPublishJobs } from "@/lib/db";
import { googleConfig, metaConfig } from "@/lib/publishing";
import { processDuePublishJobsThrottled } from "@/lib/publishService";
import { isDemoEmail } from "@/lib/demo";
import { monthKey, planName } from "@/lib/plans";
import { getRequestLocale } from "@/lib/locale.server";
import { getSettingsDictionary } from "@/lib/messages/settings";
import { getMetaDictionary } from "@/lib/messages/meta";

export async function generateMetadata() {
  const locale = await getRequestLocale();
  return { title: getMetaDictionary(locale).salonSettings };
}

export default async function SettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ billing?: string; connect?: string }>;
}) {
  const { billing, connect } = await searchParams;
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const profile = getProfile(user.id);
  const used = getUsage(user.id, monthKey());
  const limit = effectiveMonthlyLimit(user.id, user.plan);
  const aiOn = isAiConfigured();
  const isDemo = isDemoEmail(user.email);
  const locale = await getRequestLocale();
  const t = getSettingsDictionary(locale);
  // Never block Settings render on publishing work: run it after the
  // response, throttled to once a minute per owner.
  after(async () => { await processDuePublishJobsThrottled(user.id); });
  const publishingState = {
    configured: { meta: Boolean(metaConfig()), google: Boolean(googleConfig()) },
    accounts: listConnectedAccounts(user.id),
    jobs: listPublishJobs(user.id),
  };

  return (
    <div className="space-y-8">
      <header>
        <p className="eyebrow">{t.page.eyebrow}</p>
        <h1 className="page-title mt-2">
          {t.page.title}
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-muted">{t.page.body}</p>
      </header>

      <p className="rounded-2xl border border-line bg-white px-4 py-3 text-xs text-muted">
        <span className="font-semibold text-ink">{t.page.writingMode}</span>{" "}
        {aiOn ? t.page.aiOn : t.page.aiOff}
      </p>

      {billing === "success" && (
        <p
          role="status"
          className="rounded-2xl border border-plum/20 bg-blush/60 px-4 py-3 text-sm text-ink"
        >
          <span className="font-semibold">{t.page.paymentLead}</span>{" "}
          {t.page.paymentRest}
        </p>
      )}
      {billing === "cancelled" && (
        <p
          role="status"
          className="rounded-2xl border border-line bg-white px-4 py-3 text-sm text-muted"
        >
          {t.page.checkoutCancelled}
        </p>
      )}

      <nav
        aria-label={t.page.sectionsLabel}
        className="flex flex-wrap gap-2"
      >
        <a href="#profile" className="chip">{t.page.nav.profile}</a>
        <a href="#publishing" className="chip">{t.page.nav.publishing}</a>
        <a href="#plan" className="chip">{t.page.nav.plan}</a>
        <a href="#password" className="chip">{t.page.nav.password}</a>
        <a href="#email" className="chip">{t.page.nav.email}</a>
      </nav>

      <section id="profile" className="scroll-mt-24">
        <SettingsForm initialProfile={profile} />
      </section>

      <section id="publishing" className="scroll-mt-24">
        <PublishingPanel isDemo={isDemo} connectResult={connect} initialState={publishingState} />
      </section>

      <section id="plan" className="scroll-mt-24">
      <AccountPanel
        email={user.email}
        plan={user.plan}
        planLabel={planName(user.plan)}
        limit={limit}
        used={used}
        isDemo={isDemo}
        userId={user.id}
        referrals={referralCount(user.id)}
        referralBonus={referralBonus(user.id)}
        trialUsed={hasUsedTrial(user.id, user.email)}
      />
      </section>

      <section id="password" className="scroll-mt-24">
        <PasswordForm isDemo={isDemo} />
      </section>

      <section id="email" className="scroll-mt-24">
        <EmailChangeForm currentEmail={user.email} isDemo={isDemo} />
      </section>

    </div>
  );
}
