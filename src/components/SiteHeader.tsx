import Link from "next/link";
import { getMessages, type Locale } from "@/lib/i18n";
import { getMenu, type Alternates } from "@/lib/queries";
import { MenuCard } from "./ArticleCard";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { PressMenuCard } from "./PressSection";
import { pressItems, pressPage } from "@/lib/press";

/**
 * Masthead (the brocade logo on a white veil over the valley photo) and the brocade-red
 * menu bar (reading-pages K1, K2, R5, R16). Home and About are fixed
 * links; the sections after them are the top-level categories. Hovering or tabbing into a
 * section opens its panel (subcategories + 3 newest articles) with CSS only.
 * Rendered by each page (not the layout): the language switcher needs the page's URLs.
 */
export async function SiteHeader({ locale, alternates, current }: { locale: Locale; alternates: Alternates; current?: string }) {
  const m = getMessages(locale);
  const menu = await getMenu(locale);
  const link = "block px-3 py-3 text-[15px] font-bold uppercase tracking-[0.06em] text-white/95 hover:bg-brocade hover:text-white";
  // The active item (design R16: white text, gold underline): Home, About, or the section
  // holding the page (a category, one of its subsections, or an article in either).
  const here = current ?? alternates[locale];
  const categoryPath = (slug: string) => `/${locale}/category/${slug}`;
  const isActive = (path: string, children: { slug: string }[] = []) => here === path || children.some((c) => here === categoryPath(c.slug));
  const exact = (path: string) => (alternates[locale] === path ? "page" : undefined);
  const activeBar = "text-white shadow-[inset_0_-3px_0_var(--color-gold-light)]";
  const activeList = "text-accent";

  return (
    <>
      <header className="masthead-veil">
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:bg-paper focus:p-2">
          {m.nav.skipToContent}
        </a>
        <div className="mx-auto flex max-w-[1180px] flex-wrap items-center justify-between gap-4 px-5 pt-4">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#5a4a2c] sm:text-[13px]">{m.site.label}</p>
          <LanguageSwitcher
            locale={locale}
            alternates={alternates}
            labels={{ label: m.switcher.label, vi: m.switcher.vi, en: m.switcher.en }}
            unavailableLabel={m.switcher.unavailable}
          />
        </div>

        {/* Masthead: the logo and tagline (K1). The logo has a white background, which
            multiply blends into the veil. */}
        <div className="px-5 pb-10 pt-3 text-center sm:pb-14">
          <Link href={`/${locale}`} className="mx-auto block w-[min(860px,94%)]">
            {/* eslint-disable-next-line @next/next/no-img-element -- static asset, no optimizer on Workers */}
            <img
              src="/brand/khuoi-hoa-logo-860.webp"
              srcSet="/brand/khuoi-hoa-logo-860.webp 860w, /brand/khuoi-hoa-logo-1720.webp 1720w"
              sizes="(min-width: 915px) 860px, 94vw"
              width={860}
              height={287}
              alt={m.site.logoAlt}
              fetchPriority="high"
              className="block h-auto w-full mix-blend-multiply"
            />
          </Link>
          <p className="mt-3 text-[13px] font-semibold uppercase tracking-[0.32em] text-accent sm:text-[15px]">{m.site.tagline}</p>
        </div>
      </header>

      {/* Outside <header> so it stays pinned while the whole page scrolls (sticky only
          works within its parent). */}
      <nav aria-label={m.nav.menu} className="sticky top-0 z-30 bg-accent">
        <div className="relative mx-auto max-w-[1180px]">
          {/* Mobile: native disclosure, no JavaScript */}
          <details className="group md:hidden">
            <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-3 text-[15px] font-bold uppercase tracking-[0.06em] text-white">
              {m.nav.menu} <span className="transition group-open:rotate-180">▾</span>
            </summary>
            <ul className="max-h-[calc(100dvh-60px)] space-y-1 overflow-y-auto bg-paper px-4 pb-5 pt-2 shadow-lg">
              <li>
                <Link href={`/${locale}`} aria-current={exact(`/${locale}`)} className={`block py-2 font-bold uppercase tracking-[0.08em] ${isActive(`/${locale}`) ? activeList : ""}`}>
                  {m.nav.home}
                </Link>
              </li>
              <li>
                <Link href={`/${locale}/about`} aria-current={exact(`/${locale}/about`)} className={`block py-2 font-bold uppercase tracking-[0.08em] ${isActive(`/${locale}/about`) ? activeList : ""}`}>
                  {m.nav.about}
                </Link>
              </li>
              {menu.map((c) => (
                <li key={c.id}>
                  <Link href={categoryPath(c.slug)} aria-current={exact(categoryPath(c.slug))} className={`block py-2 font-bold uppercase tracking-[0.08em] ${isActive(categoryPath(c.slug), c.children) ? activeList : ""}`}>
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
          <ul className="hidden flex-wrap items-stretch justify-center px-1 md:flex">
            <li>
              <Link href={`/${locale}`} aria-current={exact(`/${locale}`)} className={`${link} ${isActive(`/${locale}`) ? activeBar : ""}`}>
                {m.nav.home}
              </Link>
            </li>
            <li>
              <Link href={`/${locale}/about`} aria-current={exact(`/${locale}/about`)} className={`${link} ${isActive(`/${locale}/about`) ? activeBar : ""}`}>
                {m.nav.about}
              </Link>
            </li>
            {menu.map((c) => (
              <li key={c.id} className="group">
                <Link href={categoryPath(c.slug)} aria-current={exact(categoryPath(c.slug))} className={`${link} group-hover:bg-brocade group-focus-within:bg-brocade ${isActive(categoryPath(c.slug), c.children) ? activeBar : ""}`}>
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
                      {pressPage(locale, c.slug) ? (
                        // Special+ holds no articles: its panel shows the newest press links.
                        <div className="grid grid-cols-3 gap-6">
                          {pressItems.slice(0, 3).map((item) => (
                            <PressMenuCard key={item.url} item={item} locale={locale} />
                          ))}
                        </div>
                      ) : c.latest.length > 0 ? (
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
        <div aria-hidden className="brocade-strip h-1.5" />
      </nav>
    </>
  );
}
