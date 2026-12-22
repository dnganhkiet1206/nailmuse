import type { Metadata } from "next";
import FreeWinBackTool from "@/components/FreeWinBackTool";
import ShareButton from "@/components/ShareButton";
import WaitlistForm from "@/components/WaitlistForm";
import MoreFreeTools from "@/components/MoreFreeTools";
import FreeToolHonestyNote from "@/components/FreeToolHonestyNote";

export const metadata: Metadata = {
  title: "Free Win-Back Client Text Generator for Nail Salons",
  description:
    "Bring lapsed nail clients back: copy-ready \"we miss you\" texts matched to how long she has been away — just past her cycle, drifted, or gone for months. Free, no signup.",
  alternates: { canonical: "/free-win-back-client-text-generator" },
  openGraph: { title: "Free Win-Back Client Text Generator", description: "Copy-ready win-back texts that bring lapsed nail clients back, with two real times and no blanket discount. Free, no signup.", url: "/free-win-back-client-text-generator", type: "website" },
  twitter: { card: "summary_large_image", title: "Free Win-Back Client Text Generator", description: "Copy-ready win-back texts that bring lapsed nail clients back, with two real times and no blanket discount. Free, no signup." },
};

export default function Page() {
  return (
    <main className="app-dark mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <p className="eyebrow">Free tool · no signup</p>
      <h1 className="page-title mt-3">Free win-back client text generator</h1>
      <p className="mt-4 text-muted">
        Most salons don&apos;t lose clients loudly — she just drifts past her
        usual 2–3 week cycle and never hears from you again. Pick how long
        she has been away, add two real open times, and copy a warm text that
        brings her back without discounting your whole menu.
      </p>
      <FreeToolHonestyNote />
      <div className="mt-8">
        <FreeWinBackTool />
      </div>
      <div className="mt-8">
        <ShareButton />
      </div>
      <div className="card mt-6 p-6">
        <h2 className="font-display text-xl font-semibold">Keep every client on cycle</h2>
        <p className="mt-2 text-sm text-muted">Reserve a 14-day free trial spot.</p>
        <div className="mt-4">
          <WaitlistForm vi={false} />
        </div>
      </div>
      <MoreFreeTools current="/free-win-back-client-text-generator" />
    </main>
  );
}
