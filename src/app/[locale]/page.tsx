import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArticleCard, ArticleGrid } from "@/components/ArticleCard";
import { PageShell } from "@/components/PageShell";
import { getMessages, hasLocale, LOCALES } from "@/lib/i18n";
import { getHome } from "@/lib/queries";
import { pageMetadata } from "@/lib/seo";

export const revalidate = 86400;
// Rendered on first request, then cached: builds never need a database (D12).
export function generateStaticParams() {
  return [];
}

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(locale)) return {};
  const m = getMessages(locale);
  return pageMetadata({
    locale,
    path: `/${locale}`,
    title: m.site.name,
    description: m.site.description,
    alternates: Object.fromEntries(LOCALES.map((l) => [l, `/${l}`])),
  });
}

export default async function HomePage({ params }: Props) {
  const { locale } = await params;
  if (!hasLocale(locale)) notFound();
  const m = getMessages(locale);
  const home = await getHome(locale);

  return (
    <PageShell locale={locale} alternates={Object.fromEntries(LOCALES.map((l) => [l, `/${l}`]))}>
      <h1 className="sr-only">{m.site.name}</h1>
      {home.lead ? <ArticleCard article={home.lead} locale={locale} variant="lead" /> : <p className="py-24 text-center text-muted">{m.list.empty}</p>}

      {home.latest.length > 0 && (
        <section className="mt-20">
          <h2 className="mb-8 border-b border-ink pb-3 font-serif text-2xl font-bold">{m.list.latest}</h2>
          <ArticleGrid articles={home.latest} locale={locale} emptyText={m.list.empty} />
        </section>
      )}

      {home.sections.map((section) => (
        <section key={section.category.id} className="mt-20">
          <div className="mb-8 flex items-baseline justify-between border-b border-ink pb-3">
            <h2 className="font-serif text-2xl font-bold">
              <Link href={`/${locale}/category/${section.category.slug}`} className="hover:text-accent">
                {section.category.name}
              </Link>
            </h2>
            <Link href={`/${locale}/category/${section.category.slug}`} className="text-sm text-muted hover:text-accent">
              {m.list.seeAll} →
            </Link>
          </div>
          <ArticleGrid articles={section.items} locale={locale} emptyText={m.list.empty} />
        </section>
      ))}
    </PageShell>
  );
}
