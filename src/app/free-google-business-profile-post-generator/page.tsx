import type { Metadata } from "next";
import FreeGbpTool from "@/components/FreeGbpTool";
import ShareButton from "@/components/ShareButton";
import WaitlistForm from "@/components/WaitlistForm";
import MoreFreeTools from "@/components/MoreFreeTools";
import FreeToolHonestyNote from "@/components/FreeToolHonestyNote";

export const metadata: Metadata = {
  title: "Free Google Business Profile Post Generator for Nail Salons",
  description:
    "Copy-ready Google Business Profile posts for nail salons: fill weekday chairs, showcase services, welcome new clients. Free, no signup.",
  alternates: { canonical: "/free-google-business-profile-post-generator" },
  openGraph: { title: "Free Google Business Profile Post Generator for Nail Salons", description: "Copy-ready Google Business Profile posts for nail salons. Free, no signup, copy in one tap.", url: "/free-google-business-profile-post-generator", type: "website" },
  twitter: { card: "summary_large_image", title: "Free Google Business Profile Post Generator for Nail Salons", description: "Copy-ready Google Business Profile posts for nail salons. Free, no signup, copy in one tap." },
};

export default function Page() {
  return (
    <main className="app-dark mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <p className="eyebrow">Free tool · no signup</p>
      <h1 className="page-title mt-3">Free Google Business Profile post generator</h1>
      <p className="mt-4 text-muted">
        Nearby clients find your salon on Google Maps first. A fresh post every
        week shows your profile is alive — pick a goal, copy a post, add a real
        photo of your work.
      </p>
      <FreeToolHonestyNote />
      <div className="mt-8">
        <FreeGbpTool />
      </div>
      <div className="mt-8">
        <ShareButton />
      </div>
      <div className="card mt-6 p-6">
        <h2 className="font-display text-xl font-semibold">Get your whole week written</h2>
        <p className="mt-2 text-sm text-muted">Reserve a 14-day free trial spot.</p>
        <div className="mt-4">
          <WaitlistForm vi={false} />
        </div>
      </div>
      <MoreFreeTools current="/free-google-business-profile-post-generator" />
    </main>
  );
}
