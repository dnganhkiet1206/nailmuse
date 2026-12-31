import type { Metadata } from "next";
import FreeMensGroomingTool from "@/components/FreeMensGroomingTool";
import ShareButton from "@/components/ShareButton";
import WaitlistForm from "@/components/WaitlistForm";
import MoreFreeTools from "@/components/MoreFreeTools";

export const metadata: Metadata = {
  title: "Free Men's Manicure Text Generator for Salons",
  description:
    "Men's nail care is the fastest-growing salon segment: win first visits with a plain, no-polish-needed invite, fill quiet weekday chairs at lunch or after work, and turn event-ready grooming into a standing rhythm. Free, no signup.",
  alternates: { canonical: "/free-mens-manicure-text-generator" },
  openGraph: { title: "Free Men's Manicure Text Generator for Salons", description: "An easy first visit, weekday chairs, a rhythm that sticks. Free, no signup.", url: "/free-mens-manicure-text-generator", type: "website" },
  twitter: { card: "summary_large_image", title: "Free Men's Manicure Text Generator for Salons", description: "Win men's grooming regulars at full price: clean, simple, no fuss. Free, no signup." },
};

export default function Page() {
  return (
    <main className="app-dark mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <p className="eyebrow">Free tool · no signup</p>
      <h1 className="page-title mt-3">Free men&apos;s manicure text generator</h1>
      <p className="mt-4 text-muted">
        Men&apos;s nail care is the fastest-growing salon segment,
        and most first visits are maintenance, not color. Win
        them with a plain invite — clean shape, no polish
        needed — fill quiet weekday chairs at lunch or after
        work, and turn event-ready grooming into a standing
        rhythm. Pick your details below and get the three texts
        at full price.
      </p>
      <div className="mt-8">
        <FreeMensGroomingTool />
      </div>
      <div className="mt-8">
        <ShareButton />
      </div>
      <div className="card mt-6 p-6">
        <h2 className="font-display text-xl font-semibold">From first visit to standing chair</h2>
        <p className="mt-2 text-sm text-muted">Reserve a 14-day free trial spot.</p>
        <div className="mt-4">
          <WaitlistForm vi={false} />
        </div>
      </div>
      <MoreFreeTools current="/free-mens-manicure-text-generator" />
    </main>
  );
}
