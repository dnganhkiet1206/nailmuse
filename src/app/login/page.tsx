import type { Metadata } from "next";
import { redirect } from "next/navigation";
import AuthForm from "@/components/AuthForm";
import { getCurrentUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Log in",
  alternates: { canonical: "/login" },
};

export default async function LoginPage() {
  const user = await getCurrentUser();
  if (user) redirect("/app");
  return <AuthForm mode="login" />;
}
