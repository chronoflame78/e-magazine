import Link from "next/link";
import { getMessages, type Locale } from "@/lib/i18n";
import { getMenu, type Alternates } from "@/lib/queries";
import { MenuCard } from "./ArticleCard";
import { LanguageSwitcher } from "./LanguageSwitcher";

/**
 * Masthead and the ochre menu bar (reading-pages K1, K2, R5). Home and About are fixed
 * links; the sections after them are the top-level categories. Hovering or tabbing into a
 * section opens its panel (subcategories + 3 newest articles) with CSS only.
 * Rendered by each page (not the layout): the language switcher needs the page's URLs.
 */
export async function SiteHeader({ locale, alternates }: { locale: Locale; alternates: Alternates }) {
  const m = getMessages(locale);
  const menu = await getMenu(locale);
  const link = "block px-3 py-3 text-[15px] font-bold uppercase tracking-[0.06em] text-white/95 hover:bg-accent-dark hover:text-white";

  return (
    <header>
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:bg-paper focus:p-2">
        {m.nav.skipToContent}
      </a>
      <div className="mx-auto flex max-w-[1140px] items-center justify-end gap-4 px-5 pt-4 xl:px-0">
        <LanguageSwitcher
          locale={locale}
          alternates={alternates}
          labels={{ label: m.switcher.label, vi: m.switcher.vi, en: m.switcher.en }}
          unavailableLabel={m.switcher.unavailable}
        />
      </div>

      {/* Masthead: the Khuổi Hoa wordmark and tagline (K1) */}
      <div className="mx-auto max-w-[1140px] px-5 pb-7 pt-5 sm:pt-8 xl:px-0">
        <Link href={`/${locale}`} className="inline-block text-accent">
          <span className="block text-[52px] font-bold leading-[0.9] tracking-[-0.02em] sm:text-[96px] lg:text-[128px]">{m.site.name}</span>
          <span className="mt-3 block pl-1 text-[13px] font-semibold uppercase tracking-[0.22em] text-accent-dark sm:text-base">{m.site.tagline}</span>
        </Link>
      </div>

      <nav aria-label={m.nav.menu} className="sticky top-0 z-30 bg-paper/0">
        <div className="relative mx-auto max-w-[1140px] bg-accent xl:px-0">
          {/* Mobile: native disclosure, no JavaScript */}
          <details className="group md:hidden">
            <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-3 text-[15px] font-bold uppercase tracking-[0.06em] text-white">
              {m.nav.menu} <span className="transition group-open:rotate-180">▾</span>
            </summary>
            <ul className="space-y-1 bg-paper px-4 pb-5 pt-2 shadow-lg">
              <li>
                <Link href={`/${locale}`} className="block py-2 font-bold uppercase tracking-[0.08em]">
                  {m.nav.home}
                </Link>
              </li>
              <li>
                <Link href={`/${locale}/about`} className="block py-2 font-bold uppercase tracking-[0.08em]">
                  {m.nav.about}
                </Link>
              </li>
              {menu.map((c) => (
                <li key={c.id}>
                  <Link href={`/${locale}/category/${c.slug}`} className="block py-2 font-bold uppercase tracking-[0.08em]">
                    {c.name}
                  </Link>
                  {c.children.length > 0 && (
                    <ul className="mb-2 grid grid-cols-2 gap-x-4 gap-y-1 pl-3 text-sm text-muted">
                      {c.children.map((child) => (
                        <li key={child.id}>
                          <Link href={`/${locale}/category/${child.slug}`} className="block py-1 hover:text-accent">
                            {child.name}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              ))}
            </ul>
          </details>

          {/* Desktop: the bar with a panel per section */}
          <ul className="hidden flex-wrap items-stretch px-1 md:flex">
            <li>
              <Link href={`/${locale}`} className={link}>
                {m.nav.home}
              </Link>
            </li>
            <li>
              <Link href={`/${locale}/about`} className={link}>
                {m.nav.about}
              </Link>
            </li>
            {menu.map((c) => (
              <li key={c.id} className="group">
                <Link href={`/${locale}/category/${c.slug}`} className={`${link} group-hover:bg-[#d39a3d] group-focus-within:bg-[#d39a3d]`}>
                  {c.name}
                </Link>
                {(c.children.length > 0 || c.latest.length > 0) && (
                  <div className="invisible absolute inset-x-0 top-full z-40 grid bg-[#f0f0f0] opacity-0 shadow-xl transition group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100 lg:grid-cols-[260px_1fr]">
                    {c.children.length > 0 ? (
                      <ul className="flex flex-col justify-center gap-1 bg-[#e6e6e6] px-6 py-8 text-center">
                        {c.children.map((child) => (
                          <li key={child.id}>
                            <Link href={`/${locale}/category/${child.slug}`} className="block py-2 text-sm font-bold uppercase tracking-[0.08em] text-ink hover:text-accent">
                              {child.name}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <div className="hidden bg-[#e6e6e6] lg:block" />
                    )}
                    <div className="px-8 py-8">
                      <div className="mb-6 flex items-baseline justify-between">
                        <p className="text-3xl font-normal uppercase tracking-[0.2em] text-ink">{c.name}</p>
                        <Link href={`/${locale}/category/${c.slug}`} className="text-xs uppercase tracking-[0.15em] text-ink hover:text-accent">
                          {m.list.seeAll}
                        </Link>
                      </div>
                      {c.latest.length > 0 ? (
                        <div className="grid grid-cols-3 gap-6">
                          {c.latest.map((a) => (
                            <MenuCard key={a.id} article={a} locale={locale} />
                          ))}
                        </div>
                      ) : (
                        <p className="text-sm text-muted">{m.list.empty}</p>
                      )}
                    </div>
                  </div>
                )}
              </li>
            ))}
          </ul>
        </div>
      </nav>
    </header>
  );
}
