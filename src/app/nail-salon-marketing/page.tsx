import type { Metadata } from "next";
import SeoLanding from "@/components/SeoLanding";

export const metadata: Metadata = {
  title: "Nail Salon Marketing That Fills Chairs — Polisha AI",
  description:
    "AI marketing for US nail salons: a week of posts in one click, fill empty appointments, bring clients back, and get more Google reviews.",
  alternates: { canonical: "/nail-salon-marketing" },
  openGraph: { title: "Nail Salon Marketing That Fills Chairs — Polisha AI", description: "AI marketing for US nail salons: a week of posts in one click, fill empty appointments, bring clients back, and get more Google reviews.", url: "/nail-salon-marketing", type: "website" },
  twitter: { card: "summary_large_image", title: "Nail Salon Marketing That Fills Chairs — Polisha AI", description: "AI marketing for US nail salons: a week of posts in one click, fill empty appointments, bring clients back, and get more Google reviews." },
};

export default function Page() {
  return (
    <SeoLanding
      eyebrow="Nail salon marketing"
      title="Marketing that fills chairs, not your evenings"
      body="Polisha AI writes your salon's posts, campaigns and client reminders around your real services and prices — so slow days get filled and regulars come back before they drift to another salon."
      bullets={[
        "Create my week: seven ready-to-post captions in one click, in your salon's voice.",
        "Fill open appointments with a post, story and SMS bundle in under a minute.",
        "Bring clients back: reminders prepared for everyone due for a fill, copied in one tap.",
        "More Google reviews with a counter card, request text and thank-you post kit.",
        "Photo to caption: turn today's set into tonight's post.",
      ]}
    />
  );
}
