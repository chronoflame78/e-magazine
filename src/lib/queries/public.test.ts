// Tests for the public query functions (reading-pages D8, D9). Each test builds its own
// data inside a rolled-back transaction; slugs are prefixed "qt-" to avoid seed data.
import { describe, expect, it } from "vitest";
import * as s from "@/db/schema";
import { dbUp, inRollback, type Tx } from "@/db/test-utils";
import { eq, isNotNull } from "drizzle-orm";
import { getArticle, getCategoryBySlug, getHome, getMenu, getSidebar, listArticles, lookupArticle, MOSAIC_SIZE, newestPerTopCategory } from "./public";

type Publish = "published" | "draft" | "future";

const PAST = new Date("2020-01-01T00:00:00Z");
const FUTURE = new Date("2099-01-01T00:00:00Z");

async function category(tx: Tx, slug: string, parentId?: number) {
  const [c] = await tx.insert(s.categories).values({ parentId }).returning();
  await tx.insert(s.categoryTranslations).values([
    { categoryId: c.id, locale: "vi", name: `VI ${slug}`, slug: `qt-${slug}` },
    { categoryId: c.id, locale: "en", name: `EN ${slug}`, slug: `qt-${slug}-en` },
  ]);
  return c.id;
}

/** An article with the given state per language (omit a language for no translation). */
async function article(tx: Tx, categoryId: number, name: string, states: Partial<Record<s.Locale, Publish>>, publishedAt = PAST) {
  const [a] = await tx.insert(s.articles).values({ categoryId }).returning();
  for (const [locale, state] of Object.entries(states) as [s.Locale, Publish][]) {
    await tx.insert(s.articleTranslations).values({
      articleId: a.id,
      locale,
      slug: `qt-${name}-${locale}`,
      title: `${name} ${locale}`,
      bodyJson: {},
      bodyHtml: `<p>${name}</p>`,
      status: state === "draft" ? "draft" : "published",
      publishedAt: state === "draft" ? null : state === "future" ? FUTURE : publishedAt,
    });
  }
  return a.id;
}

const ids = (r: { items: { id: number }[] }) => r.items.map((i) => i.id);

describe.skipIf(!dbUp)("listArticles", () => {
  it("returns only published translations in the requested language, newest first", () =>
    inRollback(async (tx) => {
      const cat = await category(tx, "list");
      const both = await article(tx, cat, "both", { vi: "published", en: "published" }, new Date("2021-01-01Z"));
      const viOnly = await article(tx, cat, "vionly", { vi: "published", en: "draft" }, new Date("2022-01-01Z"));
      await article(tx, cat, "draft", { vi: "draft" });
      await article(tx, cat, "future", { vi: "future" });

      const vi = await listArticles(tx, { locale: "vi", categoryId: cat });
      expect(ids(vi)).toEqual([viOnly, both]);
      expect(vi.total).toBe(2);

      const en = await listArticles(tx, { locale: "en", categoryId: cat });
      expect(ids(en)).toEqual([both]);
      expect(en.items[0]).toMatchObject({ slug: "qt-both-en", title: "both en", category: { name: "EN list", slug: "qt-list-en" } });
    }));

  it("includes subcategory articles in the parent category", () =>
    inRollback(async (tx) => {
      const parent = await category(tx, "parent");
      const child = await category(tx, "child", parent);
      const inParent = await article(tx, parent, "p", { vi: "published" }, new Date("2021-01-01Z"));
      const inChild = await article(tx, child, "c", { vi: "published" }, new Date("2022-01-01Z"));
      expect(ids(await listArticles(tx, { locale: "vi", categoryId: parent }))).toEqual([inChild, inParent]);
      expect(ids(await listArticles(tx, { locale: "vi", categoryId: child }))).toEqual([inChild]);
    }));

  it("filters by author and tag, and can exclude an article", () =>
    inRollback(async (tx) => {
      const cat = await category(tx, "filters");
      const a1 = await article(tx, cat, "a1", { vi: "published" });
      const a2 = await article(tx, cat, "a2", { vi: "published" });
      const [author] = await tx.insert(s.authors).values({ name: "QT", slug: "qt-author" }).returning();
      const [tag] = await tx.insert(s.tags).values({}).returning();
      await tx.insert(s.articleAuthors).values({ articleId: a1, authorId: author.id });
      await tx.insert(s.articleTags).values({ articleId: a2, tagId: tag.id });

      expect(ids(await listArticles(tx, { locale: "vi", authorId: author.id }))).toEqual([a1]);
      expect(ids(await listArticles(tx, { locale: "vi", tagId: tag.id }))).toEqual([a2]);
      expect(ids(await listArticles(tx, { locale: "vi", categoryId: cat, excludeArticleId: a1 }))).toEqual([a2]);
    }));

  it("paginates with limit/offset and reports the full total", () =>
    inRollback(async (tx) => {
      const cat = await category(tx, "paging");
      for (let i = 0; i < 5; i++) await article(tx, cat, `p${i}`, { vi: "published" }, new Date(Date.UTC(2021, 0, 1 + i)));
      const page2 = await listArticles(tx, { locale: "vi", categoryId: cat, limit: 2, offset: 2 });
      expect(page2.total).toBe(5);
      expect(page2.items.map((i) => i.slug)).toEqual(["qt-p2-vi", "qt-p1-vi"]);
      expect(page2.items[0].publishedAt).toBe("2021-01-03T00:00:00.000Z"); // JSON-safe string
    }));
});

