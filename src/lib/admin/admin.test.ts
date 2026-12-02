// Database tests for admin writes and the login limit (rolled-back transactions).
import { and, eq } from "drizzle-orm";
import { describe, expect, it } from "vitest";
import * as s from "@/db/schema";
import { dbUp, inRollback, type Tx } from "@/db/test-utils";
import { isLoginAllowed, MAX_FAILURES_PER_IP, MAX_FAILURES_TOTAL, recordLoginAttempt } from "@/lib/auth/rate-limit";
import { getArticle, lookupArticle } from "@/lib/queries/public";
import { saveArticle } from "./articles";
import { deleteAuthor, deleteCategory, deleteTag, saveCategory } from "./taxonomy";
import type { ArticleInput, TranslationInput } from "./validate";

const body = { type: "doc", content: [{ type: "paragraph", content: [{ type: "text", text: "x" }] }] };

function tr(slug: string, status: TranslationInput["status"] = "draft"): TranslationInput {
  return { title: slug, slug, excerpt: null, bodyJson: body, bodyHtml: "<p>x</p>", credits: null, seoTitle: null, seoDescription: null, status };
}

async function fixtures(tx: Tx) {
  const [parent] = await tx.insert(s.categories).values({}).returning();
  const [cat] = await tx.insert(s.categories).values({ parentId: parent.id }).returning();
  const [other] = await tx.insert(s.categories).values({}).returning();
  const [hero] = await tx.insert(s.media).values({ r2Key: "test/admin-hero.svg", mimeType: "image/svg+xml", width: 1, height: 1, sizeBytes: 1 }).returning();
  const [a1, a2] = await tx.insert(s.authors).values([{ name: "A1", slug: "at-a1" }, { name: "A2", slug: "at-a2" }]).returning();
  return { parent: parent.id, cat: cat.id, other: other.id, hero: hero.id, a1: a1.id, a2: a2.id };
}

function input(f: Awaited<ReturnType<typeof fixtures>>, translations: ArticleInput["translations"], over: Partial<ArticleInput> = {}): ArticleInput {
  return { id: null, categoryId: f.cat, heroMediaId: f.hero, authorIds: [], tagIds: [], translations, ...over };
}

const ok = <T extends { ok: boolean }>(r: T) => {
  expect(r, JSON.stringify(r)).toMatchObject({ ok: true });
  return r as Extract<T, { ok: true }>;
};

describe.skipIf(!dbUp)("login rate limit", () => {
  it("blocks an IP after too many failures, without blocking other IPs", () =>
    inRollback(async (tx) => {
      await tx.delete(s.adminLoginAttempts);
      for (let i = 0; i < MAX_FAILURES_PER_IP; i++) await recordLoginAttempt(tx, "1.1.1.1", false);
      expect(await isLoginAllowed(tx, "1.1.1.1")).toBe(false);
      expect(await isLoginAllowed(tx, "2.2.2.2")).toBe(true);
    }));

  it("blocks everyone after too many failures overall", () =>
    inRollback(async (tx) => {
      await tx.delete(s.adminLoginAttempts);
      for (let i = 0; i < MAX_FAILURES_TOTAL; i++) await recordLoginAttempt(tx, `10.0.0.${i}`, false);
      expect(await isLoginAllowed(tx, "3.3.3.3")).toBe(false);
    }));

  it("ignores successes and failures older than the window, and cleans up old rows", () =>
    inRollback(async (tx) => {
      await tx.delete(s.adminLoginAttempts);
      for (let i = 0; i < 10; i++) await recordLoginAttempt(tx, "4.4.4.4", true);
      const old = new Date(Date.now() - 20 * 60 * 1000);
      const ancient = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000);
      await tx.insert(s.adminLoginAttempts).values(Array.from({ length: 10 }, () => ({ ip: "4.4.4.4", succeeded: false, attemptedAt: old })));
      await tx.insert(s.adminLoginAttempts).values({ ip: "9.9.9.9", succeeded: false, attemptedAt: ancient });
      expect(await isLoginAllowed(tx, "4.4.4.4")).toBe(true);
      await recordLoginAttempt(tx, "5.5.5.5", true);
      expect(await tx.select().from(s.adminLoginAttempts).where(eq(s.adminLoginAttempts.ip, "9.9.9.9"))).toHaveLength(0);
    }));
});

