import type { Metadata } from "next";
import JoinTokenAction from "@/components/JoinTokenAction";

export const metadata: Metadata = {
  title: "Confirm your signup",
  robots: { index: false, follow: false },
};

export default async function JoinConfirmPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  const token = typeof params.token === "string" ? params.token : "";
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center px-4 py-10">
      <JoinTokenAction mode="confirm" token={token} />
    </main>
  );
}
