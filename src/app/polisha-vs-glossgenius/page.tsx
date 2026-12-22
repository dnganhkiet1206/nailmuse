import type { Metadata } from "next";
import ComparisonPage from "@/components/ComparisonPage";
import { getComparison } from "@/lib/comparisons";

const comparison = getComparison("polisha-vs-glossgenius")!;

export const metadata: Metadata = {
  title: comparison.title,
  description: comparison.description,
  alternates: { canonical: "/polisha-vs-glossgenius" },
  openGraph: { title: comparison.title, description: comparison.description, url: "/polisha-vs-glossgenius", type: "website" },
  twitter: { card: "summary_large_image", title: comparison.title, description: comparison.description },
};

export default function Page() {
  return <ComparisonPage comparison={comparison} />;
}