describe.skipIf(!dbUp)("lookupArticle", () => {
  it("finds a published article with the ids its cache tags need", () =>
    inRollback(async (tx) => {
      const parent = await category(tx, "lp");
      const cat = await category(tx, "lc", parent);
      const id = await article(tx, cat, "look", { vi: "published" });
      const [author] = await tx.insert(s.authors).values({ name: "QT", slug: "qt-look-author" }).returning();
      await tx.insert(s.articleAuthors).values({ articleId: id, authorId: author.id });

      expect(await lookupArticle(tx, "vi", "qt-look-vi")).toEqual({
        kind: "found", articleId: id, categoryId: cat, parentCategoryId: parent, authorIds: [author.id], tagIds: [], heroMediaId: null,
      });
    }));

  it("doesn't find drafts, future articles, or the slug in the wrong language", () =>
    inRollback(async (tx) => {
      const cat = await category(tx, "hidden");
      await article(tx, cat, "d", { vi: "draft" });
      await article(tx, cat, "f", { vi: "future" });
      await article(tx, cat, "x", { en: "published" });
      expect(await lookupArticle(tx, "vi", "qt-d-vi")).toBeNull();
      expect(await lookupArticle(tx, "vi", "qt-f-vi")).toBeNull();
      expect(await lookupArticle(tx, "vi", "qt-x-en")).toBeNull();
    }));

  it("redirects an old slug to the current one, unless the article is no longer published", () =>
    inRollback(async (tx) => {
      const cat = await category(tx, "hist");
      const live = await article(tx, cat, "live", { en: "published" });
      const gone = await article(tx, cat, "gone", { en: "draft" });
      await tx.insert(s.articleSlugHistory).values([
        { articleId: live, locale: "en", slug: "qt-live-old" },
        { articleId: gone, locale: "en", slug: "qt-gone-old" },
      ]);
      expect(await lookupArticle(tx, "en", "qt-live-old")).toEqual({ kind: "redirect", slug: "qt-live-en" });
      expect(await lookupArticle(tx, "en", "qt-gone-old")).toBeNull();
    }));
});

describe.skipIf(!dbUp)("getArticle", () => {
  it("lists only published translations as alternates (for the switcher and hreflang)", () =>
    inRollback(async (tx) => {
      const cat = await category(tx, "alt");
      const both = await article(tx, cat, "both", { vi: "published", en: "published" });
      const viOnly = await article(tx, cat, "half", { vi: "published", en: "draft" });

      expect((await getArticle(tx, "vi", both))?.alternates).toEqual({ vi: "/vi/qt-both-vi", en: "/en/qt-both-en" });
      expect((await getArticle(tx, "vi", viOnly))?.alternates).toEqual({ vi: "/vi/qt-half-vi" });
      expect(await getArticle(tx, "en", viOnly)).toBeNull();
    }));

  it("returns authors in byline order and the category breadcrumb", () =>
    inRollback(async (tx) => {
      const parent = await category(tx, "bp");
      const cat = await category(tx, "bc", parent);
      const id = await article(tx, cat, "byline", { vi: "published" });
      const [a, b] = await tx.insert(s.authors).values([{ name: "Second", slug: "qt-second" }, { name: "First", slug: "qt-first" }]).returning();
      await tx.insert(s.articleAuthors).values([
        { articleId: id, authorId: a.id, position: 1 },
        { articleId: id, authorId: b.id, position: 0 },
      ]);
      const view = await getArticle(tx, "vi", id);
      expect(view?.authors.map((x) => x.name)).toEqual(["First", "Second"]);
      expect(view?.category).toMatchObject({ name: "VI bc", slug: "qt-bc" });
      expect(view?.parentCategory).toMatchObject({ name: "VI bp", slug: "qt-bp" });
    }));
});

describe.skipIf(!dbUp)("getCategoryBySlug", () => {
  it("returns subcategories and both languages' URLs", () =>
    inRollback(async (tx) => {
      const parent = await category(tx, "cat");
      await category(tx, "sub", parent);
      const view = await getCategoryBySlug(tx, "vi", "qt-cat");
      expect(view?.children.map((c) => c.slug)).toEqual(["qt-sub"]);
      expect(view?.alternates).toEqual({ vi: "/vi/category/qt-cat", en: "/en/category/qt-cat-en" });
      expect(await getCategoryBySlug(tx, "en", "qt-cat")).toBeNull(); // Vietnamese slug in English URL
      expect(view?.siblings).toEqual([]);
    }));

  it("gives a subcategory its parent's children, itself included, for the chips", () =>
    inRollback(async (tx) => {
      const parent = await category(tx, "sib-parent");
      await category(tx, "sib-a", parent);
      await category(tx, "sib-b", parent);
      const view = await getCategoryBySlug(tx, "vi", "qt-sib-b");
      expect(view?.siblings.map((c) => c.slug).sort()).toEqual(["qt-sib-a", "qt-sib-b"]);
      expect(view?.children).toEqual([]);
    }));
});

