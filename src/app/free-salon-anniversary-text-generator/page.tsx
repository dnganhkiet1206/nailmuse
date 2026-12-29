import type { Metadata } from "next";
import FreeAnniversaryTool from "@/components/FreeAnniversaryTool";
import ShareButton from "@/components/ShareButton";
import WaitlistForm from "@/components/WaitlistForm";
import MoreFreeTools from "@/components/MoreFreeTools";

export const metadata: Metadata = {
  title: "Free Salon Anniversary Thank-You Text Generator for Nail Salons",
  description:
    "Celebrating your salon anniversary? Thank regulars first, reopen quiet clients, fill quiet weekday chairs — a small perk, never a blanket discount. Free, no signup.",
  alternates: { canonical: "/free-salon-anniversary-text-generator" },
  openGraph: { title: "Free Salon Anniversary Thank-You Text Generator for Nail Salons", description: "Regulars first, quiet clients next, public last: anniversary chairs filled at full price. Free, no signup.", url: "/free-salon-anniversary-text-generator", type: "website" },
  twitter: { card: "summary_large_image", title: "Free Salon Anniversary Thank-You Text Generator for Nail Salons", description: "Thank your regulars, fill quiet chairs. Free, no signup." },
};

export default function Page() {
  return (
    <main className="app-dark mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <p className="eyebrow">Free tool · no signup</p>
      <h1 className="page-title mt-3">Free salon anniversary thank-you text generator</h1>
      <p className="mt-4 text-muted">
        Your anniversary is the one honest reason to message
        every client you have ever served — without sounding
        like another sale. Regulars hear first, quiet clients
        get the softest reason to return, and the public gets
        the last chairs. A small thank-you in quiet weekday
        slots fills the week at full price; a blanket discount
        only teaches clients to wait for the next sale. Pick
        your details below and get all three texts.
      </p>
      <div className="mt-8">
        <FreeAnniversaryTool />
      </div>
      <div className="mt-8">
        <ShareButton />
      </div>
      <div className="card mt-6 p-6">
        <h2 className="font-display text-xl font-semibold">Thank your regulars, fill quiet chairs</h2>
        <p className="mt-2 text-sm text-muted">Reserve a 14-day free trial spot.</p>
        <div className="mt-4">
          <WaitlistForm vi={false} />
        </div>
      </div>
      <MoreFreeTools current="/free-salon-anniversary-text-generator" />
    </main>
  );
}
