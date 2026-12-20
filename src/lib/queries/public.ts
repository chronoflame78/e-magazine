// Read-only queries for the public site. Design: docs/features/reading-pages/design.md
//
// Every function takes the database as its first argument (a request's db, or a
// transaction in tests) and returns plain JSON-safe data: dates are ISO strings,
// because results are stored by unstable_cache.
//
// Only *published* translations are ever returned (D8): see `isPublished()`.
import { and, asc, count, desc, eq, exists, inArray, isNull, lte, or, sql, type SQL } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import type { Db } from "@/db/client";
import {
  articleAuthors,
  articleSlugHistory,
  articleTags,
  articleTranslations,
  articles,
  authorTranslations,
  authors,
  categories,
  categoryTranslations,
  media,
  mediaTranslations,
  tagTranslations,
} from "@/db/schema";
import { LOCALES, type Locale } from "@/lib/locales";

/** A db or a transaction: anything that can run queries. */
export type Queryable = Db | Parameters<Parameters<Db["transaction"]>[0]>[0];

export const PAGE_SIZE = 12;

// ---------------------------------------------------------------------------
// Shared shapes
// ---------------------------------------------------------------------------

const defaultMediaText = alias(mediaTranslations, "default_media_text");

export type Image = { r2Key: string; variantWidths: number[]; width: number; height: number; alt: string; caption: string | null; credit: string | null };
export type Link = { name: string; slug: string };
/** Path of the same thing in each language where it is available, e.g. { vi: "/vi/x", en: "/en/y" }. */
export type Alternates = Partial<Record<Locale, string>>;

export type ArticleCard = {
  id: number;
  slug: string;
  title: string;
  excerpt: string | null;
  publishedAt: string;
  category: Link | null;
  hero: Image | null;
};

/** A translation is public when it is published and its publish time has passed. */
function isPublished(t: Pick<typeof articleTranslations, "status" | "publishedAt">) {
  return and(eq(t.status, "published"), lte(t.publishedAt, sql`now()`))!;
}

/** Picks the row for `locale`, falling back to any other language (D: never fail a page over a missing name). */
function pick<T extends { locale: Locale }>(rows: T[], locale: Locale): T | undefined {
  return rows.find((r) => r.locale === locale) ?? rows[0];
}

const iso = (d: Date | null) => (d ? d.toISOString() : "");

// ---------------------------------------------------------------------------
// Article lists
// ---------------------------------------------------------------------------

export type ListFilter = {
  locale: Locale;
  /** Includes articles in this category's subcategories (D6). */
  categoryId?: number;
  authorId?: number;
  tagId?: number;
  excludeArticleId?: number;
  /** Only these articles (home sections). */
  articleIds?: number[];
  limit?: number;
  offset?: number;
  /** false skips the count query when the total isn't needed (returns total: -1). */
  countTotal?: boolean;
  /** Most recently featured first, then newest (reading-pages R15). */
  featuredFirst?: boolean;
};

