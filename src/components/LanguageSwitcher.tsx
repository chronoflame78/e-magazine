"use client";

// Links to the same content in the other language, or to that language's home page
// when it isn't translated yet (reading-pages D10). Remembers the choice in a cookie,
// which `/` uses next time.
import Link from "next/link";
import { LOCALES, type Locale } from "@/lib/locales";

const COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

function rememberLocale(target: Locale) {
  document.cookie = `locale=${target}; path=/; max-age=${COOKIE_MAX_AGE}; samesite=lax`;
}

export function LanguageSwitcher({
  locale,
  alternates,
  labels,
  unavailableLabel,
}: {
  locale: Locale;
  alternates: Partial<Record<Locale, string>>;
  labels: { label: string } & Record<Locale, string>;
  unavailableLabel: string;
}) {
  return (
    <nav aria-label={labels.label} className="flex items-center gap-3 text-sm">
      {LOCALES.map((target) => {
        if (target === locale) {
          return (
            <span key={target} aria-current="true" className="font-semibold text-ink" lang={target}>
              {target.toUpperCase()}
            </span>
          );
        }
        const href = alternates[target];
        return (
          <span key={target} className="flex items-center gap-2">
            <Link
              href={href ?? `/${target}`}
              hrefLang={target}
              lang={target}
              onClick={() => rememberLocale(target)}
              title={href ? labels[target] : unavailableLabel}
              className="text-muted underline-offset-4 hover:text-accent hover:underline"
              data-testid={`switch-${target}`}
            >
              {target.toUpperCase()}
            </Link>
            {!href && (
              <span className="hidden text-xs text-muted sm:inline" data-testid="switch-unavailable">
                {unavailableLabel}
              </span>
            )}
          </span>
        );
      })}
    </nav>
  );
}
