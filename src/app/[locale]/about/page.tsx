import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageShell } from "@/components/PageShell";
import { SectionHeading } from "@/components/SectionHeading";
import { getMessages, hasLocale, LOCALES } from "@/lib/i18n";
import { pageMetadata } from "@/lib/seo";

// About Khuổi Hoa (reading-pages Q2): text from the message files until the team writes
// the full piece. Cached like every page; no query besides the menu and sidebar.
export const revalidate = 86400;
export function generateStaticParams() {
  return [];
}

type Props = { params: Promise<{ locale: string }> };

const alternates = Object.fromEntries(LOCALES.map((l) => [l, `/${l}/about`]));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(locale)) return {};
  const m = getMessages(locale);
  return pageMetadata({ locale, path: `/${locale}/about`, title: m.about.heading, description: m.site.about, alternates });
}

export default async function AboutPage({ params }: Props) {
  const { locale } = await params;
  if (!hasLocale(locale)) notFound();
  const m = getMessages(locale);
  return (
    <PageShell locale={locale} alternates={alternates} sidebar>
      <SectionHeading as="h1" size="lg">
        {m.about.heading}
      </SectionHeading>
      <p className="text-sm font-semibold uppercase tracking-[0.22em] text-accent-dark">
        {m.site.label} · {m.site.tagline}
      </p>
      <p className="mt-6 text-[17px] leading-[1.8]">{m.site.about}</p>
    </PageShell>
  );
}
