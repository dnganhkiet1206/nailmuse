import type { Metadata, Viewport } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import { siteUrl } from "@/lib/site";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin", "vietnamese"],
  display: "swap",
});

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin", "vietnamese"],
  display: "swap",
});

const siteDescription =
  "NailMuse writes your social posts, promos, review requests and client win-backs in seconds — built for US nail salons. Works alongside your booking software.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: {
    default: "NailMuse — AI Marketing Assistant for Nail Salons",
    template: "%s · NailMuse",
  },
  description: siteDescription,
  alternates: { canonical: "/" },
  applicationName: "NailMuse",
  appleWebApp: {
    capable: true,
    title: "NailMuse",
    statusBarStyle: "default",
  },
  keywords: [
    "nail salon marketing",
    "AI captions for nail salons",
    "nail salon social media",
    "nail tech captions",
    "salon SMS marketing",
    "Google review requests nail salon",
  ],
  openGraph: {
    type: "website",
    siteName: "NailMuse",
    title: "NailMuse — AI Marketing Assistant for Nail Salons",
    description: siteDescription,
    url: "/",
  },
  twitter: {
    card: "summary_large_image",
    title: "NailMuse — AI Marketing Assistant for Nail Salons",
    description: siteDescription,
  },
};

/** Plum browser chrome on mobile; the app is light-only by design. */
export const viewport: Viewport = {
  themeColor: "#47233a",
  colorScheme: "light",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${playfair.variable} h-full antialiased`}
    >
      <body className="min-h-full">{children}</body>
    </html>
  );
}
