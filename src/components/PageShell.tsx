import type { ReactNode } from "react";
import type { Locale } from "@/lib/i18n";
import type { Alternates } from "@/lib/queries";
import { Sidebar } from "./Sidebar";
import { SiteFooter } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";

/**
 * Header + main + footer. `alternates` feeds the language switcher. With `sidebar`, the
 * content sits in a column beside the featured list (reading-pages R8); `before` spans
 * the full width above both (the home mosaic), `after` below both (the home bands).
 */
export function PageShell({ locale, alternates, children, sidebar, before, after }: { locale: Locale; alternates: Alternates; children: ReactNode; sidebar?: boolean; before?: ReactNode; after?: ReactNode }) {
  return (
    <>
      <SiteHeader locale={locale} alternates={alternates} />
      <main id="main" className="mx-auto max-w-[1140px] px-5 py-10 xl:px-0">
        {before}
        {sidebar ? (
          <div className="grid gap-14 lg:grid-cols-[minmax(0,1fr)_300px]">
            <div className="min-w-0">{children}</div>
            <Sidebar locale={locale} />
          </div>
        ) : (
          children
        )}
        {after}
      </main>
      <SiteFooter locale={locale} />
    </>
  );
}