export async function listArticles(db: Queryable, filter: ListFilter): Promise<{ items: ArticleCard[]; total: number }> {
  const { locale, limit = PAGE_SIZE, offset = 0 } = filter;
  const t = articleTranslations;

  const conditions: SQL[] = [eq(t.locale, locale), isPublished(t)];
  if (filter.categoryId !== undefined) {
    conditions.push(
      inArray(
        articles.categoryId,
        db
          .select({ id: categories.id })
          .from(categories)
          .where(or(eq(categories.id, filter.categoryId), eq(categories.parentId, filter.categoryId))),
      ),
    );
  }
  if (filter.authorId !== undefined) {
    conditions.push(
      exists(
        db
          .select({ one: sql`1` })
          .from(articleAuthors)
          .where(and(eq(articleAuthors.articleId, articles.id), eq(articleAuthors.authorId, filter.authorId))),
      ),
    );
  }
  if (filter.tagId !== undefined) {
    conditions.push(
      exists(
        db
          .select({ one: sql`1` })
          .from(articleTags)
          .where(and(eq(articleTags.articleId, articles.id), eq(articleTags.tagId, filter.tagId))),
      ),
    );
  }
  if (filter.excludeArticleId !== undefined) {
    conditions.push(sql`${articles.id} <> ${filter.excludeArticleId}`);
  }
  if (filter.articleIds !== undefined) {
    if (filter.articleIds.length === 0) return { items: [], total: 0 };
    conditions.push(inArray(articles.id, filter.articleIds));
  }
  const where = and(...conditions);

  const [rows, [{ total }]] = await Promise.all([
    db
      .select({
        id: articles.id,
        slug: t.slug,
        title: t.title,
        excerpt: t.excerpt,
        publishedAt: t.publishedAt,
        categoryName: categoryTranslations.name,
        categorySlug: categoryTranslations.slug,
        r2Key: media.r2Key,
        variantWidths: media.variantWidths,
        width: media.width,
        height: media.height,
        credit: media.credit,
        alt: mediaTranslations.alt,
        defaultAlt: defaultMediaText.alt,
        caption: mediaTranslations.caption,
      })
      .from(t)
      .innerJoin(articles, eq(articles.id, t.articleId))
      .leftJoin(
        categoryTranslations,
        and(eq(categoryTranslations.categoryId, articles.categoryId), eq(categoryTranslations.locale, locale)),
      )
      .leftJoin(media, eq(media.id, articles.heroMediaId))
      .leftJoin(mediaTranslations, and(eq(mediaTranslations.mediaId, media.id), eq(mediaTranslations.locale, locale)))
      // Alt text falls back to Vietnamese, which every photo has (media-library Q2).
      .leftJoin(defaultMediaText, and(eq(defaultMediaText.mediaId, media.id), eq(defaultMediaText.locale, "vi")))
      .where(where)
      .orderBy(...(filter.featuredFirst ? [sql`${articles.featuredAt} desc nulls last`] : []), desc(t.publishedAt), desc(articles.id))
      .limit(limit)
      .offset(offset),
    filter.countTotal === false
      ? Promise.resolve([{ total: -1 }])
      : db.select({ total: count() }).from(t).innerJoin(articles, eq(articles.id, t.articleId)).where(where),
  ]);

  return {
    total,
    items: rows.map((r) => ({
      id: r.id,
      slug: r.slug,
      title: r.title,
      excerpt: r.excerpt,
      publishedAt: iso(r.publishedAt),
      category: r.categoryName && r.categorySlug ? { name: r.categoryName, slug: r.categorySlug } : null,
      hero: r.r2Key
        ? { r2Key: r.r2Key, variantWidths: r.variantWidths ?? [], width: r.width!, height: r.height!, alt: r.alt ?? r.defaultAlt ?? "", caption: r.caption, credit: r.credit }
        : null,
    })),
  };
}

// ---------------------------------------------------------------------------
// Article page
// ---------------------------------------------------------------------------

/** What the article page needs to know before loading the article (cache tags). */
export type ArticleLookup =
  | {
      kind: "found";
      articleId: number;
      categoryId: number;
      parentCategoryId: number | null;
      authorIds: number[];
      tagIds: number[];
      heroMediaId: number | null;
    }
  | { kind: "redirect"; slug: string };

