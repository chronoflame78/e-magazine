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
    <PageShell locale={locale} alternates={alternates}>
      <SectionHeading as="h1" size="lg">
        {m.about.heading}
      </SectionHeading>
      <p className="text-sm font-semibold uppercase tracking-[0.22em] text-accent-dark">
        {m.site.label} · {m.site.tagline}
      </p>
      {/* The editor's letter (from the team), then the project line also shown in the footer. */}
      <div className="mt-8 space-y-5 text-[17px] leading-[1.8]">
        <p>{m.about.letter.greeting}</p>
        {m.about.letter.paragraphs.map((p) => (
          <p key={p.slice(0, 32)}>{p}</p>
        ))}
        <p className="pt-2 text-right">
          {m.about.letter.closing}
          <br />
          <span className="font-semibold uppercase tracking-[0.12em]">{m.about.letter.role}</span>
          <br />
          <span className="font-bold text-accent">{m.about.letter.name}</span>
        </p>
      </div>
      <p className="mt-10 border-t border-rule pt-6 text-[15px] leading-[1.8] text-muted">{m.site.about}</p>
    </PageShell>
  );
}
