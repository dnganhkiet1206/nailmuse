import Link from "next/link";
import { ArrowRightIcon } from "./icons";
import type { GrowthBrief } from "@/lib/growthBrief";
import type { Locale } from "@/lib/i18n";
import { getGrowthDictionary } from "@/lib/messages/growth";

/**
 * Daily Growth Brief card: one opportunity, one client segment, one
 * suggested campaign, one one-tap action, and a clearly labelled estimate.
 * Rendered from real salon data only (see src/lib/growthBrief.ts).
 */
export default function DailyGrowthBrief({
  brief,
  locale,
}: {
  brief: GrowthBrief;
  locale: Locale;
}) {
  const t = getGrowthDictionary(locale).brief;
  const kind = t.kinds[brief.kind];
  const body = typeof kind.body === "function" ? kind.body(brief) : kind.body;
  const estimateText = brief.estimate
    ? t.estimateScenario(brief)
    : brief.estimateMissing === "no_avg_ticket"
      ? t.estimateMissingTicket
      : brief.estimateMissing === "no_consent"
        ? t.estimateMissingConsent
        : "";

  return (
    <section
      aria-label={t.label}
      className="rounded-2xl bg-plum p-5 text-white sm:p-6"
    >
      <p className="text-sm font-semibold text-blush">{t.label}</p>
      <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-blush/80">
        {t.opportunity}
      </p>
      <h2 className="mt-1 font-display text-2xl font-semibold tracking-tight">
        {kind.title(brief)}
      </h2>
      <p className="mt-1.5 max-w-2xl text-sm text-blush/90">{body}</p>

      <dl className="mt-4 grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl bg-white/10 p-3.5">
          <dt className="text-xs font-semibold uppercase tracking-wide text-blush/80">
            {t.segment}
          </dt>
          <dd className="mt-1 text-sm font-semibold">{kind.segment(brief)}</dd>
        </div>
        <div className="rounded-xl bg-white/10 p-3.5">
          <dt className="text-xs font-semibold uppercase tracking-wide text-blush/80">
            {t.campaign}
          </dt>
          <dd className="mt-1 text-sm font-semibold">{kind.campaign}</dd>
        </div>
        <div className="rounded-xl bg-white/10 p-3.5">
          <dt className="text-xs font-semibold uppercase tracking-wide text-blush/80">
            {t.estimateLabel}
          </dt>
          <dd className="mt-1 text-sm font-semibold">{estimateText}</dd>
        </div>
      </dl>

      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-xl text-xs text-blush/80">{t.estimateNote}</p>
        <Link
          href={brief.href}
          className="inline-flex min-h-14 w-full shrink-0 items-center justify-center gap-2 rounded-2xl bg-gold px-6 py-3 text-base font-bold text-plum transition duration-150 hover:bg-white active:scale-[0.98] sm:w-auto"
        >
          {kind.cta}
          <ArrowRightIcon className="h-4 w-4" />
        </Link>
      </div>
    </section>
  );
}
