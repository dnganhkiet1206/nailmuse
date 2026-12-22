import { PLANS } from "./plans.ts";
import { siteUrl } from "./site.ts";

export interface FaqItem {
  q: string;
  a: string;
}

/**
 * schema.org JSON-LD for the landing page: the app itself (with real plan
 * prices from PLANS, so it can never drift from the pricing section) and
 * the FAQ exactly as rendered. Pure and unit-tested.
 */
export function buildLandingJsonLd(
  locale: "en" | "vi",
  faqItems: FaqItem[],
  description = "AI marketing assistant for US nail salons: social posts, promos, review requests and client win-backs in seconds.",
): Record<string, unknown> {
  const url = siteUrl();
  const app = {
    "@type": "SoftwareApplication",
    name: "Polisha AI",
    url,
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    inLanguage: locale === "vi" ? "vi" : "en",
    description,
    featureList: [
      "Weekly nail salon post calendar",
      "Fill empty chairs same-day promos",
      "Rebook reminders for regular clients",
      "Google review requests and replies",
      "Photo to caption",
      "English and Vietnamese interface",
    ],
    offers: PLANS.map((plan) => ({
      "@type": "Offer",
      name: plan.name,
      price: plan.price.toFixed(2),
      priceCurrency: "USD",
      description: plan.blurb,
    })),
  };
  const faq = {
    "@type": "FAQPage",
    inLanguage: locale === "vi" ? "vi" : "en",
    mainEntity: faqItems.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };
  const org = {
    "@type": "Organization",
    name: "Polisha AI",
    url,
    logo: `${url}/icon.svg`,
    description,
  };
  const site = {
    "@type": "WebSite",
    name: "Polisha AI",
    url,
    inLanguage: ["en", "vi"],
  };
  // One @graph object, not a top-level array: some structured-data parsers
  // (Safari extensions/dev overlays) walk every node and call
  // node["@context"].toLowerCase(), crashing on array items / nested nodes
  // without their own @context. A single root @context is canonical JSON-LD.
  return { "@context": "https://schema.org", "@graph": [app, faq, org, site] };
}

/** JSON safe to inline in a <script> tag (no </script> breakout). */
export function jsonLdScript(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
