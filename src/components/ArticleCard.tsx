import Link from "next/link";
import { formatDate, type Locale } from "@/lib/i18n";
import type { ArticleCard as Card } from "@/lib/queries";
import { MediaImage } from "./MediaImage";

// Article cards in the reference magazine's styles (reading-pages R7–R11):
// - "highlight": photo, red section label, title, excerpt (home Highlights)
// - "tile": photo with the title in white over a dark gradient (mosaic, home bands)
// - "row": photo left, text right (category, author and tag pages)
// - "mini": small thumbnail + title (sidebar, related stories)
// - "menu": photo + centred title (menu panels)

const href = (locale: Locale, a: Card) => `/${locale}/${a.slug}`;
// Titles in sentence case at the sizes of the R16 mock-up; the menu panels keep the
// small uppercase style.
const title = "font-bold";
const menuTitle = "font-bold uppercase leading-snug tracking-[0.12em]";

function Photo({ article, sizes, className, priority }: { article: Card; sizes: string; className: string; priority?: boolean }) {
  return article.hero ? (
    <MediaImage image={article.hero} sizes={sizes} priority={priority} className={className} />
  ) : (
    <div className={`${className} bg-chip`} />
  );
}

/** The grey category label under a card (R11). */
export function CategoryChip({ locale, article }: { locale: Locale; article: Card }) {
  if (!article.category) return null;
  return (
    <Link
      href={`/${locale}/category/${article.category.slug}`}
      className="inline-block bg-chip px-2 pb-1 pt-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-muted hover:bg-accent hover:text-paper"
    >
      {article.category.name}
    </Link>
  );
}

/** Photo, red section label, title, excerpt (R16 mock-up: no date, no rule). */
export function HighlightCard({ article, locale }: { article: Card; locale: Locale }) {
  return (
    <article>
      <Link href={href(locale, article)} className="block overflow-hidden">
        <Photo article={article} sizes="(min-width: 1024px) 360px, (min-width: 640px) 50vw, 100vw" className="aspect-[3/2] w-full object-cover transition duration-500 hover:scale-[1.03]" />
      </Link>
      {article.category && (
        <Link href={`/${locale}/category/${article.category.slug}`} className="mt-3.5 block text-xs font-bold uppercase tracking-[0.2em] text-accent hover:text-brocade">
          {article.category.name}
        </Link>
      )}
      <h3 className={`text-[21px] leading-[1.25] text-ink ${article.category ? "mt-1.5" : "mt-3.5"} ${title}`}>
        <Link href={href(locale, article)} className="hover:text-accent">
          {article.title}
        </Link>
      </h3>
      {article.excerpt && <p className="mt-2 line-clamp-3 text-[15px] leading-[1.55] text-muted">{article.excerpt}</p>}
    </article>
  );
}

/**
 * Photo with the title in white, bottom left, over a dark gradient (R16 mock-up).
 * `details` adds the gold category label above the title (home mosaic) and, on large
 * tiles, the excerpt under it. Only the mosaic's lead tile gets the 26–40 px title; large
 * tiles in the home bands stay at 22–26 px.
 */
export function TileCard({ article, locale, className = "", sizes, priority, large, details }: { article: Card; locale: Locale; className?: string; sizes: string; priority?: boolean; large?: boolean; details?: boolean }) {
  return (
    <article className={`group relative overflow-hidden bg-night ${className}`}>
      <Link href={href(locale, article)} className="absolute inset-0">
        <Photo article={article} sizes={sizes} priority={priority} className="size-full object-cover transition duration-700 group-hover:scale-[1.04]" />
        <span className="absolute inset-0 bg-[linear-gradient(to_top,rgba(10,12,16,0.82)_0%,rgba(10,12,16,0.25)_55%,rgba(10,12,16,0)_100%)]" />
        <span className={`absolute inset-x-0 bottom-0 text-white ${large ? "px-5 pb-5 sm:px-7 sm:pb-[26px]" : "px-[18px] pb-4"}`}>
          {details && article.category && (
            <span className={`block font-bold uppercase tracking-[0.2em] text-gold-light ${large ? "mb-2.5 text-[13px]" : "mb-1.5 text-xs"}`}>{article.category.name}</span>
          )}
          <span className={`block ${title} ${large ? (details ? "text-[26px] leading-[1.12] sm:text-[32px] lg:text-[40px]" : "text-[22px] leading-[1.18] sm:text-[26px]") : "text-lg leading-[1.2] sm:text-xl"}`}>{article.title}</span>
          {details && large && article.excerpt && (
            <span className="mt-3 line-clamp-2 hidden max-w-[620px] text-base leading-normal text-white/90 sm:block">{article.excerpt}</span>
          )}
        </span>
      </Link>
    </article>
  );
}

export function RowCard({ article, locale }: { article: Card; locale: Locale }) {
  return (
    <article data-testid="article-card" className="grid gap-6 border-b border-dotted border-rule pb-8 sm:grid-cols-[260px_1fr]">
      <Link href={href(locale, article)} className="block overflow-hidden">
        <Photo article={article} sizes="(min-width: 640px) 260px, 100vw" className="aspect-[3/2] w-full object-cover transition duration-500 hover:scale-[1.03]" />
      </Link>
      <div>
        <h2 className={`text-[21px] leading-[1.25] text-ink ${title}`}>
          <Link href={href(locale, article)} className="hover:text-accent">
            {article.title}
          </Link>
        </h2>
        {article.excerpt && <p className="mt-3 line-clamp-3 text-[15px] leading-relaxed text-muted">{article.excerpt}</p>}
        <div className="mt-4 flex items-center gap-3">
          <CategoryChip locale={locale} article={article} />
          <time dateTime={article.publishedAt} className="pt-0.5 text-xs text-muted">
            {formatDate(article.publishedAt, locale)}
          </time>
        </div>
      </div>
    </article>
  );
}

export function MiniCard({ article, locale }: { article: Card; locale: Locale }) {
  return (
    <article className="flex gap-4 border-b border-dotted border-rule py-4">
      <Link href={href(locale, article)} className="block w-24 shrink-0 overflow-hidden">
        <Photo article={article} sizes="96px" className="aspect-[3/2] w-full object-cover" />
      </Link>
      <h3 className="text-base font-semibold leading-[1.35] text-ink">
        <Link href={href(locale, article)} className="hover:text-accent">
          {article.title}
        </Link>
      </h3>
    </article>
  );
}

export function MenuCard({ article, locale }: { article: Card; locale: Locale }) {
  return (
    <article>
      <Link href={href(locale, article)} className="group block">
        <Photo article={article} sizes="260px" className="aspect-[3/2] w-full object-cover" />
        <span className={`mt-4 block text-center text-[13px] text-ink group-hover:text-accent ${menuTitle}`}>{article.title}</span>
      </Link>
    </article>
  );
}
