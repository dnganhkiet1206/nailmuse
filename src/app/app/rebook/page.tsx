import { redirect } from "next/navigation";
import RebookStudio from "@/components/RebookStudio";
import { getCurrentUser } from "@/lib/auth";
import { listClients } from "@/lib/db";
import { getRequestLocale } from "@/lib/locale.server";
import { getMetaDictionary } from "@/lib/messages/meta";

export async function generateMetadata() {
  const locale = await getRequestLocale();
  return { title: getMetaDictionary(locale).rebook };
}

export default async function RebookPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return <RebookStudio initialClients={listClients(user.id)} />;
}
