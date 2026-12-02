import type { Metadata } from "next";
import { Be_Vietnam_Pro, Noto_Serif } from "next/font/google";
import type { ReactNode } from "react";
import { DEFAULT_LOCALE, getMessages, hasLocale } from "@/lib/i18n";
import { siteUrl } from "@/lib/seo";
import "../globals.css";

// Both fonts include Vietnamese glyphs; next/font self-hosts them (no Google request at runtime).
const sans = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-be-vietnam",
  display: "swap",
});
const serif = Noto_Serif({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "600", "700"],
  variable: "--font-noto-serif",
  display: "swap",
});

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
