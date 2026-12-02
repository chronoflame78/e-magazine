// `/` → `/vi` or `/en`: saved choice, then browser language, then Vietnamese.
// No proxy/middleware on purpose (reading-pages D1, D2).
import { cookies, headers } from "next/headers";
import { LOCALE_COOKIE, pickLocale } from "@/lib/i18n";

export async function GET() {
  const locale = pickLocale((await cookies()).get(LOCALE_COOKIE)?.value, (await headers()).get("accept-language"));
  return new Response(null, {
    status: 307, // temporary: search engines should index /vi and /en, not /
    headers: {
      Location: `/${locale}`,
      Vary: "Cookie, Accept-Language",
      "Cache-Control": "private, no-store",
    },
  });
}
