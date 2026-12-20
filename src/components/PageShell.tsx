import type { ReactNode } from "react";
import { getMessages, type Locale } from "@/lib/i18n";
import type { Alternates } from "@/lib/queries";
import { Sidebar } from "./Sidebar";
import { SiteFooter } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";

/** White sheet the content sits on, over the background photo (reading-pages R16). */
const sheet = "mx-auto max-w-[1180px] px-3 sm:px-4";
const paper = "bg-paper px-4 py-8 shadow-[0_20px_60px_rgb(0_0_0/0.25)] sm:p-10";

/**
 * Header + main + footer. `alternates` feeds the language switcher; `current` is the path
 * whose menu item shows as active, when it isn't the page's own (an article: its category). With `sidebar` (home
 * page only), the content sits in a column beside the featured list (reading-pages R8); `before` spans
 * the full width above both (the home mosaic). `after` (the home bands) goes on a second
 * sheet, below a band where the background photo shows through (R16).
 */
export function PageShell({ locale, alternates, current, children, sidebar, before, after }: { locale: Locale; alternates: Alternates; current?: string; children: ReactNode; sidebar?: boolean; before?: ReactNode; after?: ReactNode }) {
  const m = getMessages(locale);
  return (
    <>
      <SiteHeader locale={locale} alternates={alternates} current={current} />
      <main id="main">
        <div className={`${sheet} mt-8 sm:mt-10`}>
          <div className={paper}>
            {before}
            {sidebar ? (
              <div className="grid gap-14 lg:grid-cols-[minmax(0,1fr)_300px]">
                <div className="min-w-0">{children}</div>
                <Sidebar locale={locale} />
              </div>
            ) : (
              // Without the featured column (only the home page has it), the content keeps the
              // width it has beside it, centred: long lines are hard to read.
              <div className="mx-auto max-w-[784px]">{children}</div>
            )}
          </div>
        </div>
        {after && (
          <>
            <div className="bg-black/30 px-5 py-24 text-center sm:py-40">
              <p className="text-[13px] font-bold uppercase tracking-[0.3em] text-gold-light">{m.site.name}</p>
              <p className="mx-auto mt-4 max-w-[760px] text-3xl font-bold leading-tight text-white [text-shadow:0_2px_18px_rgb(0_0_0/0.45)] sm:text-5xl">{m.site.interlude}</p>
            </div>
            <div className={sheet}>
              <div className={`${paper} [&>section:first-child]:mt-0`}>{after}</div>
            </div>
          </>
        )}
      </main>
      <SiteFooter locale={locale} />
      {/* "#top" scrolls to the top of the page (HTML spec), without an element of that id. */}
      <a
        href="#top"
        aria-label={m.nav.backToTop}
        title={m.nav.backToTop}
        className="back-to-top fixed bottom-5 right-5 z-40 flex size-12 items-center justify-center rounded-full bg-accent text-white shadow-lg ring-2 ring-white/80 transition-colors hover:bg-brocade hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-light sm:bottom-8 sm:right-8"
      >
        <svg aria-hidden viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M6 15l6-6 6 6" />
        </svg>
      </a>
    </>
  );
}