/** Resolves a public URL slug: the current slug, or an old one that should redirect (D9). */
export async function lookupArticle(db: Queryable, locale: Locale, slug: string): Promise<ArticleLookup | null> {
  const t = articleTranslations;
  const [row] = await db
    .select({
      articleId: articles.id,
      categoryId: articles.categoryId,
      parentCategoryId: categories.parentId,
      heroMediaId: articles.heroMediaId,
    })
    .from(t)
    .innerJoin(articles, eq(articles.id, t.articleId))
    .innerJoin(categories, eq(categories.id, articles.categoryId))
    .where(and(eq(t.locale, locale), eq(t.slug, slug), isPublished(t)))
    .limit(1);

  if (row) {
    const [authorRows, tagRows] = await Promise.all([
      db.select({ id: articleAuthors.authorId }).from(articleAuthors).where(eq(articleAuthors.articleId, row.articleId)),
      db.select({ id: articleTags.tagId }).from(articleTags).where(eq(articleTags.articleId, row.articleId)),
    ]);
    return { kind: "found", ...row, authorIds: authorRows.map((r) => r.id), tagIds: tagRows.map((r) => r.id) };
  }

  const [old] = await db
    .select({ slug: t.slug })
    .from(articleSlugHistory)
    .innerJoin(t, and(eq(t.articleId, articleSlugHistory.articleId), eq(t.locale, articleSlugHistory.locale)))
    .where(and(eq(articleSlugHistory.locale, locale), eq(articleSlugHistory.slug, slug), isPublished(t)))
    .limit(1);
  return old ? { kind: "redirect", slug: old.slug } : null;
}

export type ArticleView = {
  id: number;
  locale: Locale;
  slug: string;
  title: string;
  excerpt: string | null;
  bodyHtml: string;
  credits: string | null;
  seoTitle: string | null;
  seoDescription: string | null;
  publishedAt: string;
  updatedAt: string;
  category: Link & { id: number };
  parentCategory: (Link & { id: number }) | null;
  authors: (Link & { id: number })[];
  tags: (Link & { id: number })[];
  hero: Image | null;
  /** Published translations, including this one. */
  alternates: Alternates;
};

/**
 * `includeUnpublished` is for the admin's draft preview only (admin design D13): the
 * requested translation is returned whatever its status. Alternates still list only
 * published translations, as on the public page.
 */
export async function getArticle(
  db: Queryable,
  locale: Locale,
  articleId: number,
  options: { includeUnpublished?: boolean } = {},
): Promise<ArticleView | null> {
  const row = await db.query.articles.findFirst({
    where: eq(articles.id, articleId),
    with: {
      translations: options.includeUnpublished ? true : { where: (t) => isPublished(t) },
      category: { with: { translations: true, parent: { with: { translations: true } } } },
      hero: { with: { translations: true } },
      authors: { orderBy: (a) => [asc(a.position)], with: { author: true } },
      tags: { with: { tag: { with: { translations: true } } } },
    },
  });
  const translation = row?.translations.find((t) => t.locale === locale);
  if (!row || !translation) return null;

  const categoryName = pick(row.category.translations, locale);
  const parent = row.category.parent;
  const parentName = parent ? pick(parent.translations, locale) : undefined;
  const heroText = row.hero ? pick(row.hero.translations, locale) : undefined;

  return {
    id: row.id,
    locale,
    slug: translation.slug,
    title: translation.title,
    excerpt: translation.excerpt,
    bodyHtml: translation.bodyHtml,
    credits: translation.credits,
    seoTitle: translation.seoTitle,
    seoDescription: translation.seoDescription,
    publishedAt: iso(translation.publishedAt ?? translation.updatedAt),
    updatedAt: iso(translation.updatedAt),
    category: { id: row.category.id, name: categoryName?.name ?? "", slug: categoryName?.slug ?? "" },
    parentCategory: parent && parentName ? { id: parent.id, name: parentName.name, slug: parentName.slug } : null,
    authors: row.authors.map((a) => ({ id: a.author.id, name: a.author.name, slug: a.author.slug })),
    tags: row.tags
      .map((at) => ({ id: at.tag.id, t: at.tag.translations.find((x) => x.locale === locale) }))
      .filter((x) => x.t)
      .map((x) => ({ id: x.id, name: x.t!.name, slug: x.t!.slug })),
    hero: row.hero
      ? {
          r2Key: row.hero.r2Key,
          variantWidths: row.hero.variantWidths,
          width: row.hero.width,
          height: row.hero.height,
          alt: heroText?.alt ?? "",
          caption: heroText?.locale === locale ? heroText.caption : null,
          credit: row.hero.credit,
        }
      : null,
    alternates: Object.fromEntries(
      row.translations
        .filter((t) => t.status === "published" && t.publishedAt && t.publishedAt <= new Date())
        .map((t) => [t.locale, `/${t.locale}/${t.slug}`]),
    ),
  };
}