describe.skipIf(!dbUp)("saveArticle", () => {
  it("creates an article in both languages with ordered authors", () =>
    inRollback(async (tx) => {
      const f = await fixtures(tx);
      const r = ok(await saveArticle(tx, input(f, { vi: tr("at-tao-vi"), en: tr("at-create-en") }, { authorIds: [f.a2, f.a1] }), "admin"));
      const authors = await tx.select().from(s.articleAuthors).where(eq(s.articleAuthors.articleId, r.id)).orderBy(s.articleAuthors.position);
      expect(authors.map((a) => a.authorId)).toEqual([f.a2, f.a1]);
      const [article] = await tx.select().from(s.articles).where(eq(s.articles.id, r.id));
      expect(article).toMatchObject({ createdBy: "admin", updatedBy: "admin" });
      // cache contract: article, its category and parent, home, both locales, its authors
      expect(r.invalidate.tags).toEqual(
        expect.arrayContaining([`article:${r.id}`, `category:${f.cat}`, `category:${f.parent}`, "home", "locale:vi", "locale:en", `author:${f.a1}`, `author:${f.a2}`]),
      );
      expect(r.invalidate.paths).toEqual(expect.arrayContaining(["/vi/at-tao-vi", "/en/at-create-en"]));
    }));

  it("sets published_at on first publish only, and the article becomes public", () =>
    inRollback(async (tx) => {
      const f = await fixtures(tx);
      const r = ok(await saveArticle(tx, input(f, { vi: tr("at-pub") }), "admin"));
      expect(await lookupArticle(tx, "vi", "at-pub")).toBeNull(); // draft: not public

      ok(await saveArticle(tx, input(f, { vi: tr("at-pub", "published") }, { id: r.id }), "admin"));
      const [first] = await tx.select().from(s.articleTranslations).where(eq(s.articleTranslations.articleId, r.id));
      expect(first.publishedAt).toBeInstanceOf(Date);
      expect(await lookupArticle(tx, "vi", "at-pub")).toMatchObject({ kind: "found", articleId: r.id });

      ok(await saveArticle(tx, input(f, { vi: { ...tr("at-pub", "published"), title: "edited" } }, { id: r.id }), "admin"));
      const [second] = await tx.select().from(s.articleTranslations).where(eq(s.articleTranslations.articleId, r.id));
      expect(second.publishedAt?.getTime()).toBe(first.publishedAt?.getTime());
      expect(second.title).toBe("edited");

      ok(await saveArticle(tx, input(f, { vi: tr("at-pub", "archived") }, { id: r.id }), "admin"));
      expect(await lookupArticle(tx, "vi", "at-pub")).toBeNull(); // archived: gone from the public site
    }));

  it("keeps the old slug as a redirect when a published article's slug changes", () =>
    inRollback(async (tx) => {
      const f = await fixtures(tx);
      const r = ok(await saveArticle(tx, input(f, { en: tr("at-old", "published") }), "admin"));
      const changed = ok(await saveArticle(tx, input(f, { en: tr("at-new", "published") }, { id: r.id }), "admin"));
      expect(await lookupArticle(tx, "en", "at-old")).toEqual({ kind: "redirect", slug: "at-new" });
      expect(changed.invalidate.paths).toEqual(expect.arrayContaining(["/en/at-old", "/en/at-new"]));

      // taking the old slug back: it is current again, no longer a redirect
      ok(await saveArticle(tx, input(f, { en: tr("at-old", "published") }, { id: r.id }), "admin"));
      expect(await lookupArticle(tx, "en", "at-old")).toMatchObject({ kind: "found" });
      expect(await lookupArticle(tx, "en", "at-new")).toEqual({ kind: "redirect", slug: "at-old" });
    }));

  it("doesn't keep history for slugs that were never public", () =>
    inRollback(async (tx) => {
      const f = await fixtures(tx);
      const r = ok(await saveArticle(tx, input(f, { en: tr("at-draft-a") }), "admin"));
      ok(await saveArticle(tx, input(f, { en: tr("at-draft-b") }, { id: r.id }), "admin"));
      expect(await tx.select().from(s.articleSlugHistory).where(eq(s.articleSlugHistory.articleId, r.id))).toHaveLength(0);
    }));

  it("refuses a slug another article uses, or used to use", () =>
    inRollback(async (tx) => {
      const f = await fixtures(tx);
      const a = ok(await saveArticle(tx, input(f, { vi: tr("at-taken", "published") }), "admin"));
      expect(await saveArticle(tx, input(f, { vi: tr("at-taken") }), "admin")).toMatchObject({ ok: false, errors: { "vi.slug": expect.stringContaining("already used") } });

      ok(await saveArticle(tx, input(f, { vi: tr("at-moved", "published") }, { id: a.id }), "admin")); // at-taken now redirects to a
      expect(await saveArticle(tx, input(f, { vi: tr("at-taken") }), "admin")).toMatchObject({ ok: false, errors: { "vi.slug": expect.stringContaining("used to belong") } });
    }));

  it("refreshes both the old and the new category when an article moves", () =>
    inRollback(async (tx) => {
      const f = await fixtures(tx);
      const r = ok(await saveArticle(tx, input(f, { vi: tr("at-move") }), "admin"));
      const moved = ok(await saveArticle(tx, input(f, { vi: tr("at-move") }, { id: r.id, categoryId: f.other }), "admin"));
      expect(moved.invalidate.tags).toEqual(expect.arrayContaining([`category:${f.other}`, `category:${f.cat}`, `category:${f.parent}`]));
    }));

  it("refreshes removed authors too", () =>
    inRollback(async (tx) => {
      const f = await fixtures(tx);
      const r = ok(await saveArticle(tx, input(f, { vi: tr("at-auth") }, { authorIds: [f.a1] }), "admin"));
      const changed = ok(await saveArticle(tx, input(f, { vi: tr("at-auth") }, { id: r.id, authorIds: [f.a2] }), "admin"));
      expect(changed.invalidate.tags).toEqual(expect.arrayContaining([`author:${f.a1}`, `author:${f.a2}`]));
    }));

  it("turns a missing reference into a form error instead of crashing", () =>
    inRollback(async (tx) => {
      const f = await fixtures(tx);
      expect(await saveArticle(tx, input(f, { vi: tr("at-missing") }, { categoryId: 999_999 }), "admin")).toMatchObject({ ok: false, errors: { form: expect.any(String) } });
    }));

  it("previews a draft through the public view shape without listing it as an alternate", () =>
    inRollback(async (tx) => {
      const f = await fixtures(tx);
      const r = ok(await saveArticle(tx, input(f, { vi: tr("at-prev"), en: tr("at-prev-en", "published") }), "admin"));
      expect(await getArticle(tx, "vi", r.id)).toBeNull(); // public: draft hidden
      const preview = await getArticle(tx, "vi", r.id, { includeUnpublished: true });
      expect(preview?.slug).toBe("at-prev");
      expect(preview?.alternates).toEqual({ en: "/en/at-prev-en" });
    }));
});

