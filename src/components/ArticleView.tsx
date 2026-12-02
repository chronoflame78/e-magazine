import Link from "next/link";
import { formatDate, getMessages, type Locale } from "@/lib/i18n";
import type { ArticleView as ArticleData } from "@/lib/queries";
import { MediaImage } from "./MediaImage";

/**
 * The article itself: header, hero, body, credits, tags. Shared by the public article
 * page and the admin's draft preview so they can't drift (admin design D13).
 */
export function ArticleView({ locale, article }: { locale: Locale; article: ArticleData }) {
  const m = getMessages(locale);
  return (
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
  );
}