// ---------------------------------------------------------------------------
// Categories, authors, tags
// ---------------------------------------------------------------------------

export type NavCategory = Link & { id: number; children: (Link & { id: number })[] };

/** Top-level categories with their subcategories, in menu order. */
export async function getNavCategories(db: Queryable, locale: Locale): Promise<NavCategory[]> {
  const rows = await db.query.categories.findMany({
    where: isNull(categories.parentId),
    orderBy: [asc(categories.position), asc(categories.id)],
    with: {
      translations: true,
      children: { orderBy: [asc(categories.position), asc(categories.id)], with: { translations: true } },
    },
  });
  const named = <T extends { id: number; translations: { locale: Locale; name: string; slug: string }[] }>(c: T) => {
    const t = c.translations.find((x) => x.locale === locale);
    return t ? { id: c.id, name: t.name, slug: t.slug } : null;
  };
  return rows.flatMap((c) => {
    const top = named(c);
    if (!top) return [];
    return [{ ...top, children: c.children.map(named).filter((x) => x !== null) }];
  });
}

export type CategoryView = Link & {
  id: number;
  description: string | null;
  parent: Link | null;
  children: (Link & { id: number })[];
  /** A subcategory's parent's children (itself included), for the chips; [] at the top level. */
  siblings: (Link & { id: number })[];
  alternates: Alternates;
};

export async function getCategoryBySlug(db: Queryable, locale: Locale, slug: string): Promise<CategoryView | null> {
  const [match] = await db
    .select({ id: categoryTranslations.categoryId })
    .from(categoryTranslations)
    .where(and(eq(categoryTranslations.locale, locale), eq(categoryTranslations.slug, slug)))
    .limit(1);
  if (!match) return null;

  const row = await db.query.categories.findFirst({
    where: eq(categories.id, match.id),
    with: {
      translations: true,
      parent: {
        with: {
          translations: true,
          children: { orderBy: [asc(categories.position), asc(categories.id)], with: { translations: true } },
        },
      },
      children: { orderBy: [asc(categories.position), asc(categories.id)], with: { translations: true } },
    },
  });
  if (!row) return null;
  const links = (list: { id: number; translations: { locale: string; name: string; slug: string }[] }[]) =>
    list.flatMap((c) => {
      const ct = c.translations.find((x) => x.locale === locale);
      return ct ? [{ id: c.id, name: ct.name, slug: ct.slug }] : [];
    });
  const t = row.translations.find((x) => x.locale === locale)!;
  const parentT = row.parent ? pick(row.parent.translations, locale) : undefined;

  return {
    id: row.id,
    name: t.name,
    slug: t.slug,
    description: t.description,
    parent: parentT ? { name: parentT.name, slug: parentT.slug } : null,
    children: links(row.children),
    siblings: row.parent ? links(row.parent.children) : [],
    alternates: Object.fromEntries(row.translations.map((x) => [x.locale, `/${x.locale}/category/${x.slug}`])),
  };
}

export type AuthorView = Link & { id: number; bio: string | null; avatar: Image | null; alternates: Alternates };

export async function getAuthorBySlug(db: Queryable, locale: Locale, slug: string): Promise<AuthorView | null> {
  const row = await db.query.authors.findFirst({
    where: eq(authors.slug, slug),
    with: {
      translations: { where: eq(authorTranslations.locale, locale) },
      avatar: { with: { translations: true } },
    },
  });
  if (!row) return null;
  const avatarText = row.avatar ? pick(row.avatar.translations, locale) : undefined;
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    bio: row.translations[0]?.bio ?? null,
    avatar: row.avatar
      ? { r2Key: row.avatar.r2Key, variantWidths: row.avatar.variantWidths, width: row.avatar.width, height: row.avatar.height, alt: avatarText?.alt ?? row.name, caption: null, credit: row.avatar.credit }
      : null,
    // Author slugs are the same in both languages.
    alternates: Object.fromEntries(LOCALES.map((l) => [l, `/${l}/author/${row.slug}`])),
  };
}

