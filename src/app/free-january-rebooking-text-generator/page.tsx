import type { Metadata } from "next";
import FreeJanuaryTool from "@/components/FreeJanuaryTool";
import ShareButton from "@/components/ShareButton";
import WaitlistForm from "@/components/WaitlistForm";
import MoreFreeTools from "@/components/MoreFreeTools";
import FreeToolHonestyNote from "@/components/FreeToolHonestyNote";

export const metadata: Metadata = {
  title: "Free January Rebooking Text Generator for Nail Salons",
  description:
    "Fill slow January chairs: copy-ready rebooking texts for December clients, overdue regulars and quiet-weekday regulars. Free, no signup.",
  alternates: { canonical: "/free-january-rebooking-text-generator" },
  openGraph: { title: "Free January Rebooking Text Generator for Nail Salons", description: "Copy-ready January rebooking texts that fill slow-season chairs. Free, no signup, copy in one tap.", url: "/free-january-rebooking-text-generator", type: "website" },
  twitter: { card: "summary_large_image", title: "Free January Rebooking Text Generator for Nail Salons", description: "Copy-ready January rebooking texts that fill slow-season chairs. Free, no signup, copy in one tap." },
};

export default function Page() {
  return (
    <main className="app-dark mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <p className="eyebrow">Free tool · no signup</p>
      <h1 className="page-title mt-3">Free January rebooking text generator</h1>
      <p className="mt-4 text-muted">
        January is the slow month salons win in December. Pre-book holiday
        clients before they leave the chair, text overdue regulars, and
        invite quiet-weekday regulars — with two real times, not a blanket
        discount.
      </p>
      <FreeToolHonestyNote />
      <div className="mt-8">
        <FreeJanuaryTool />
      </div>
      <div className="mt-8">
        <ShareButton />
      </div>
      <div className="card mt-6 p-6">
        <h2 className="font-display text-xl font-semibold">Get your whole January written</h2>
        <p className="mt-2 text-sm text-muted">Reserve a 14-day free trial spot.</p>
        <div className="mt-4">
          <WaitlistForm vi={false} />
        </div>
      </div>
      <MoreFreeTools current="/free-january-rebooking-text-generator" />
    </main>
  );
}
