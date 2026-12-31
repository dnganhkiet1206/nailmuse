import type { Metadata } from "next";
import FreeSnowbirdTool from "@/components/FreeSnowbirdTool";
import ShareButton from "@/components/ShareButton";
import WaitlistForm from "@/components/WaitlistForm";
import MoreFreeTools from "@/components/MoreFreeTools";

export const metadata: Metadata = {
  title: "Free Snowbird Nail Text Generator for Salons",
  description:
    "One winter resident is a whole season of chairs: win the arrival-week chair, book the same weekday rhythm all season, and seat visiting guests side by side. Free, no signup.",
  alternates: { canonical: "/free-snowbird-nail-text-generator" },
  openGraph: { title: "Free Snowbird Nail Text Generator for Salons", description: "Arrival week, season rhythm, visiting guests. Free, no signup.", url: "/free-snowbird-nail-text-generator", type: "website" },
  twitter: { card: "summary_large_image", title: "Free Snowbird Nail Text Generator for Salons", description: "Turn one winter resident into a season of full-price chairs. Free, no signup." },
};

export default function Page() {
  return (
    <main className="app-dark mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <p className="eyebrow">Free tool · no signup</p>
      <h1 className="page-title mt-3">Free snowbird nail text generator</h1>
      <p className="mt-4 text-muted">
        Winter residents stay for months, not days — and the
        salon that wins the arrival-week chair wins the whole
        season. Book the same weekday rhythm all season, seat
        visiting friends and family side by side, and she
        returns next year to whoever held her chairs. Pick
        your details below and get the three texts at full
        price.
      </p>
      <div className="mt-8">
        <FreeSnowbirdTool />
      </div>
      <div className="mt-8">
        <ShareButton />
      </div>
      <div className="card mt-6 p-6">
        <h2 className="font-display text-xl font-semibold">From arrival week to a whole season</h2>
        <p className="mt-2 text-sm text-muted">Reserve a 14-day free trial spot.</p>
        <div className="mt-4">
          <WaitlistForm vi={false} />
        </div>
      </div>
      <MoreFreeTools current="/free-snowbird-nail-text-generator" />
    </main>
  );
}
