import Link from "next/link";
import { BrandMark } from "@/components/AppShell";
import { getRequestLocale } from "@/lib/locale.server";
import { getErrorsDictionary } from "@/lib/messages/errors";

export const metadata = { title: "Page not found" };

export default async function NotFound() {
  const locale = await getRequestLocale();
  const t = getErrorsDictionary(locale);
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-cream px-4 text-center">
      <Link href="/" className="inline-flex">
        <BrandMark />
      </Link>
      <p className="eyebrow mt-10">404</p>
      <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
        {t.notFound.title}
      </h1>
      <p className="mt-3 max-w-md text-sm text-muted">{t.notFound.body}</p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link href="/" className="btn-primary">
          {t.notFound.home}
        </Link>
        <Link href="/app" className="btn-secondary">
          {t.notFound.workspace}
        </Link>
      </div>
    </div>
  );
}
