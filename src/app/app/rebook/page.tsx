import { redirect } from "next/navigation";
import RebookStudio from "@/components/RebookStudio";
import { getCurrentUser } from "@/lib/auth";
import { listClients } from "@/lib/db";

export const metadata = { title: "Rebook reminders" };

export default async function RebookPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return <RebookStudio initialClients={listClients(user.id)} />;
}
