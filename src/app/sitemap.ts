import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";

const PAGES: { path: string; priority: number; changeFrequency: "weekly" | "monthly" | "yearly" }[] = [
  { path: "/nail-salon-marketing", priority: 0.9, changeFrequency: "monthly" },
  { path: "/vietnamese-nail-salon-marketing", priority: 0.9, changeFrequency: "monthly" },
  { path: "/free-tools", priority: 0.9, changeFrequency: "monthly" },
  { path: "/free-nail-caption-generator", priority: 0.9, changeFrequency: "monthly" },
  { path: "/free-google-review-reply-generator", priority: 0.9, changeFrequency: "monthly" },
  { path: "/empty-chair-calculator", priority: 0.9, changeFrequency: "monthly" },
  { path: "/free-google-business-profile-post-generator", priority: 0.9, changeFrequency: "monthly" },
  { path: "/free-january-rebooking-text-generator", priority: 0.9, changeFrequency: "monthly" },
  { path: "/free-valentine-nail-booking-text-generator", priority: 0.9, changeFrequency: "monthly" },
  { path: "/free-win-back-client-text-generator", priority: 0.9, changeFrequency: "monthly" },
  { path: "/free-cancellation-waitlist-text-generator", priority: 0.9, changeFrequency: "monthly" },
  { path: "/free-missed-call-text-back-generator", priority: 0.9, changeFrequency: "monthly" },
  { path: "/free-appointment-confirmation-text-generator", priority: 0.9, changeFrequency: "monthly" },
  { path: "/free-birthday-text-generator", priority: 0.9, changeFrequency: "monthly" },
  { path: "/free-first-visit-follow-up-text-generator", priority: 0.9, changeFrequency: "monthly" },
  { path: "/free-price-inquiry-text-generator", priority: 0.9, changeFrequency: "monthly" },
  { path: "/free-google-review-request-text-generator", priority: 0.9, changeFrequency: "monthly" },
  { path: "/free-nail-tech-hiring-post-generator", priority: 0.9, changeFrequency: "monthly" },
  { path: "/free-price-increase-announcement-generator", priority: 0.9, changeFrequency: "monthly" },
  { path: "/free-nail-tech-leaving-text-generator", priority: 0.9, changeFrequency: "monthly" },
  { path: "/free-bridal-party-nail-booking-text-generator", priority: 0.9, changeFrequency: "monthly" },
  { path: "/free-holiday-hours-text-generator", priority: 0.9, changeFrequency: "monthly" },
  { path: "/free-grand-opening-announcement-generator", priority: 0.9, changeFrequency: "monthly" },
  { path: "/free-nail-fix-it-text-generator", priority: 0.9, changeFrequency: "monthly" },
  { path: "/free-tet-valentine-nail-booking-text-generator", priority: 0.9, changeFrequency: "monthly" },
  { path: "/free-tax-refund-nail-upgrade-text-generator", priority: 0.9, changeFrequency: "monthly" },
  { path: "/free-prom-nail-booking-text-generator", priority: 0.9, changeFrequency: "monthly" },
  { path: "/free-graduation-nail-booking-text-generator", priority: 0.9, changeFrequency: "monthly" },
  { path: "/free-summer-pedicure-text-generator", priority: 0.9, changeFrequency: "monthly" },
  { path: "/free-back-to-school-nail-text-generator", priority: 0.9, changeFrequency: "monthly" },
  { path: "/free-halloween-nail-text-generator", priority: 0.9, changeFrequency: "monthly" },
  { path: "/free-new-year-nail-text-generator", priority: 0.9, changeFrequency: "monthly" },
  { path: "/free-thanksgiving-nail-booking-text-generator", priority: 0.9, changeFrequency: "monthly" },
  { path: "/free-spring-break-nail-booking-text-generator", priority: 0.9, changeFrequency: "monthly" },
  { path: "/free-fourth-of-july-nail-booking-text-generator", priority: 0.9, changeFrequency: "monthly" },
  { path: "/free-labor-day-nail-booking-text-generator", priority: 0.9, changeFrequency: "monthly" },
  { path: "/free-memorial-day-nail-booking-text-generator", priority: 0.9, changeFrequency: "monthly" },
  { path: "/free-christmas-nail-booking-text-generator", priority: 0.9, changeFrequency: "monthly" },
  { path: "/free-mothers-day-nail-booking-text-generator", priority: 0.9, changeFrequency: "monthly" },
  { path: "/free-rebooking-script-generator", priority: 0.9, changeFrequency: "monthly" },
  { path: "/free-slow-day-text-generator", priority: 0.9, changeFrequency: "monthly" },
  { path: "/free-referral-text-generator", priority: 0.9, changeFrequency: "monthly" },
  { path: "/polisha-vs-booking-software", priority: 0.9, changeFrequency: "monthly" },
  { path: "/polisha-vs-glossgenius", priority: 0.9, changeFrequency: "monthly" },
  { path: "/polisha-vs-fresha", priority: 0.9, changeFrequency: "monthly" },
  { path: "/polisha-vs-vagaro", priority: 0.9, changeFrequency: "monthly" },
  { path: "/polisha-vs-benadep", priority: 0.9, changeFrequency: "monthly" },
  { path: "/polisha-vs-gostartop", priority: 0.9, changeFrequency: "monthly" },
  { path: "/signup", priority: 0.8, changeFrequency: "monthly" },
  { path: "/privacy", priority: 0.2, changeFrequency: "yearly" },
  { path: "/terms", priority: 0.2, changeFrequency: "yearly" },
];

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl();
  const lastModified = new Date("2026-12-21");
  const landingLanguages = {
    en: `${base}/`,
    vi: `${base}/?lang=vi`,
    "x-default": `${base}/`,
  };
  return [
    {
      url: `${base}/`,
      lastModified,
      changeFrequency: "weekly",
      priority: 1,
      alternates: { languages: landingLanguages },
      images: [`${base}/images/salon-hero.webp`],
    },
    {
      url: `${base}/?lang=vi`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.9,
      alternates: { languages: landingLanguages },
    },
    ...PAGES.map((page) => ({
      url: `${base}${page.path}`,
      lastModified,
      changeFrequency: page.changeFrequency,
      priority: page.priority,
    })),
  ];
}
