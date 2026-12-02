import type { ReactNode } from "react";
import type { Locale } from "@/lib/i18n";
import type { Alternates } from "@/lib/queries";
import { SiteFooter } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";

/** Header + main + footer. `alternates` feeds the language switcher. */
export function PageShell({ locale, alternates, children }: { locale: Locale; alternates: Alternates; children: ReactNode }) {
  return (
    <>
      <SiteHeader locale={locale} alternates={alternates} />
      <main id="main" className="mx-auto max-w-6xl px-5 py-10 sm:px-8 sm:py-14">
        {children}
      </main>
      <SiteFooter locale={locale} />
    </>
  );
}
