import type { Metadata } from "next";
import FreeFirstVisitTool from "@/components/FreeFirstVisitTool";
import ShareButton from "@/components/ShareButton";
import WaitlistForm from "@/components/WaitlistForm";
import MoreFreeTools from "@/components/MoreFreeTools";

export const metadata: Metadata = {
  title: "Free First-Visit Follow-Up Text Generator for Nail Salons",
  description:
    "Turn a first visit into a regular: copy-ready thank-you, second-visit and warm hello texts for new nail clients. Free, no signup.",
  alternates: { canonical: "/free-first-visit-follow-up-text-generator" },
  openGraph: { title: "Free First-Visit Follow-Up Text Generator", description: "Copy-ready texts that bring new clients back for visit two — thank her tomorrow, invite her when her cycle is due. Free, no signup.", url: "/free-first-visit-follow-up-text-generator", type: "website" },
  twitter: { card: "summary_large_image", title: "Free First-Visit Follow-Up Text Generator", description: "Copy-ready texts that bring new clients back for visit two — thank her tomorrow, invite her when her cycle is due. Free, no signup." },
};

export default function Page() {
  return (
    <main className="app-dark mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <p className="eyebrow">Free tool · no signup</p>
      <h1 className="page-title mt-3">Free first-visit follow-up text generator</h1>
      <p className="mt-4 text-muted">
        Most new clients never come back — not because they disliked you,
        but because nobody followed up. Thank her tomorrow, invite her back
        when her nails are due, and turn a first visit into a regular.
      </p>
      <div className="mt-8">
        <FreeFirstVisitTool />
      </div>
      <div className="mt-8">
        <ShareButton />
      </div>
      <div className="card mt-6 p-6">
        <h2 className="font-display text-xl font-semibold">Never lose a new client quietly</h2>
        <p className="mt-2 text-sm text-muted">Reserve a 14-day free trial spot.</p>
        <div className="mt-4">
          <WaitlistForm vi={false} />
        </div>
      </div>
      <MoreFreeTools current="/free-first-visit-follow-up-text-generator" />
    </main>
  );
}
