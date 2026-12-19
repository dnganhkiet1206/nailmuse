import { redirect } from "next/navigation";
import LibraryView from "@/components/LibraryView";
import { getCurrentUser } from "@/lib/auth";
import { countContent, listContent } from "@/lib/db";
import { getRequestLocale } from "@/lib/locale.server";
import { getMetaDictionary } from "@/lib/messages/meta";

export async function generateMetadata() {
  const locale = await getRequestLocale();
  return { title: getMetaDictionary(locale).library };
}

export default async function LibraryPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const items = listContent(user.id, { limit: 300 });
  const total = countContent(user.id);

  return <LibraryView initialItems={items} total={total} />;
}