describe.skipIf(!dbUp)("taxonomy", () => {
  it("refuses to delete a category, author or tag that is in use, and says why", () =>
    inRollback(async (tx) => {
      const f = await fixtures(tx);
      const [tag] = await tx.insert(s.tags).values({}).returning();
      ok(await saveArticle(tx, input(f, { vi: tr("at-use") }, { authorIds: [f.a1], tagIds: [tag.id] }), "admin"));
      expect(await deleteCategory(tx, f.cat)).toMatchObject({ ok: false, errors: { form: expect.stringContaining("1 article") } });
      expect(await deleteCategory(tx, f.parent)).toMatchObject({ ok: false, errors: { form: expect.stringContaining("subcategor") } });
      expect(await deleteAuthor(tx, f.a1)).toMatchObject({ ok: false });
      expect(await deleteTag(tx, tag.id)).toMatchObject({ ok: false });
      ok(await deleteAuthor(tx, f.a2)); // unused: fine
    }));

  it("keeps categories at most two levels deep", () =>
    inRollback(async (tx) => {
      const f = await fixtures(tx);
      const t = { vi: { name: "x", slug: "at-cat-x", description: null }, en: { name: "x", slug: "at-cat-x-en", description: null } };
      expect(await saveCategory(tx, { id: null, parentId: f.cat, position: 0, translations: t })).toMatchObject({ ok: false, errors: { parentId: expect.any(String) } });
      expect(await saveCategory(tx, { id: f.parent, parentId: f.other, position: 0, translations: t })).toMatchObject({ ok: false });
      const created = ok(await saveCategory(tx, { id: null, parentId: f.other, position: 0, translations: t }));
      const rows = await tx.select().from(s.categoryTranslations).where(and(eq(s.categoryTranslations.categoryId, created.id)));
      expect(rows).toHaveLength(2);
      expect(created.invalidate.tags).toEqual(expect.arrayContaining(["nav", `category:${created.id}`, `category:${f.other}`]));
    }));
});

describe.skipIf(!dbUp)("featured (reading-pages R15)", () => {
  it("ticking sets featured_at once, re-saving keeps it, unticking clears it", () =>
    inRollback(async (tx) => {
      const f = await fixtures(tx);
      const created = ok(await saveArticle(tx, input(f, { vi: tr("at-feat-vi") }, { featured: true }), "admin"));
      const featuredAt = async () => (await tx.select().from(s.articles).where(eq(s.articles.id, created.id)))[0].featuredAt;
      const first = await featuredAt();
      expect(first).toBeInstanceOf(Date);

      ok(await saveArticle(tx, input(f, { vi: tr("at-feat-vi") }, { id: created.id, featured: true }), "admin"));
      expect(await featuredAt()).toEqual(first);

      const r = ok(await saveArticle(tx, input(f, { vi: tr("at-feat-vi") }, { id: created.id, featured: false }), "admin"));
      expect(await featuredAt()).toBeNull();
      expect(r.invalidate.tags).toContain("home"); // the mosaic and sidebar live under "home"
    }));
});
