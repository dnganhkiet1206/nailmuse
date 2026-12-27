import type { Metadata } from "next";
import FreeWalkInTool from "@/components/FreeWalkInTool";
import ShareButton from "@/components/ShareButton";
import WaitlistForm from "@/components/WaitlistForm";
import MoreFreeTools from "@/components/MoreFreeTools";

export const metadata: Metadata = {
  title: "Free Walk-In Wait Text Generator for Nail Salons",
  description:
    "A walk-in told to wait 40 minutes walks to the next salon. Quote the wait honestly, take her number for one text, and text her the moment a chair opens — or book tomorrow in the same thread. Free, no signup.",
  alternates: { canonical: "/free-walk-in-wait-text-generator" },
  openGraph: { title: "Free Walk-In Wait Text Generator for Nail Salons", description: "The counter script and texts that keep a walk-in from becoming the next salon's regular. Free, no signup.", url: "/free-walk-in-wait-text-generator", type: "website" },
  twitter: { card: "summary_large_image", title: "Free Walk-In Wait Text Generator for Nail Salons", description: "Honest wait, one promised text, chair-open text, tomorrow booking. Free, no signup." },
};

export default function Page() {
  return (
    <main className="app-dark mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <p className="eyebrow">Free tool · no signup</p>
      <h1 className="page-title mt-3">Free walk-in wait text generator</h1>
      <p className="mt-4 text-muted">
        The cheapest client is the one already standing at your
        counter. Tell her the wait is long with no other option and
        she walks to the next salon on Google — and may become their
        regular. Quote the wait honestly, take her number for one
        text only, let her run an errand nearby, and text her the
        moment a chair opens. If today never opens, book tomorrow in
        the same thread. Pick your wait below and get the counter
        script, the chair-open text, and the tomorrow booking text.
        No invented waits — only your own words.
      </p>
      <div className="mt-8">
        <FreeWalkInTool />
      </div>
      <div className="mt-8">
        <ShareButton />
      </div>
      <div className="card mt-6 p-6">
        <h2 className="font-display text-xl font-semibold">Keep the client at your door</h2>
        <p className="mt-2 text-sm text-muted">Reserve a 14-day free trial spot.</p>
        <div className="mt-4">
          <WaitlistForm vi={false} />
        </div>
      </div>
      <MoreFreeTools current="/free-walk-in-wait-text-generator" />
    </main>
  );
}
