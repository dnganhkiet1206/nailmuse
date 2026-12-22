import { getRequestLocale } from "@/lib/locale.server";
import { getErrorsDictionary } from "@/lib/messages/errors";

export default async function AppLoading() {
  const locale = await getRequestLocale();
  const t = getErrorsDictionary(locale);
  return (
    <div className="space-y-8" aria-busy="true" aria-label={t.loading}>
      <div className="space-y-3">
        <div className="skeleton h-3 w-24 rounded-full bg-sand" />
        <div className="skeleton h-9 w-72 max-w-full rounded-xl bg-sand" />
        <div className="skeleton h-4 w-96 max-w-full rounded bg-sand" />
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="card skeleton h-32" />
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        {[0, 1].map((i) => (
          <div key={i} className="card skeleton h-56" />
        ))}
      </div>
    </div>
  );
}
