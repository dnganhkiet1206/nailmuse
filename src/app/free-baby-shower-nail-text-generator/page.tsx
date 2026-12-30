import type { Metadata } from "next";
import FreeBabyShowerTool from "@/components/FreeBabyShowerTool";
import ShareButton from "@/components/ShareButton";
import WaitlistForm from "@/components/WaitlistForm";
import MoreFreeTools from "@/components/MoreFreeTools";

export const metadata: Metadata = {
  title: "Free Baby Shower Nail Text Generator for Salons",
  description:
    "A baby shower can fill a row of chairs: mom-to-be and her favorite people side by side, soft set matched to the theme. The host invite, group booking and shower-week texts. Free, no signup.",
  alternates: { canonical: "/free-baby-shower-nail-text-generator" },
  openGraph: { title: "Free Baby Shower Nail Text Generator for Salons", description: "Match her set to the dress, seat the whole court side by side. Free, no signup.", url: "/free-baby-shower-nail-text-generator", type: "website" },
  twitter: { card: "summary_large_image", title: "Free Baby Shower Nail Text Generator for Salons", description: "Win the baby shower row, year-round. Free, no signup." },
};

export default function Page() {
  return (
    <main className="app-dark mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <p className="eyebrow">Free tool · no signup</p>
      <h1 className="page-title mt-3">Free baby shower nail text generator</h1>
      <p className="mt-4 text-muted">
        A baby shower is a group booking hiding in plain sight:
        one host organizing for the mom-to-be, friends side by
        side in pedicure chairs, and a soft set matched to the
        theme. Small groups book one to two weeks ahead, larger
        groups earlier — year-round, including quiet weeks.
        Pick your details below and get the host invite, the
        group booking, and the shower-week text that seats the
        whole row at full price.
      </p>
      <div className="mt-8">
        <FreeBabyShowerTool />
      </div>
      <div className="mt-8">
        <ShareButton />
      </div>
      <div className="card mt-6 p-6">
        <h2 className="font-display text-xl font-semibold">Seat the whole shower</h2>
        <p className="mt-2 text-sm text-muted">Reserve a 14-day free trial spot.</p>
        <div className="mt-4">
          <WaitlistForm vi={false} />
        </div>
      </div>
      <MoreFreeTools current="/free-baby-shower-nail-text-generator" />
    </main>
  );
}
