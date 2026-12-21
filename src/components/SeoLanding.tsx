import Link from "next/link";
import WaitlistForm from "./WaitlistForm";

export default function SeoLanding({
  eyebrow,
  title,
  body,
  bullets,
  vi = false,
}: {
  eyebrow: string;
  title: string;
  body: string;
  bullets: string[];
  vi?: boolean;
}) {
  return (
    <main className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <p className="eyebrow">{eyebrow}</p>
      <h1 className="page-title mt-3">{title}</h1>
      <p className="mt-4 text-base leading-relaxed text-muted">{body}</p>
      <ul className="mt-8 space-y-3">
        {bullets.map((b) => (
          <li key={b} className="flex gap-3 text-sm leading-relaxed">
            <span aria-hidden="true" className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-rose" />
            <span>{b}</span>
          </li>
        ))}
      </ul>
      <div className="card mt-10 p-6">
        <h2 className="font-display text-xl font-semibold">
          {vi ? "Giữ chỗ dùng thử 14 ngày" : "Reserve a 14-day free trial"}
        </h2>
        <div className="mt-4">
          <WaitlistForm vi={vi} />
        </div>
        <p className="mt-4 text-sm text-muted">
          {vi ? "Muốn xem ngay? " : "Want to look around first? "}
          <Link href="/signup" className="font-semibold text-rose-dark hover:underline">
            {vi ? "Tạo tài khoản miễn phí" : "Create a free account"}
          </Link>
        </p>
      </div>
    </main>
  );
}
