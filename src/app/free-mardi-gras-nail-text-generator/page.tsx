import type { Metadata } from "next";
import FreeMardiGrasTool from "@/components/FreeMardiGrasTool";
import ShareButton from "@/components/ShareButton";
import WaitlistForm from "@/components/WaitlistForm";
import MoreFreeTools from "@/components/MoreFreeTools";

export const metadata: Metadata = {
  title: "Free Mardi Gras Nail Text Generator for Salons",
  description:
    "Carnival season opens January 6, Fat Tuesday is February 9: purple, green and gold sets, parade-weekend rows side by side, and a Valentine refresh after. Free, no signup.",
  alternates: { canonical: "/free-mardi-gras-nail-text-generator" },
  openGraph: { title: "Free Mardi Gras Nail Text Generator for Salons", description: "Season set, parade row, Valentine refresh. Free, no signup.", url: "/free-mardi-gras-nail-text-generator", type: "website" },
  twitter: { card: "summary_large_image", title: "Free Mardi Gras Nail Text Generator for Salons", description: "Two full-price visits in one week: parade set, then Valentine refresh. Free, no signup." },
};

export default function Page() {
  return (
    <main className="app-dark mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <p className="eyebrow">Free tool · no signup</p>
      <h1 className="page-title mt-3">Free Mardi Gras nail text generator</h1>
      <p className="mt-4 text-muted">
        Carnival season opens January 6 and Fat Tuesday lands
        February 9 — five days before Valentine&apos;s Day. The
        salon that books the purple, green and gold parade set
        early, seats friends side by side, then rebooks the
        Valentine refresh before she leaves, sells two full-price
        visits in one week. Pick your details below and get the
        three texts at full price.
      </p>
      <div className="mt-8">
        <FreeMardiGrasTool />
      </div>
      <div className="mt-8">
        <ShareButton />
      </div>
      <div className="card mt-6 p-6">
        <h2 className="font-display text-xl font-semibold">From parade set to regulars</h2>
        <p className="mt-2 text-sm text-muted">Reserve a 14-day free trial spot.</p>
        <div className="mt-4">
          <WaitlistForm vi={false} />
        </div>
      </div>
      <MoreFreeTools current="/free-mardi-gras-nail-text-generator" />
    </main>
  );
}
