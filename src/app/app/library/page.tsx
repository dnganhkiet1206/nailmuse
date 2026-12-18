import { redirect } from "next/navigation";
import LibraryView from "@/components/LibraryView";
import { getCurrentUser } from "@/lib/auth";
import { listContent } from "@/lib/db";

export const metadata = { title: "Library" };

export default async function LibraryPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const items = listContent(user.id);

  return <LibraryView initialItems={items} />;
}
