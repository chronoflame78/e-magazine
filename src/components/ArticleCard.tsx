import Link from "next/link";
import { formatDate, type Locale } from "@/lib/i18n";
import type { ArticleCard as Card } from "@/lib/queries";
import { MediaImage } from "./MediaImage";

type Variant = "lead" | "standard" | "compact";

export function ArticleCard({ article, locale, variant = "standard" }: { article: Card; locale: Locale; variant?: Variant }) {
  const href = `/${locale}/${article.slug}`;

  if (variant === "lead") {
    return (
      <article className="grid gap-6 md:grid-cols-5 md:items-center">
        <Link href={href} className="block overflow-hidden md:col-span-3">
          {article.hero ? (
            <MediaImage image={article.hero} priority sizes="(min-width: 768px) 60vw, 100vw" className="aspect-[3/2] w-full object-cover" />
          ) : (
            <div className="aspect-[3/2] w-full bg-rule" />
          )}
        </Link>
        <div className="md:col-span-2">
          {article.category && <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">{article.category.name}</p>}
          <h2 className="mt-3 font-serif text-3xl font-bold leading-tight sm:text-4xl">
            <Link href={href} className="hover:text-accent">
              {article.title}
            </Link>
          </h2>
          {article.excerpt && <p className="mt-4 text-lg leading-relaxed text-muted">{article.excerpt}</p>}
          <p className="mt-4 text-sm text-muted">
            <time dateTime={article.publishedAt}>{formatDate(article.publishedAt, locale)}</time>
          </p>
        </div>
      </article>
    );
  }

  if (variant === "compact") {
    return (
      <article className="flex gap-4">
        <Link href={href} className="block w-28 shrink-0">
          {article.hero ? (
            <MediaImage image={article.hero} sizes="112px" className="aspect-square w-full object-cover" />
          ) : (
            <div className="aspect-square w-full bg-rule" />
          )}
        </Link>
        <div>
          <h3 className="font-serif text-lg font-semibold leading-snug">
            <Link href={href} className="hover:text-accent">
              {article.title}
            </Link>
          </h3>
          <p className="mt-1 text-xs text-muted">
            <time dateTime={article.publishedAt}>{formatDate(article.publishedAt, locale)}</time>
          </p>
        </div>
      </article>
    );
  }

  return (
    <article data-testid="article-card">
      <Link href={href} className="block overflow-hidden">
        {article.hero ? (
          <MediaImage image={article.hero} sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className="aspect-[3/2] w-full object-cover transition duration-500 hover:scale-[1.02]" />
        ) : (
          <div className="aspect-[3/2] w-full bg-rule" />
        )}
      </Link>
      {article.category && <p className="mt-4 text-xs font-semibold uppercase tracking-[0.2em] text-accent">{article.category.name}</p>}
      <h3 className="mt-2 font-serif text-xl font-semibold leading-snug">
        <Link href={href} className="hover:text-accent">
          {article.title}
        </Link>
      </h3>
      {article.excerpt && <p className="mt-2 line-clamp-3 leading-relaxed text-muted">{article.excerpt}</p>}
      <p className="mt-3 text-xs text-muted">
        <time dateTime={article.publishedAt}>{formatDate(article.publishedAt, locale)}</time>
      </p>
    </article>
  );
}

export function ArticleGrid({ articles, locale, emptyText }: { articles: Card[]; locale: Locale; emptyText: string }) {
  if (articles.length === 0) return <p className="py-12 text-center text-muted">{emptyText}</p>;
  return (
    <div className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
      {articles.map((a) => (
        <ArticleCard key={a.id} article={a} locale={locale} />
      ))}
    </div>
  );
}
