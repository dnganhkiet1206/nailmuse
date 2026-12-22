import Link from "next/link";
import WaitlistForm from "@/components/WaitlistForm";
import { CheckIcon } from "@/components/icons";
import {
  COMPARISONS,
  comparisonTotal,
  formatMoney,
  type Comparison,
} from "@/lib/comparisons";
import { jsonLdScript } from "@/lib/structured-data";

/** Shared renderer for the honest per-competitor comparison pages. */
export default function ComparisonPage({ comparison }: { comparison: Comparison }) {
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    inLanguage: "en",
    mainEntity: comparison.faqs.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };
  const others = COMPARISONS.filter((item) => item.slug !== comparison.slug);

  return (
    <main className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(faqJsonLd) }}
      />
      <p className="eyebrow">Honest comparison</p>
      <h1 className="page-title mt-3">{comparison.headline}</h1>
      <p className="mt-4 text-muted">{comparison.intro}</p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <div className="card p-6">
          <h2 className="font-display text-lg font-semibold">
            What {comparison.name} does well
          </h2>
          <ul className="mt-3 space-y-2 text-sm text-muted">
            {comparison.goodAt.map((item) => (
              <li key={item} className="flex items-start gap-2"><CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-gold" /><span>{item}</span></li>
            ))}
          </ul>
        </div>
        <div className="card p-6">
          <h2 className="font-display text-lg font-semibold">Where owners feel the gap</h2>
          <ul className="mt-3 space-y-2 text-sm text-muted">
            {comparison.gaps.map((item) => (
              <li key={item}>— {item}</li>
            ))}
          </ul>
        </div>
      </div>

      <div className="card mt-8 overflow-x-auto p-0">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-line bg-sand/60">
              <th className="p-4 font-semibold"></th>
              <th className="p-4 font-semibold">{comparison.name}</th>
              <th className="p-4 font-semibold text-rose-dark">Polisha AI</th>
            </tr>
          </thead>
          <tbody>
            {comparison.rows.map((row) => (
              <tr key={row.label} className="border-b border-line last:border-0">
                <th className="p-4 font-semibold">{row.label}</th>
                <td className="p-4 text-muted">{row.them}</td>
                <td className="p-4">{row.us}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-4 text-xs text-muted">
        {comparison.sourceNote ??
          `${comparison.name} pricing is its public US list pricing as listed in late 2026; check their site for current figures. Polisha AI is not affiliated with ${comparison.name}.`}
      </p>

      <div className="card mt-8 p-6">
        <h2 className="font-display text-xl font-semibold">{comparison.costExampleTitle}</h2>
        <ul className="mt-4 space-y-2 text-sm">
          {comparison.costLines.map((line) => (
            <li key={line.label} className="flex items-baseline justify-between gap-4">
              <span className="text-muted">{line.label}</span>
              <span className="font-semibold">{formatMoney(line.monthly)}/mo</span>
            </li>
          ))}
          {comparison.costMode !== "alternative" && (
            <li className="flex items-baseline justify-between gap-4 border-t border-line pt-2">
              <span className="font-semibold">Total</span>
              <span className="font-semibold">{formatMoney(comparisonTotal(comparison))}/mo</span>
            </li>
          )}
        </ul>
        <p className="mt-3 text-sm text-muted">{comparison.costNote}</p>
      </div>

      <div className="mt-8 space-y-4">
        {comparison.faqs.map((item) => (
          <div key={item.q} className="card p-6">
            <h2 className="font-display text-lg font-semibold">{item.q}</h2>
            <p className="mt-2 text-sm text-muted">{item.a}</p>
          </div>
        ))}
      </div>

      <div className="card mt-8 p-6">
        <h2 className="font-display text-xl font-semibold">
          Add the marketing layer free for 14 days
        </h2>
        <p className="mt-2 text-sm text-muted">
          Keep {comparison.name}. Reserve a trial spot, or start with the{" "}
          <Link href="/free-nail-caption-generator" className="font-semibold text-rose-dark hover:underline">
            free caption generator
          </Link>{" "}
          and the{" "}
          <Link href="/empty-chair-calculator" className="font-semibold text-rose-dark hover:underline">
            empty-chair calculator
          </Link>
          .
        </p>
        <div className="mt-4">
          <WaitlistForm vi={false} />
        </div>
      </div>

      <p className="mt-8 text-sm text-muted">
        Comparing other platforms?{" "}
        {others.map((item, index) => (
          <span key={item.slug}>
            {index > 0 ? " · " : ""}
            <Link href={`/${item.slug}`} className="font-semibold text-rose-dark hover:underline">
              Polisha vs {item.name}
            </Link>
          </span>
        ))}{" "}
        ·{" "}
        <Link href="/polisha-vs-booking-software" className="font-semibold text-rose-dark hover:underline">
          All booking software
        </Link>
      </p>
    </main>
  );
}
