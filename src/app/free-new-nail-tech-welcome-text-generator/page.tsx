import type { Metadata } from "next";
import FreeNewTechTool from "@/components/FreeNewTechTool";
import ShareButton from "@/components/ShareButton";
import WaitlistForm from "@/components/WaitlistForm";
import MoreFreeTools from "@/components/MoreFreeTools";

export const metadata: Metadata = {
  title: "Free New Nail Tech Welcome Text Generator for Nail Salons",
  description:
    "Just hired a nail tech? Her first two weeks decide her book. Introduce her by name, say what she does best and when her book opens, regulars first, end with two real openings. Free, no signup.",
  alternates: { canonical: "/free-new-nail-tech-welcome-text-generator" },
  openGraph: { title: "Free New Nail Tech Welcome Text Generator for Nail Salons", description: "Fill her first two weeks: name, specialty, book-open date, a chair to claim. Free, no signup.", url: "/free-new-nail-tech-welcome-text-generator", type: "website" },
  twitter: { card: "summary_large_image", title: "Free New Nail Tech Welcome Text Generator for Nail Salons", description: "New tech, full book. Free, no signup." },
};

export default function Page() {
  return (
    <main className="app-dark mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <p className="eyebrow">Free tool · no signup</p>
      <h1 className="page-title mt-3">Free new nail tech welcome text generator</h1>
      <p className="mt-4 text-muted">
        A new hire sitting empty is hours you pay for — and
        her first two weeks decide whether her book fills or
        she quietly leaves. Introduce her by name, say what
        she does best and when her book opens, let regulars
        hear it first, and end with two real openings. Pick
        your details below and get all three texts.
      </p>
      <div className="mt-8">
        <FreeNewTechTool />
      </div>
      <div className="mt-8">
        <ShareButton />
      </div>
      <div className="card mt-6 p-6">
        <h2 className="font-display text-xl font-semibold">New tech, full book</h2>
        <p className="mt-2 text-sm text-muted">Reserve a 14-day free trial spot.</p>
        <div className="mt-4">
          <WaitlistForm vi={false} />
        </div>
      </div>
      <MoreFreeTools current="/free-new-nail-tech-welcome-text-generator" />
    </main>
  );
}
