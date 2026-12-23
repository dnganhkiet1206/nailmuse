import type { Metadata, Viewport } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import LocaleProvider from "@/components/LocaleProvider";
import RevealObserver from "@/components/RevealObserver";
import { getRequestLocale } from "@/lib/locale.server";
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
  // Mọi heading font-display đều font-semibold (600) — một weight tĩnh.
  weight: "600",
});

const siteDescription =
  "Polisha AI fills empty chairs for US nail salons: a week of posts, same-day promos, rebook reminders and Google review requests in seconds. English & Vietnamese interface, works alongside your booking software.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: {
    default: "Polisha AI — AI Marketing Assistant for Nail Salons",
    template: "%s · Polisha AI",
  },
  description: siteDescription,
  alternates: { canonical: "/" },
  applicationName: "Polisha AI",
  appleWebApp: {
    capable: true,
    title: "Polisha AI",
    statusBarStyle: "black-translucent",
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
    siteName: "Polisha AI",
    title: "Polisha AI — AI Marketing Assistant for Nail Salons",
    description: siteDescription,
    url: "/",
  },
  twitter: {
    card: "summary_large_image",
    title: "Polisha AI — AI Marketing Assistant for Nail Salons",
    description: siteDescription,
  },
};

/** Plum browser chrome on mobile; the app is light-only by design. */
export const viewport: Viewport = {
  themeColor: "#171310",
  colorScheme: "dark",
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const locale = await getRequestLocale();
  return (
    <html
      lang={locale}
      className={`${inter.variable} ${playfair.variable} h-full antialiased`}
    >
      <body className="min-h-full">
        <LocaleProvider initialLocale={locale}>
          <RevealObserver />
          {children}
        </LocaleProvider>
      </body>
    </html>
  );
}
