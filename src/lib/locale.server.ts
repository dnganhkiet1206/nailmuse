import { cookies, headers } from "next/headers";
import { LOCALE_COOKIE, resolveLocale, type Locale } from "./i18n";

/**
 * Server-side locale for the current request: explicit ?lang=, then the
 * saved cookie, then the browser's Accept-Language header.
 */
export async function getRequestLocale(
  explicit?: string | null,
): Promise<Locale> {
  const [cookieStore, headerList] = await Promise.all([cookies(), headers()]);
  return resolveLocale({
    explicit,
    cookie: cookieStore.get(LOCALE_COOKIE)?.value,
    acceptLanguage: headerList.get("accept-language"),
  });
}
