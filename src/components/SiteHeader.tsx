import Link from "next/link";
import { getMessages, type Locale } from "@/lib/i18n";
import { getNavCategories, type Alternates } from "@/lib/queries";
import { LanguageSwitcher } from "./LanguageSwitcher";

/**
 * Rendered by each page (not the layout) because the language switcher needs to know
 * the current page's URL in the other language.
 */
export async function SiteHeader({ locale, alternates }: { locale: Locale; alternates: Alternates }) {
  const m = getMessages(locale);
  const nav = await getNavCategories(locale);

  return (
    <header className="border-b border-rule">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:bg-paper focus:p-2">
        {m.nav.skipToContent}
      </a>
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 pt-5 sm:px-8">
        <p className="hidden text-xs uppercase tracking-[0.2em] text-muted sm:block">{m.site.tagline}</p>
        <LanguageSwitcher
          locale={locale}
          alternates={alternates}
          labels={{ label: m.switcher.label, vi: m.switcher.vi, en: m.switcher.en }}
          unavailableLabel={m.switcher.unavailable}
        />
      </div>
      <div className="mx-auto max-w-6xl px-5 py-6 text-center sm:px-8">
        <Link href={`/${locale}`} className="font-serif text-4xl font-bold tracking-tight sm:text-5xl">
          {m.site.name}
        </Link>
      </div>
      <nav aria-label={m.nav.menu} className="border-t border-rule">
        {/* Mobile: native disclosure, no JavaScript */}
        <details className="group mx-auto max-w-6xl px-5 sm:hidden">
          <summary className="cursor-pointer list-none py-3 text-sm font-medium uppercase tracking-wider">
            {m.nav.menu} <span className="inline-block transition group-open:rotate-180">▾</span>
          </summary>
          <ul className="space-y-3 pb-4">
            {nav.map((c) => (
              <li key={c.id}>
                <Link href={`/${locale}/category/${c.slug}`} className="font-medium">
                  {c.name}
                </Link>
                {c.children.length > 0 && (
                  <ul className="mt-2 space-y-2 pl-4 text-sm text-muted">
                    {c.children.map((child) => (
                      <li key={child.id}>
                        <Link href={`/${locale}/category/${child.slug}`}>{child.name}</Link>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
        </details>
        <ul className="mx-auto hidden max-w-6xl justify-center gap-8 px-8 py-3 text-sm font-medium uppercase tracking-wider sm:flex">
          {nav.map((c) => (
            <li key={c.id} className="group relative">
              <Link href={`/${locale}/category/${c.slug}`} className="hover:text-accent">
                {c.name}
              </Link>
              {c.children.length > 0 && (
                <ul className="invisible absolute left-1/2 top-full z-10 mt-3 min-w-48 -translate-x-1/2 border border-rule bg-paper p-3 text-left normal-case tracking-normal opacity-0 shadow-sm transition group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
                  {c.children.map((child) => (
                    <li key={child.id}>
                      <Link href={`/${locale}/category/${child.slug}`} className="block px-2 py-1.5 hover:text-accent">
                        {child.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
