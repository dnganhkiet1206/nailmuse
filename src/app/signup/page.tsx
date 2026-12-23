import type { Metadata } from "next";
import { redirect } from "next/navigation";
import AuthForm from "@/components/AuthForm";
import { getCurrentUser } from "@/lib/auth";
import { getUserById } from "@/lib/db";
import { getRequestLocale } from "@/lib/locale.server";
import { getMetaDictionary } from "@/lib/messages/meta";
import { isActivationSource, sanitizeSalonParam } from "@/lib/freeToolActivation";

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
  searchParams: Promise<{ ref?: string; from?: string; salon?: string }>;
}) {
  const user = await getCurrentUser();
  if (user && !user.isGuest) redirect("/app"); // demo guests convert here, keeping their work
  const { ref, from, salon } = await searchParams;
  const refId = Number(ref);
  const referrer =
    Number.isInteger(refId) && refId > 0 ? getUserById(refId) : null;
  return (
    <AuthForm
      mode="signup"
      invited={Boolean(referrer && !referrer.isGuest)}
      activationSource={isActivationSource(from) ? from : undefined}
      initialSalon={sanitizeSalonParam(salon)}
    />
  );
}
