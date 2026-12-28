import type { Metadata } from "next";
import FreeFullyBookedTool from "@/components/FreeFullyBookedTool";
import ShareButton from "@/components/ShareButton";
import WaitlistForm from "@/components/WaitlistForm";
import MoreFreeTools from "@/components/MoreFreeTools";

export const metadata: Metadata = {
  title: "Free Fully Booked Text Generator for Nail Salons",
  description:
    "A vague “sorry, we're full” sends her to the next salon. Thank her, name the full stretch, give two real next openings — reply 1 or 2 — and hold her pick. Free, no signup.",
  alternates: { canonical: "/free-fully-booked-text-generator" },
  openGraph: { title: "Free Fully Booked Text Generator for Nail Salons", description: "Turn turned-away clients into tomorrow's book: two real openings, reply 1 or 2, chair held. Free, no signup.", url: "/free-fully-booked-text-generator", type: "website" },
  twitter: { card: "summary_large_image", title: "Free Fully Booked Text Generator for Nail Salons", description: "Full today should mean booked tomorrow — not lost to the salon down the road. Free, no signup." },
};

export default function Page() {
  return (
    <main className="app-dark mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <p className="eyebrow">Free tool · no signup</p>
      <h1 className="page-title mt-3">Free fully booked text generator</h1>
      <p className="mt-4 text-muted">
        Every busy Saturday, clients you turn away walk to the
        next salon on Google — a vague &ldquo;sorry, we&rsquo;re
        full&rdquo; is an invitation to keep calling around. What
        keeps her is a fast, honest text: thank her for choosing
        you, name the full stretch plainly, give the next two
        real openings in the same message — reply 1 or 2 — say
        how long you will hold her pick, and book the sure thing
        now so she stops searching. Pick your openings below and
        get all three texts.
      </p>
      <div className="mt-8">
        <FreeFullyBookedTool />
      </div>
      <div className="mt-8">
        <ShareButton />
      </div>
      <div className="card mt-6 p-6">
        <h2 className="font-display text-xl font-semibold">Turn a full book into tomorrow&rsquo;s book</h2>
        <p className="mt-2 text-sm text-muted">Reserve a 14-day free trial spot.</p>
        <div className="mt-4">
          <WaitlistForm vi={false} />
        </div>
      </div>
      <MoreFreeTools current="/free-fully-booked-text-generator" />
    </main>
  );
}
