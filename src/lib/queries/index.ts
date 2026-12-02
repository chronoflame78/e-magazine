// Cached query layer used by pages. Design: docs/features/reading-pages/design.md (D12)
//
// - `unstable_cache` stores each result and, more importantly, attaches cache tags to
//   the page being rendered. The admin revalidates these tags after a write, using the
//   contract in docs/features/content-model/design.md.
// - React `cache` de-duplicates calls within one request (e.g. generateMetadata and
//   the page both loading the same article).
// - Slug → id lookups are deliberately *not* stored: they decide which tags apply.
import { unstable_cache } from "next/cache";
import { cache } from "react";
import { getDb } from "@/db/client";
import type { Locale } from "@/lib/locales";
import * as q from "./public";

export { PAGE_SIZE } from "./public";
export type * from "./public";

/** Safety net: anything not revalidated by a tag refreshes after a day (D12). */
export const REVALIDATE_SECONDS = 86_400;

const stored = <T>(key: string[], tags: string[], load: () => Promise<T>) =>
  unstable_cache(load, key, { tags, revalidate: REVALIDATE_SECONDS })();

export const getNavCategories = cache((locale: Locale) =>
  stored(["nav", locale], ["nav"], async () => q.getNavCategories(await getDb(), locale)),
);

export const getHome = cache((locale: Locale) =>
  stored(["home", locale], ["home", `locale:${locale}`, "nav"], async () => q.getHome(await getDb(), locale)),
);

/**
 * Menu with each section's newest articles (R6). Tagged "home" too, which every article
 * save expires: a publish refreshes every page's menu (cost stated in the design).
 */
export const getMenu = cache((locale: Locale) =>
  stored(["menu", locale], ["nav", "home", `locale:${locale}`], async () => q.getMenu(await getDb(), locale)),
);

/** Sidebar on home, article and listing pages (R8, R15). */
export const getSidebar = cache((locale: Locale) =>
  stored(["sidebar", locale], ["home", `locale:${locale}`], async () => q.getSidebar(await getDb(), locale)),
);

export type ArticlePage =
  | { kind: "article"; article: q.ArticleView; related: q.ArticleCard[] }
  | { kind: "redirect"; slug: string };

export const getArticlePage = cache(async (locale: Locale, slug: string): Promise<ArticlePage | null> => {
  const lookup = await q.lookupArticle(await getDb(), locale, slug);
  if (!lookup) return null;
  if (lookup.kind === "redirect") return lookup;

  const { articleId, categoryId, parentCategoryId } = lookup;
  const tags = [
    `article:${articleId}`,
    `category:${categoryId}`,
    ...(parentCategoryId ? [`category:${parentCategoryId}`] : []),
    ...lookup.authorIds.map((id) => `author:${id}`),
    ...lookup.tagIds.map((id) => `tag:${id}`),
    ...(lookup.heroMediaId ? [`media:${lookup.heroMediaId}`] : []),
  ];
  const [article, related] = await Promise.all([
    stored(["article", locale, String(articleId)], tags, async () => q.getArticle(await getDb(), locale, articleId)),
    stored(["related", locale, String(articleId)], [`category:${categoryId}`], async () =>
      q.listArticles(await getDb(), { locale, categoryId, excludeArticleId: articleId, limit: 4, countTotal: false }),
    ),
  ]);
  return article ? { kind: "article", article, related: related.items } : null;
});

export const getCategoryPage = cache(async (locale: Locale, slug: string, page: number) => {
  const found = await q.getCategoryBySlug(await getDb(), locale, slug);
  if (!found) return null;
  // The list includes subcategories' articles, so it also carries their tags.
  const tags = [`category:${found.id}`, ...found.children.map((c) => `category:${c.id}`), "nav"];
  const category = await stored(["category", locale, String(found.id)], tags, async () =>
    q.getCategoryBySlug(await getDb(), locale, slug),
  );
  const list = await stored(["category-list", locale, String(found.id), String(page)], tags, async () =>
    q.listArticles(await getDb(), { locale, categoryId: found.id, limit: q.PAGE_SIZE, offset: (page - 1) * q.PAGE_SIZE }),
  );
  return category ? { category, ...list } : null;
});

export const getAuthorPage = cache(async (locale: Locale, slug: string, page: number) => {
  const found = await q.getAuthorBySlug(await getDb(), locale, slug);
  if (!found) return null;
  const tags = [`author:${found.id}`];
  const author = await stored(["author", locale, String(found.id)], tags, async () =>
    q.getAuthorBySlug(await getDb(), locale, slug),
  );
  const list = await stored(["author-list", locale, String(found.id), String(page)], tags, async () =>
    q.listArticles(await getDb(), { locale, authorId: found.id, limit: q.PAGE_SIZE, offset: (page - 1) * q.PAGE_SIZE }),
  );
  return author ? { author, ...list } : null;
});

export const getTagPage = cache(async (locale: Locale, slug: string, page: number) => {
  const found = await q.getTagBySlug(await getDb(), locale, slug);
  if (!found) return null;
  const tags = [`tag:${found.id}`];
  const tag = await stored(["tag", locale, String(found.id)], tags, async () => q.getTagBySlug(await getDb(), locale, slug));
  const list = await stored(["tag-list", locale, String(found.id), String(page)], tags, async () =>
    q.listArticles(await getDb(), { locale, tagId: found.id, limit: q.PAGE_SIZE, offset: (page - 1) * q.PAGE_SIZE }),
  );
  return tag ? { tag, ...list } : null;
});

export async function getSitemapEntries() {
  return q.listSitemapEntries(await getDb());
}
