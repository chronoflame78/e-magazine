import Link from "next/link";
import { formatDate, getMessages, type Locale } from "@/lib/i18n";
import type { ArticleView as ArticleData } from "@/lib/queries";
import { MediaImage } from "./MediaImage";

/**
 * The article itself (reading-pages R9): hero photo, uppercase title, byline, category
 * chips, body, credits, tags. Shared by the public article page and the admin's draft
 * preview so they can't drift (admin design D13).
 */
export function ArticleView({ locale, article }: { locale: Locale; article: ArticleData }) {
  const m = getMessages(locale);
  const chip = "inline-block bg-chip px-2 pb-1 pt-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-muted hover:bg-accent hover:text-paper";
  return (
    <article>
      {article.hero && (
        <figure>
          <MediaImage image={article.hero} priority sizes="(min-width: 1140px) 784px, 100vw" className="w-full object-cover" />
          {(article.hero.caption || article.hero.credit) && (
            <figcaption className="mt-3 text-sm italic text-muted">
              {article.hero.caption}
              {article.hero.caption && article.hero.credit && " · "}
              {article.hero.credit}
            </figcaption>
          )}
        </figure>
      )}

      <header className="mt-8">
        <nav aria-label="Breadcrumb" className="text-xs font-bold uppercase tracking-[0.15em] text-accent">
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
        <h1 className="mt-4 text-3xl font-bold uppercase leading-tight tracking-[0.1em] text-balance sm:text-[34px]">{article.title}</h1>
        <p className="mt-4 text-sm text-muted">
          <time dateTime={article.publishedAt}>{formatDate(article.publishedAt, locale)}</time>
          {article.authors.length > 0 && (
            <>
              <span className="mx-2">·</span>
              {m.article.by}{" "}
              {article.authors.map((a, i) => (
                <span key={a.id}>
                  {i > 0 && (i === article.authors.length - 1 ? ` ${m.article.and} ` : ", ")}
                  <Link href={`/${locale}/author/${a.slug}`} className="font-semibold text-ink hover:text-accent">
                    {a.name}
                  </Link>
                </span>
              ))}
            </>
          )}
        </p>
        <p className="mt-4 flex flex-wrap gap-2">
          {article.parentCategory && (
            <Link href={`/${locale}/category/${article.parentCategory.slug}`} className={chip}>
              {article.parentCategory.name}
            </Link>
          )}
          <Link href={`/${locale}/category/${article.category.slug}`} className={chip}>
            {article.category.name}
          </Link>
        </p>
        {article.excerpt && <p className="mt-8 text-lg italic leading-relaxed text-muted text-pretty">{article.excerpt}</p>}
      </header>

      {/* body_html is built by the server's allow-list renderer at save time (AGENTS.md). */}
      <div className="article-body prose prose-lg mt-8 max-w-none" dangerouslySetInnerHTML={{ __html: article.bodyHtml }} />

      <footer className="mt-12 space-y-6 border-t border-dotted border-rule pt-6 text-sm">
        {article.credits && (
          <p className="text-muted">
            <span className="font-bold uppercase tracking-[0.1em] text-ink">{m.article.credits}:</span> {article.credits}
          </p>
        )}
        {article.tags.length > 0 && (
          <ul aria-label={m.article.tags} className="flex flex-wrap gap-2">
            {article.tags.map((t) => (
              <li key={t.id}>
                <Link href={`/${locale}/tag/${t.slug}`} className={chip}>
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
