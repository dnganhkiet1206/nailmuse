import type { Metadata } from "next";
import ForgotPasswordForm from "@/components/ForgotPasswordForm";
import { getRequestLocale } from "@/lib/locale.server";
import { getMetaDictionary } from "@/lib/messages/meta";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getRequestLocale();
  return {
    title: getMetaDictionary(locale).forgotPassword,
    robots: { index: false },
  };
}

export default function ForgotPasswordPage() {
  return <ForgotPasswordForm />;
}
