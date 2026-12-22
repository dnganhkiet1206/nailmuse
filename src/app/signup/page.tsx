import type { Metadata } from "next";
import { redirect } from "next/navigation";
import AuthForm from "@/components/AuthForm";
import { getCurrentUser } from "@/lib/auth";
import { getUserById } from "@/lib/db";
import { getRequestLocale } from "@/lib/locale.server";
import { getMetaDictionary } from "@/lib/messages/meta";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getRequestLocale();
  return {
    title: getMetaDictionary(locale).signup,
    alternates: { canonical: "/signup" },
  };
}

export default async function SignupPage({
  searchParams,
}: {
  searchParams: Promise<{ ref?: string }>;
}) {
  const user = await getCurrentUser();
  if (user && !user.isGuest) redirect("/app"); // demo guests convert here, keeping their work
  const { ref } = await searchParams;
  const refId = Number(ref);
  const referrer =
    Number.isInteger(refId) && refId > 0 ? getUserById(refId) : null;
  return <AuthForm mode="signup" invited={Boolean(referrer && !referrer.isGuest)} />;
}
