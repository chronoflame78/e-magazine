import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { ArticleCard } from "@/components/ArticleCard";
import { MediaImage } from "@/components/MediaImage";
import { PageShell } from "@/components/PageShell";
import { formatDate, getMessages, hasLocale, type Locale } from "@/lib/i18n";
import { mediaUrl } from "@/lib/media";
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
    image: article.hero ? [absoluteUrl(mediaUrl(article.hero.r2Key))] : undefined,
    datePublished: article.publishedAt,
    dateModified: article.updatedAt,
    inLanguage: locale,
    author: article.authors.map((a) => ({ "@type": "Person", name: a.name, url: absoluteUrl(`/${locale}/author/${a.slug}`) })),
    mainEntityOfPage: absoluteUrl(`/${locale}/${article.slug}`),
  };

  return (
    <PageShell locale={locale} alternates={article.alternates}>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(structuredData)} />
      <article>
        <header className="mx-auto max-w-3xl text-center">
          <nav aria-label="Breadcrumb" className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
            {article.parentCategory && (
              <>
                <Link href={`/${locale}/category/${article.parentCategory.slug}`} className="hover:underline">
                  {article.parentCategory.name}
                </Link>
                <span className="mx-2 text-muted">›</span>
              </>
            )}
            <Link href={`/${locale}/category/${article.category.slug}`} className="hover:underline">
              {article.category.name}
            </Link>
          </nav>
          <h1 className="mt-5 font-serif text-4xl font-bold leading-tight text-balance sm:text-5xl">{article.title}</h1>
          {article.excerpt && <p className="mt-6 text-xl leading-relaxed text-muted text-pretty">{article.excerpt}</p>}
          <p className="mt-6 text-sm text-muted">
            {article.authors.length > 0 && (
              <>
                {m.article.by}{" "}
                {article.authors.map((a, i) => (
                  <span key={a.id}>
                    {i > 0 && (i === article.authors.length - 1 ? ` ${m.article.and} ` : ", ")}
                    <Link href={`/${locale}/author/${a.slug}`} className="font-medium text-ink hover:text-accent">
                      {a.name}
                    </Link>
                  </span>
                ))}
                <span className="mx-2">·</span>
              </>
            )}
            <time dateTime={article.publishedAt}>{formatDate(article.publishedAt, locale)}</time>
          </p>
        </header>

        {article.hero && (
          <figure className="mt-10 sm:-mx-8">
            <MediaImage image={article.hero} priority sizes="(min-width: 1152px) 1152px, 100vw" className="w-full object-cover" />
            {(article.hero.caption || article.hero.credit) && (
              <figcaption className="mt-3 px-5 text-sm text-muted sm:px-8">
                {article.hero.caption}
                {article.hero.caption && article.hero.credit && " — "}
                {article.hero.credit && <span className="italic">{article.hero.credit}</span>}
              </figcaption>
            )}
          </figure>
        )}

        {/* body_html is sanitized when the admin saves it (AGENTS.md); never render unsanitized input. */}
        <div
          className="article-body prose prose-lg mx-auto mt-12 max-w-[68ch] font-serif prose-p:leading-[1.8]"
          dangerouslySetInnerHTML={{ __html: article.bodyHtml }}
        />

        <footer className="mx-auto mt-12 max-w-[68ch] space-y-6 border-t border-rule pt-6 text-sm">
          {article.credits && (
            <p className="text-muted">
              <span className="font-semibold text-ink">{m.article.credits}:</span> {article.credits}
            </p>
          )}
          {article.tags.length > 0 && (
            <ul aria-label={m.article.tags} className="flex flex-wrap gap-2">
              {article.tags.map((t) => (
                <li key={t.id}>
                  <Link href={`/${locale}/tag/${t.slug}`} className="inline-block rounded-full bg-accent-soft px-3 py-1 text-accent hover:bg-accent hover:text-paper">
                    #{t.name}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </footer>
      </article>

      {related.length > 0 && (
        <section className="mx-auto mt-20 max-w-5xl">
          <h2 className="mb-8 border-b border-ink pb-3 font-serif text-2xl font-bold">{m.article.related}</h2>
          <div className="grid gap-8 sm:grid-cols-2">
            {related.map((a) => (
              <ArticleCard key={a.id} article={a} locale={locale} variant="compact" />
            ))}
          </div>
        </section>
      )}
    </PageShell>
  );
}