describe.skipIf(!dbUp)("newestPerTopCategory (home sections)", () => {
  it("picks the newest published articles per top-level category, counting subcategories", () =>
    inRollback(async (tx) => {
      const parent = await category(tx, "home-parent");
      const child = await category(tx, "home-child", parent);
      const other = await category(tx, "home-other");
      const day = (d: number) => new Date(Date.UTC(2021, 0, d));
      const p1 = await article(tx, parent, "hp1", { vi: "published" }, day(1));
      const c2 = await article(tx, child, "hc2", { vi: "published" }, day(2));
      const p3 = await article(tx, parent, "hp3", { vi: "published" }, day(3));
      const c4 = await article(tx, child, "hc4", { vi: "published" }, day(4));
      await article(tx, child, "hdraft", { vi: "draft" });
      const o1 = await article(tx, other, "ho1", { vi: "published", en: "published" }, day(1));

      const picks = await newestPerTopCategory(tx, "vi", 3);
      const of = (top: number) => picks.filter((p) => Number(p.topCategoryId) === top).map((p) => p.id).sort();
      expect(of(parent)).toEqual([c2, p3, c4].sort()); // p1 is the 4th newest
      expect(of(other)).toEqual([o1]);
      expect(of(child)).toEqual([]); // grouped under its parent
      expect(picks.map((p) => p.id)).not.toContain(p1);

      const en = await newestPerTopCategory(tx, "en", 3);
      expect(en.filter((p) => [parent, other].includes(Number(p.topCategoryId))).map((p) => p.id)).toEqual([o1]);
    }));
});

describe.skipIf(!dbUp)("featured articles (reading-pages R15)", () => {
  it("puts the most recently featured first, then the newest; the sidebar takes the ones after the mosaic", () =>
    inRollback(async (tx) => {
      await tx.update(s.articles).set({ featuredAt: null }); // ignore the seed data's featured articles (rolled back)
      // Move the seed data into the past, so a sample article published today can't outrank these.
      await tx.update(s.articleTranslations).set({ publishedAt: new Date("2000-01-01T00:00:00Z") }).where(isNotNull(s.articleTranslations.publishedAt));
      const cat = await category(tx, "feat");
      // Minutes ago: published (not in the future) and newer than the seed data.
      const day = (d: number) => new Date(Date.now() - (100 - d) * 60_000);
      const made: number[] = [];
      for (let d = 1; d <= 10; d++) made.push(await article(tx, cat, `feat${d}`, { vi: "published" }, day(d)));
      const draftFeatured = await article(tx, cat, "featdraft", { vi: "draft" });
      // Featured: article 2 (most recently), then 5; and a draft, which must never show.
      await tx.update(s.articles).set({ featuredAt: day(20) }).where(eq(s.articles.id, made[1]));
      await tx.update(s.articles).set({ featuredAt: day(19) }).where(eq(s.articles.id, made[4]));
      await tx.update(s.articles).set({ featuredAt: day(21) }).where(eq(s.articles.id, draftFeatured));

      const list = await listArticles(tx, { locale: "vi", limit: 4, featuredFirst: true, countTotal: false });
      expect(ids(list)).toEqual([made[1], made[4], made[9], made[8]]); // featured, then newest
      expect(list.total).toBe(-1);

      const home = await getHome(tx, "vi");
      expect(home.mosaic.map((a) => a.id)).toEqual([made[1], made[4], made[9]]);
      expect(home.highlights.map((a) => a.id)).not.toContain(made[1]); // no repeats of the mosaic
      expect(home.highlights[0].id).toBe(made[8]);

      const sidebar = await getSidebar(tx, "vi");
      expect(sidebar.map((a) => a.id)).toEqual([made[8], made[7], made[6], made[5], made[3]]);
      expect(MOSAIC_SIZE).toBe(3);
    }));
});

describe.skipIf(!dbUp)("getMenu (reading-pages R5, R6)", () => {
  it("lists each section's subcategories and its 3 newest articles, subcategories included", () =>
    inRollback(async (tx) => {
      const parent = await category(tx, "menu-parent");
      const child = await category(tx, "menu-child", parent);
      const day = (d: number) => new Date(Date.now() - (100 - d) * 60_000);
      const a1 = await article(tx, parent, "menu1", { vi: "published" }, day(1));
      const a2 = await article(tx, child, "menu2", { vi: "published" }, day(2));
      const a3 = await article(tx, child, "menu3", { vi: "published" }, day(3));
      const a4 = await article(tx, parent, "menu4", { vi: "published" }, day(4));
      await article(tx, child, "menudraft", { vi: "draft" });

      const section = (await getMenu(tx, "vi")).find((m) => m.id === parent)!;
      expect(section.children.map((c) => c.id)).toEqual([child]);
      expect(section.latest.map((a) => a.id)).toEqual([a4, a3, a2]);
      expect(section.latest.map((a) => a.id)).not.toContain(a1);
    }));
});
