import type { Metadata } from "next";
import ResetPasswordForm from "@/components/ResetPasswordForm";
import { getRequestLocale } from "@/lib/locale.server";
import { getMetaDictionary } from "@/lib/messages/meta";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getRequestLocale();
  return {
    title: getMetaDictionary(locale).resetPassword,
    robots: { index: false },
  };
}

export default function ResetPasswordPage() {
  return <ResetPasswordForm />;
}
