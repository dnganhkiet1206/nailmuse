import type { Metadata } from "next";
import FreeVacationTool from "@/components/FreeVacationTool";
import ShareButton from "@/components/ShareButton";
import WaitlistForm from "@/components/WaitlistForm";
import MoreFreeTools from "@/components/MoreFreeTools";

export const metadata: Metadata = {
  title: "Free Vacation Nail Text Generator for Salons",
  description:
    "A trip is a full-price mani + pedi ticket: book 1–3 days before departure, seat travel buddies side by side, and win the welcome-home reset. Free, no signup.",
  alternates: { canonical: "/free-vacation-nail-text-generator" },
  openGraph: { title: "Free Vacation Nail Text Generator for Salons", description: "Before you go, travel buddies, welcome home. Free, no signup.", url: "/free-vacation-nail-text-generator", type: "website" },
  twitter: { card: "summary_large_image", title: "Free Vacation Nail Text Generator for Salons", description: "Turn one trip into a mani + pedi ticket and a regular. Free, no signup." },
};

export default function Page() {
  return (
    <main className="app-dark mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <p className="eyebrow">Free tool · no signup</p>
      <h1 className="page-title mt-3">Free vacation nail text generator</h1>
      <p className="mt-4 text-muted">
        Clients already fixed the departure date — the salon
        that times the chair 1–3 days before she leaves wins a
        full-price manicure and pedicure in one visit, her
        travel buddy in the chair beside her, and the
        welcome-home reset that turns a trip client into a
        regular. Pick your details below and get the three
        texts at full price.
      </p>
      <div className="mt-8">
        <FreeVacationTool />
      </div>
      <div className="mt-8">
        <ShareButton />
      </div>
      <div className="card mt-6 p-6">
        <h2 className="font-display text-xl font-semibold">From before you go to welcome home</h2>
        <p className="mt-2 text-sm text-muted">Reserve a 14-day free trial spot.</p>
        <div className="mt-4">
          <WaitlistForm vi={false} />
        </div>
      </div>
      <MoreFreeTools current="/free-vacation-nail-text-generator" />
    </main>
  );
}
