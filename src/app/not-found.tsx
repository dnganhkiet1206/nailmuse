import Link from "next/link";
import { BrandMark } from "@/components/AppShell";

export const metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-cream px-4 text-center">
      <Link href="/" className="inline-flex">
        <BrandMark />
      </Link>
      <p className="eyebrow mt-10">404</p>
      <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
        This page took a nail break
      </h1>
      <p className="mt-3 max-w-md text-sm text-muted">
        We couldn’t find the page you were looking for. Head back home or open
        your workspace to keep creating.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link href="/" className="btn-primary">
          Back to home
        </Link>
        <Link href="/app" className="btn-secondary">
          Open workspace
        </Link>
      </div>
    </div>
  );
}
