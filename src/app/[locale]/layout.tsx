import type { Metadata } from "next";
import type { ReactNode } from "react";
import { DEFAULT_LOCALE, getMessages, hasLocale } from "@/lib/i18n";
import { sans, serif } from "@/lib/fonts";
import { siteUrl } from "@/lib/seo";
import "../globals.css";


type Props = { children: ReactNode; params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale: raw } = await params;
  const m = getMessages(hasLocale(raw) ? raw : DEFAULT_LOCALE);
  return {
    metadataBase: new URL(siteUrl()),
    title: { default: m.site.name, template: `%s · ${m.site.name}` },
    description: m.site.description,
  };
}

// Root layout. An unknown first segment (e.g. /foo) still renders here, in the default
// language, and the page underneath responds with 404.
export default async function LocaleLayout({ children, params }: Props) {
  const { locale: raw } = await params;
  const locale = hasLocale(raw) ? raw : DEFAULT_LOCALE;
  return (
    <html lang={locale} className={`${sans.variable} ${serif.variable} antialiased`}>
      <body className="min-h-screen">{children}</body>
    </html>
  );
}
