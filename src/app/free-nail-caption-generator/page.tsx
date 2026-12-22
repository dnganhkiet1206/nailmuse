import type { Metadata } from "next";
import FreeCaptionTool from "@/components/FreeCaptionTool";
import WaitlistForm from "@/components/WaitlistForm";
import MoreFreeTools from "@/components/MoreFreeTools";
import ShareButton from "@/components/ShareButton";
import FreeToolHonestyNote from "@/components/FreeToolHonestyNote";

export const metadata: Metadata = {
  title: "Free Nail Salon Caption Generator",
  description:
    "Free Instagram captions for nail salons: fill open chairs, showcase fresh sets, remind clients to rebook. No signup needed.",
  alternates: { canonical: "/free-nail-caption-generator" },
  openGraph: { title: "Free Nail Salon Caption Generator", description: "Free Instagram captions for nail salons: fill open chairs, showcase fresh sets, remind clients to rebook. No signup needed.", url: "/free-nail-caption-generator", type: "website" },
  twitter: { card: "summary_large_image", title: "Free Nail Salon Caption Generator", description: "Free Instagram captions for nail salons: fill open chairs, showcase fresh sets, remind clients to rebook. No signup needed." },
};

export default function Page() {
  return (
    <main className="app-dark mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <p className="eyebrow">Free tool · no signup</p>
      <h1 className="page-title mt-3">Free nail salon caption generator</h1>
      <p className="mt-4 text-muted">
        Pick your goal, add your salon and city, copy a caption that sounds like a
        real salon — not a robot. Built for busy owners who post between clients.
      </p>
      <FreeToolHonestyNote />
      <div className="mt-8">
        <FreeCaptionTool />
      </div>
      <div className="mt-8"><ShareButton /></div>
      <div className="card mt-6 p-6">
        <h2 className="font-display text-xl font-semibold">
          Get the full week written for you
        </h2>
        <p className="mt-2 text-sm text-muted">
          Reserve a 14-day free trial spot for your salon.
        </p>
        <div className="mt-4">
          <WaitlistForm vi={false} />
        </div>
      </div>
      <MoreFreeTools current="/free-nail-caption-generator" />
    </main>
  );
}
