import { redirect } from "next/navigation";
import { getLocale } from "@/lib/locale";
import LibraryView from "@/components/LibraryView";
import { getCurrentUser } from "@/lib/auth";
import { countContent, listContent } from "@/lib/db";

export const metadata = { title: "Library" };

export default async function LibraryPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const items = listContent(user.id, { limit: 300 });
  const total = countContent(user.id);

  return <LibraryView initialItems={items} total={total} locale={await getLocale()} />;
}
