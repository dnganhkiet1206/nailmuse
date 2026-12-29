import type { Metadata } from "next";
import FreeNewServiceTool from "@/components/FreeNewServiceTool";
import ShareButton from "@/components/ShareButton";
import WaitlistForm from "@/components/WaitlistForm";
import MoreFreeTools from "@/components/MoreFreeTools";

export const metadata: Metadata = {
  title: "Free New Nail Service Launch Text Generator for Nail Salons",
  description:
    "Adding Gel-X, builder gel or a deluxe pedicure? One Instagram post reaches a fraction of followers. Tell regulars first, match it to the client it fits, end with two real openings. Free, no signup.",
  alternates: { canonical: "/free-new-nail-service-launch-text-generator" },
  openGraph: { title: "Free New Nail Service Launch Text Generator for Nail Salons", description: "New menu, regulars first: what it is, who it is for, when it starts, a chair to claim. Free, no signup.", url: "/free-new-nail-service-launch-text-generator", type: "website" },
  twitter: { card: "summary_large_image", title: "Free New Nail Service Launch Text Generator for Nail Salons", description: "New service, full first weeks. Free, no signup." },
};

export default function Page() {
  return (
    <main className="app-dark mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <p className="eyebrow">Free tool · no signup</p>
      <h1 className="page-title mt-3">Free new nail service launch text generator</h1>
      <p className="mt-4 text-muted">
        A new higher-ticket service announced once on
        Instagram gets a trickle — social reaches a fraction
        of your followers, and a window sign only reaches
        people already in the shop. Your regulars are the
        warmest audience: tell them first, match the service
        to the client it fits, and end with two real
        openings. Pick your details below and get all three
        texts.
      </p>
      <div className="mt-8">
        <FreeNewServiceTool />
      </div>
      <div className="mt-8">
        <ShareButton />
      </div>
      <div className="card mt-6 p-6">
        <h2 className="font-display text-xl font-semibold">New menu, regulars first</h2>
        <p className="mt-2 text-sm text-muted">Reserve a 14-day free trial spot.</p>
        <div className="mt-4">
          <WaitlistForm vi={false} />
        </div>
      </div>
      <MoreFreeTools current="/free-new-nail-service-launch-text-generator" />
    </main>
  );
}
