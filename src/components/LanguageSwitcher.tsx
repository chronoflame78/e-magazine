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
    <nav aria-label={labels.label} className="flex items-center gap-1 rounded-full bg-accent/10 p-1 text-[13px] font-bold tracking-[0.1em]">
      {LOCALES.map((target) => {
        if (target === locale) {
          return (
            <span key={target} aria-current="true" className="rounded-full bg-accent px-3.5 py-1.5 text-white" lang={target}>
              {target.toUpperCase()}
            </span>
          );
        }
        const href = alternates[target];
        return (
          <span key={target} className="flex items-center gap-1">
            <Link
              href={href ?? `/${target}`}
              hrefLang={target}
              lang={target}
              onClick={() => rememberLocale(target)}
              title={href ? labels[target] : unavailableLabel}
              className="rounded-full px-3.5 py-1.5 text-accent hover:bg-accent/15"
              data-testid={`switch-${target}`}
            >
              {target.toUpperCase()}
            </Link>
            {!href && (
              <span className="hidden pr-3 text-xs font-normal tracking-normal text-muted sm:inline" data-testid="switch-unavailable">
                {unavailableLabel}
              </span>
            )}
          </span>
        );
      })}
    </nav>
  );
}
