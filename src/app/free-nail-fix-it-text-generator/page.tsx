import type { Metadata } from "next";
import FreeFixItTool from "@/components/FreeFixItTool";
import ShareButton from "@/components/ShareButton";
import WaitlistForm from "@/components/WaitlistForm";
import MoreFreeTools from "@/components/MoreFreeTools";

export const metadata: Metadata = {
  title: "Free Nail Fix-It & Service Recovery Text Generator for Salons",
  description:
    "A client just sent a photo of a chipped or lifted nail. Reply with a calm free-fix text inside your guarantee window, a kind repair price after it, and a post that publishes your policy. Free, no signup.",
  alternates: { canonical: "/free-nail-fix-it-text-generator" },
  openGraph: { title: "Free Nail Fix-It & Service Recovery Text Generator for Salons", description: "Turn a complaint into a regular: free-fix reply, kind repair price, and a fix-it guarantee post. Free, no signup.", url: "/free-nail-fix-it-text-generator", type: "website" },
  twitter: { card: "summary_large_image", title: "Free Nail Fix-It & Service Recovery Text Generator for Salons", description: "Calm texts for chipped, lifted and broken nails — your window, your repair price. Free, no signup." },
};

export default function Page() {
  return (
    <main className="app-dark mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <p className="eyebrow">Free tool · no signup</p>
      <h1 className="page-title mt-3">Free nail fix-it text generator</h1>
      <p className="mt-4 text-muted">
        Every salon gets the photo: a lifted nail, a chip on day three, a
        shape she doesn&apos;t love. How you answer decides whether she
        comes back — or writes the review. Reply fast, ask for the photo,
        fix it free inside your guarantee window, and price later
        breakage kindly and clearly.
      </p>
      <div className="mt-8">
        <FreeFixItTool />
      </div>
      <div className="mt-8">
        <ShareButton />
      </div>
      <div className="card mt-6 p-6">
        <h2 className="font-display text-xl font-semibold">Keep the client you just saved</h2>
        <p className="mt-2 text-sm text-muted">Reserve a 14-day free trial spot.</p>
        <div className="mt-4">
          <WaitlistForm vi={false} />
        </div>
      </div>
      <MoreFreeTools current="/free-nail-fix-it-text-generator" />
    </main>
  );
}
