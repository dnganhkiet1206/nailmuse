import type { Metadata } from "next";
import { redirect } from "next/navigation";
import AuthForm from "@/components/AuthForm";
import { getCurrentUser } from "@/lib/auth";
import { getRequestLocale } from "@/lib/locale.server";
import { getMetaDictionary } from "@/lib/messages/meta";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getRequestLocale();
  return {
    title: getMetaDictionary(locale).signup,
    alternates: { canonical: "/signup" },
  };
}

export default async function SignupPage() {
  const user = await getCurrentUser();
  if (user) redirect("/app");
  return <AuthForm mode="signup" />;
}