export type TagView = Link & { id: number; alternates: Alternates };

export async function getTagBySlug(db: Queryable, locale: Locale, slug: string): Promise<TagView | null> {
  const [match] = await db
    .select({ id: tagTranslations.tagId })
    .from(tagTranslations)
    .where(and(eq(tagTranslations.locale, locale), eq(tagTranslations.slug, slug)))
    .limit(1);
  if (!match) return null;
  const rows = await db.select().from(tagTranslations).where(eq(tagTranslations.tagId, match.id));
  const t = rows.find((r) => r.locale === locale)!;
  return {
    id: match.id,
    name: t.name,
    slug: t.slug,
    alternates: Object.fromEntries(rows.map((r) => [r.locale, `/${r.locale}/tag/${r.slug}`])),
  };
}

// ---------------------------------------------------------------------------
// Home and sitemap
// ---------------------------------------------------------------------------

/** One home band: a top-level section and its newest articles (R7). */
export type HomeBand = { category: Link & { id: number }; items: ArticleCard[] };

export type HomeView = {
  /** The 3 most recently featured (newest as fallback): the mosaic (R15). */
  mosaic: ArticleCard[];
  /** The 10 newest not in the mosaic: "Highlights" (R7). */
  highlights: ArticleCard[];
  bands: HomeBand[];
};

/** Mosaic size and sidebar size (R15): the sidebar shows the featured articles after the mosaic. */
export const MOSAIC_SIZE = 3;
export const SIDEBAR_SIZE = 5;
const BAND_SIZE = 4;

/** Newest articles per top-level section, as cards: two queries whatever the number of sections. */
async function bandsFor(db: Queryable, locale: Locale, sections: { id: number; name: string; slug: string }[], perSection: number): Promise<HomeBand[]> {
  const picks = await newestPerTopCategory(db, locale, perSection);
  const { items: cards } = await listArticles(db, { locale, articleIds: picks.map((p) => p.id), limit: picks.length || 1, countTotal: false });
  return sections.map((c) => {
    const ids = new Set(picks.filter((p) => Number(p.topCategoryId) === c.id).map((p) => p.id));
    return { category: { id: c.id, name: c.name, slug: c.slug }, items: cards.filter((a) => ids.has(a.id)) };
  });
}

/** Ids of the newest published articles per top-level category (subcategories included), in one query. */
export async function newestPerTopCategory(db: Queryable, locale: Locale, perCategory: number): Promise<{ id: number; topCategoryId: number }[]> {
  const t = articleTranslations;
  const ranked = db
    .select({
      id: articles.id,
      topCategoryId: sql<number>`coalesce(${categories.parentId}, ${categories.id})`.as("top_category_id"),
      rank: sql<number>`row_number() over (partition by coalesce(${categories.parentId}, ${categories.id}) order by ${t.publishedAt} desc, ${articles.id} desc)`.as("rank"),
    })
    .from(t)
    .innerJoin(articles, eq(articles.id, t.articleId))
    .innerJoin(categories, eq(categories.id, articles.categoryId))
    .where(and(eq(t.locale, locale), isPublished(t)))
    .as("ranked");
  return db.select({ id: ranked.id, topCategoryId: ranked.topCategoryId }).from(ranked).where(lte(ranked.rank, perCategory));
}

/**
 * Home (R7, R15): mosaic, highlights, one band per section. A fixed number of queries
 * whatever the number of sections, never more than 3 at once: more concurrent queries
 * than the client's `max` connections get pipelined, which hangs through Hyperdrive in
 * production (see src/db/client.ts and AGENTS.md).
 */
