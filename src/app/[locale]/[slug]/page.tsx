import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { HighlightCard } from "@/components/ArticleCard";
import { SectionHeading } from "@/components/SectionHeading";
import { ArticleView } from "@/components/ArticleView";
import { PageShell } from "@/components/PageShell";
import { getMessages, hasLocale, type Locale } from "@/lib/i18n";
import { shareImage } from "@/lib/media";
import { getArticlePage } from "@/lib/queries";
import { absoluteUrl, jsonLd, pageMetadata } from "@/lib/seo";

export const revalidate = 86400;
export function generateStaticParams() {
  return [];
}

type Props = { params: Promise<{ locale: string; slug: string }> };

async function load(params: Props["params"]) {
  const { locale, slug } = await params;
  if (!hasLocale(locale)) notFound();
  const page = await getArticlePage(locale, slug);
  if (!page) notFound();
  if (page.kind === "redirect") permanentRedirect(`/${locale}/${page.slug}`); // old slug → 308 (D9)
  return { locale: locale as Locale, ...page };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, article } = await load(params);
  return pageMetadata({
    locale,
    path: `/${locale}/${article.slug}`,
    title: article.seoTitle ?? article.title,
    description: article.seoDescription ?? article.excerpt,
    alternates: article.alternates,
    image: article.hero,
    type: "article",
    publishedTime: article.publishedAt,
    modifiedTime: article.updatedAt,
  });
}

export default async function ArticlePage({ params }: Props) {
  const { locale, article, related } = await load(params);
  const m = getMessages(locale);

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.excerpt ?? undefined,
    image: article.hero ? [absoluteUrl(shareImage(article.hero).url)] : undefined,
    datePublished: article.publishedAt,
    dateModified: article.updatedAt,
    inLanguage: locale,
    author: article.authors.map((a) => ({ "@type": "Person", name: a.name, url: absoluteUrl(`/${locale}/author/${a.slug}`) })),
    mainEntityOfPage: absoluteUrl(`/${locale}/${article.slug}`),
  };

  return (
    <PageShell locale={locale} alternates={article.alternates} current={`/${locale}/category/${article.category.slug}`}>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(structuredData)} />
      <ArticleView locale={locale} article={article} />

      {related.length > 0 && (
        <section className="mt-16">
          <SectionHeading>{m.article.related}</SectionHeading>
          <div className="grid gap-x-8 gap-y-10 sm:grid-cols-2">
            {related.map((a) => (
              <HighlightCard key={a.id} article={a} locale={locale} />
            ))}
          </div>
        </section>
      )}
    </PageShell>
  );
}
