import type { Metadata } from "next";
import FreeHealthcareTool from "@/components/FreeHealthcareTool";
import ShareButton from "@/components/ShareButton";
import WaitlistForm from "@/components/WaitlistForm";
import MoreFreeTools from "@/components/MoreFreeTools";

export const metadata: Metadata = {
  title: "Free Nurse-Friendly Nail Text Generator for Salons",
  description:
    "Healthcare workers run on shifts and strict nail rules: offer a policy-first short manicure, fill quiet weekday chairs on days off, and pair PTO color with a back-to-work reset. Free, no signup.",
  alternates: { canonical: "/free-nurse-friendly-nail-text-generator" },
  openGraph: { title: "Free Nurse-Friendly Nail Text Generator for Salons", description: "Policy-first nails, weekday chairs, a rhythm that follows her shifts. Free, no signup.", url: "/free-nurse-friendly-nail-text-generator", type: "website" },
  twitter: { card: "summary_large_image", title: "Free Nurse-Friendly Nail Text Generator for Salons", description: "Win healthcare regulars at full price: short, neat, policy-first. Free, no signup." },
};

export default function Page() {
  return (
    <main className="app-dark mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <p className="eyebrow">Free tool · no signup</p>
      <h1 className="page-title mt-3">Free nurse-friendly nail text generator</h1>
      <p className="mt-4 text-muted">
        Healthcare workers run on shifts and strict nail
        rules — short natural nails, and many units ban polish
        entirely. Win them policy-first: a bare-and-neat tidy
        that matches her unit wording, quiet weekday chairs on
        her days off, and PTO color paired with a back-to-work
        reset. Pick your details below and get the three texts
        at full price.
      </p>
      <div className="mt-8">
        <FreeHealthcareTool />
      </div>
      <div className="mt-8">
        <ShareButton />
      </div>
      <div className="card mt-6 p-6">
        <h2 className="font-display text-xl font-semibold">From one shift to every stretch</h2>
        <p className="mt-2 text-sm text-muted">Reserve a 14-day free trial spot.</p>
        <div className="mt-4">
          <WaitlistForm vi={false} />
        </div>
      </div>
      <MoreFreeTools current="/free-nurse-friendly-nail-text-generator" />
    </main>
  );
}