export async function getHome(db: Queryable, locale: Locale): Promise<HomeView> {
  const [featured, newest, nav] = await Promise.all([
    listArticles(db, { locale, limit: MOSAIC_SIZE, featuredFirst: true, countTotal: false }),
    listArticles(db, { locale, limit: MOSAIC_SIZE + 10, countTotal: false }),
    getNavCategories(db, locale),
  ]);
  const mosaic = featured.items;
  const inMosaic = new Set(mosaic.map((a) => a.id));
  const bands = await bandsFor(db, locale, nav, BAND_SIZE);
  return {
    mosaic,
    highlights: newest.items.filter((a) => !inMosaic.has(a.id)).slice(0, 10),
    bands: bands.filter((b) => b.items.length > 0),
  };
}

/** Sidebar (R8, R15): the featured articles after the mosaic's, newest as fallback. One query. */
export async function getSidebar(db: Queryable, locale: Locale): Promise<ArticleCard[]> {
  const { items } = await listArticles(db, { locale, limit: MOSAIC_SIZE + SIDEBAR_SIZE, featuredFirst: true, countTotal: false });
  return items.slice(MOSAIC_SIZE);
}

/** A menu section: its subcategories and 3 newest articles for the dropdown panel (R5, R6). */
export type MenuSection = NavCategory & { latest: ArticleCard[] };

/** The menu, one query at a time (it renders beside other components' queries). */
export async function getMenu(db: Queryable, locale: Locale): Promise<MenuSection[]> {
  const nav = await getNavCategories(db, locale);
  const bands = await bandsFor(db, locale, nav, 3);
  return nav.map((c) => ({ ...c, latest: bands.find((b) => b.category.id === c.id)?.items ?? [] }));
}

export type SitemapEntry = { path: string; lastModified: string | null; alternates: Alternates };

export async function listSitemapEntries(db: Queryable): Promise<SitemapEntry[]> {
  const t = articleTranslations;
  const [articleRows, categoryRows, tagRows, authorRows] = await Promise.all([
    db.select({ id: t.articleId, locale: t.locale, slug: t.slug, updatedAt: t.updatedAt }).from(t).where(isPublished(t)),
    db.select().from(categoryTranslations),
    db.select().from(tagTranslations),
    db.select({ slug: authors.slug, updatedAt: authors.updatedAt }).from(authors),
  ]);

  const grouped = <R extends { locale: Locale; slug: string }>(rows: R[], key: (r: R) => number, path: (r: R) => string, modified: (r: R) => Date | null) => {
    const byId = new Map<number, R[]>();
    for (const r of rows) byId.set(key(r), [...(byId.get(key(r)) ?? []), r]);
    return [...byId.values()].flatMap((group) => {
      const alternates: Alternates = Object.fromEntries(group.map((r) => [r.locale, path(r)]));
      return group.map((r) => ({ path: path(r), lastModified: modified(r)?.toISOString() ?? null, alternates }));
    });
  };

  return [
    ...LOCALES.map((l) => ({ path: `/${l}`, lastModified: null, alternates: Object.fromEntries(LOCALES.map((x) => [x, `/${x}`])) })),
    ...LOCALES.map((l) => ({ path: `/${l}/about`, lastModified: null, alternates: Object.fromEntries(LOCALES.map((x) => [x, `/${x}/about`])) })),
    ...grouped(articleRows, (r) => r.id, (r) => `/${r.locale}/${r.slug}`, (r) => r.updatedAt),
    ...grouped(categoryRows, (r) => r.categoryId, (r) => `/${r.locale}/category/${r.slug}`, () => null),
    ...grouped(tagRows, (r) => r.tagId, (r) => `/${r.locale}/tag/${r.slug}`, () => null),
    ...authorRows.flatMap((a) => {
      const alternates = Object.fromEntries(LOCALES.map((l) => [l, `/${l}/author/${a.slug}`]));
      return LOCALES.map((l) => ({ path: `/${l}/author/${a.slug}`, lastModified: a.updatedAt.toISOString(), alternates }));
    }),
  ];
}
