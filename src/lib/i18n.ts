// UI strings and language helpers. Design: docs/features/reading-pages/design.md (D2, D11)
import en from "@/messages/en.json";
import vi from "@/messages/vi.json";
import { DEFAULT_LOCALE, hasLocale, type Locale } from "./locales";

export { DEFAULT_LOCALE, LOCALES, hasLocale, otherLocale, type Locale } from "./locales";

export type Messages = typeof vi;
// Compile-time check that both files have the same shape.
const messages: Record<Locale, Messages> = { vi, en };

export function getMessages(locale: Locale): Messages {
  return messages[locale];
}

/** Fills `{name}` placeholders: t("Stories by {name}", { name: "An" }). */
export function format(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in values ? String(values[key]) : match,
  );
}

export const LOCALE_COOKIE = "locale";

/**
 * Chooses the language for `/`: the reader's saved choice, then their browser's
 * preference (Accept-Language), then the default.
 */
export function pickLocale(cookie: string | undefined, acceptLanguage: string | null | undefined): Locale {
  if (cookie && hasLocale(cookie)) return cookie;

  const preferences = (acceptLanguage ?? "")
    .split(",")
    .map((part, index) => {
      const [tag, ...params] = part.trim().split(";");
      const q = params.map((p) => p.trim()).find((p) => p.startsWith("q="));
      const quality = q ? Number(q.slice(2)) : 1;
      return { lang: tag.split("-")[0].toLowerCase(), quality: Number.isFinite(quality) ? quality : 0, index };
    })
    .filter((p) => p.lang && p.quality > 0)
    .sort((a, b) => b.quality - a.quality || a.index - b.index);

  return preferences.find((p) => hasLocale(p.lang))?.lang as Locale | undefined ?? DEFAULT_LOCALE;
}

const DATE_LOCALES: Record<Locale, string> = { vi: "vi-VN", en: "en-GB" };

/** "20 tháng 11, 2026" / "20 November 2026", in Vietnam's time zone. */
export function formatDate(iso: string, locale: Locale): string {
  return new Intl.DateTimeFormat(DATE_LOCALES[locale], {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Ho_Chi_Minh",
  }).format(new Date(iso));
}
