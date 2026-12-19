import type { Metadata } from "next";
import type { ReactNode } from "react";
import { getRequestLocale } from "@/lib/locale.server";
import { getMetaDictionary } from "@/lib/messages/meta";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getRequestLocale();
  return {
    title: getMetaDictionary(locale).verifyEmail,
    robots: { index: false },
  };
}

export default function VerifyEmailLayout({ children }: { children: ReactNode }) {
  return children;
}
