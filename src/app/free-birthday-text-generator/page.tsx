import type { Metadata } from "next";
import FreeBirthdayTool from "@/components/FreeBirthdayTool";
import ShareButton from "@/components/ShareButton";
import WaitlistForm from "@/components/WaitlistForm";
import MoreFreeTools from "@/components/MoreFreeTools";

export const metadata: Metadata = {
  title: "Free Birthday Text Generator for Nail Salons",
  description:
    "Birthday clients are ready to treat themselves: copy-ready texts for the week before, her birthday week, and a warm belated note. Free, no signup.",
  alternates: { canonical: "/free-birthday-text-generator" },
  openGraph: { title: "Free Birthday Text Generator", description: "Copy-ready birthday texts that book her birthday set — a small treat, two real times, no blanket discount. Free, no signup.", url: "/free-birthday-text-generator", type: "website" },
  twitter: { card: "summary_large_image", title: "Free Birthday Text Generator", description: "Copy-ready birthday texts that book her birthday set — a small treat, two real times, no blanket discount. Free, no signup." },
};

export default function Page() {
  return (
    <main className="app-dark mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <p className="eyebrow">Free tool · no signup</p>
      <h1 className="page-title mt-3">Free birthday text generator</h1>
      <p className="mt-4 text-muted">
        Her birthday is the one day she already plans to treat herself.
        Text a few days before with a small treat and two real open times —
        and book the set before another salon does.
      </p>
      <div className="mt-8">
        <FreeBirthdayTool />
      </div>
      <div className="mt-8">
        <ShareButton />
      </div>
      <div className="card mt-6 p-6">
        <h2 className="font-display text-xl font-semibold">Never miss a birthday chair</h2>
        <p className="mt-2 text-sm text-muted">Reserve a 14-day free trial spot.</p>
        <div className="mt-4">
          <WaitlistForm vi={false} />
        </div>
      </div>
      <MoreFreeTools current="/free-birthday-text-generator" />
    </main>
  );
}
