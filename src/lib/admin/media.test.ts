// Media library database logic (media-library D3, D6–D9), in rolled-back transactions.
import { and, eq } from "drizzle-orm";
import { describe, expect, it } from "vitest";
import * as s from "@/db/schema";
import { dbUp, inRollback, type Tx } from "@/db/test-utils";
import { saveArticle } from "./articles";
import { createMedia, deleteMedia, listMediaForAdmin, updateMedia, type MediaBucket } from "./media";
import { parseMediaForm, type ArticleInput, type MediaInput, type TranslationInput } from "./validate";

/** In-memory stand-in for the R2 bucket. */
function fakeBucket(objects: Record<string, { size: number; type: string; width: number; height: number }> = {}) {
  const deleted: string[] = [];
  const bucket: MediaBucket = {
    async head(key) {
      const o = objects[key];
      return o ? { size: o.size, httpMetadata: { contentType: o.type }, customMetadata: { width: String(o.width), height: String(o.height) } } : null;
    },
    async delete(keys) {
      deleted.push(...(Array.isArray(keys) ? keys : [keys]));
    },
  };
  return { bucket, deleted };
}

const KEY = "2026/12/test-photo-0a1b2c3d";
const uploaded = () =>
  fakeBucket({
    [`${KEY}/480`]: { size: 100, type: "image/webp", width: 480, height: 320 },
    [`${KEY}/960`]: { size: 300, type: "image/webp", width: 960, height: 640 },
  });
const meta = (over: Partial<MediaInput> = {}): MediaInput => ({
  credit: "An",
  translations: { vi: { alt: "Ảnh thử", caption: "Chú thích" }, en: { alt: "Test photo", caption: null } },
  ...over,
});

const ok = <T extends { ok: boolean }>(r: T) => {
  expect(r, JSON.stringify(r)).toMatchObject({ ok: true });
  return r as Extract<T, { ok: true }>;
};

async function photo(tx: Tx) {
  return ok(await createMedia(tx, uploaded().bucket, { ...meta(), key: KEY, widths: [960, 480] }, "admin")).id;
}

async function article(tx: Tx, bodyImageId: number | null, hero: number | null = null) {
  const [cat] = await tx.insert(s.categories).values({}).returning();
  const bodyJson = {
    type: "doc",
    content: [{ type: "paragraph", content: [{ type: "text", text: "x" }] }, ...(bodyImageId ? [{ type: "image", attrs: { mediaId: bodyImageId, src: "/whatever" } }] : [])],
  };
  const tr: TranslationInput = { title: "M", slug: "media-test-vi", excerpt: null, bodyJson, bodyHtml: "", credits: null, seoTitle: null, seoDescription: null, status: "draft" };
  const input: ArticleInput = { id: null, categoryId: cat.id, heroMediaId: hero, authorIds: [], tagIds: [], translations: { vi: tr, en: { ...tr, slug: "media-test-en" } } };
  return ok(await saveArticle(tx, input, "admin")).id;
}

const html = async (tx: Tx, articleId: number, locale: "vi" | "en") =>
  (await tx.select().from(s.articleTranslations).where(and(eq(s.articleTranslations.articleId, articleId), eq(s.articleTranslations.locale, locale))))[0];

describe.skipIf(!dbUp)("createMedia", () => {
  it("saves a photo whose sizes are all in the bucket", () =>
    inRollback(async (tx) => {
      const id = await photo(tx);
      const [row] = await tx.select().from(s.media).where(eq(s.media.id, id));
      expect(row).toMatchObject({ r2Key: KEY, variantWidths: [480, 960], width: 960, height: 640, sizeBytes: 400, mimeType: "image/webp", credit: "An", createdBy: "admin" });
      expect(await tx.select().from(s.mediaTranslations).where(eq(s.mediaTranslations.mediaId, id))).toHaveLength(2);
    }));

  it("refuses missing sizes, mismatched widths, mixed formats and bad keys", () =>
    inRollback(async (tx) => {
      const { bucket } = uploaded();
      const tries = [
        { key: KEY, widths: [480, 960, 1600] }, // 1600 never uploaded
        { key: KEY, widths: [] },
        { key: "seed/evil.svg", widths: [480] },
        { key: `${KEY}/../x`, widths: [480] },
      ];
      for (const t of tries) expect((await createMedia(tx, bucket, { ...meta(), ...t }, "admin")).ok, JSON.stringify(t)).toBe(false);
      const mixed = fakeBucket({
        [`${KEY}/480`]: { size: 1, type: "image/webp", width: 480, height: 320 },
        [`${KEY}/960`]: { size: 1, type: "image/jpeg", width: 960, height: 640 },
      });
      expect((await createMedia(tx, mixed.bucket, { ...meta(), key: KEY, widths: [480, 960] }, "admin")).ok).toBe(false);
      const wrongWidth = fakeBucket({ [`${KEY}/480`]: { size: 1, type: "image/webp", width: 470, height: 320 } });
      expect((await createMedia(tx, wrongWidth.bucket, { ...meta(), key: KEY, widths: [480] }, "admin")).ok).toBe(false);
      const svg = fakeBucket({ [`${KEY}/480`]: { size: 1, type: "image/svg+xml", width: 480, height: 320 } });
      expect((await createMedia(tx, svg.bucket, { ...meta(), key: KEY, widths: [480] }, "admin")).ok).toBe(false);
    }));
});

describe.skipIf(!dbUp)("body images", () => {
  it("renders body images on save and records where they are used", () =>
    inRollback(async (tx) => {
      const id = await photo(tx);
      const articleId = await article(tx, id);
      const vi = await html(tx, articleId, "vi");
      const en = await html(tx, articleId, "en");
      expect(vi.bodyHtml).toContain(`<img src="/media/${KEY}/960"`);
      expect(vi.bodyHtml).toContain('alt="Ảnh thử"');
      expect(vi.bodyHtml).toContain("<figcaption>Chú thích · An</figcaption>");
      expect(en.bodyHtml).toContain('alt="Test photo"');
      expect(en.bodyHtml).toContain("<figcaption>An</figcaption>"); // no English caption
      expect(vi.bodyHtml).not.toContain("/whatever");
      const uses = await tx.select().from(s.articleMedia).where(eq(s.articleMedia.mediaId, id));
      expect(uses.map((u) => u.locale).sort()).toEqual(["en", "vi"]);
      expect((await listMediaForAdmin(tx)).find((m) => m.id === id)?.uses).toBe(1);
    }));

  it("drops an unknown photo id instead of failing the save", () =>
    inRollback(async (tx) => {
      const articleId = await article(tx, 999_999_999);
      expect((await html(tx, articleId, "vi")).bodyHtml).toBe("<p>x</p>");
      expect(await tx.select().from(s.articleMedia).where(eq(s.articleMedia.articleId, articleId))).toHaveLength(0);
    }));

  it("re-renders articles when a caption changes, keeping their updated_at", () =>
    inRollback(async (tx) => {
      const id = await photo(tx);
      const articleId = await article(tx, id);
      const before = await html(tx, articleId, "vi");
      const r = ok(await updateMedia(tx, id, meta({ translations: { vi: { alt: "Ảnh mới", caption: "Chú thích mới" } } })));
      const after = await html(tx, articleId, "vi");
      expect(after.bodyHtml).toContain("<figcaption>Chú thích mới · An</figcaption>");
      expect(after.updatedAt).toEqual(before.updatedAt);
      // English alt removed: falls back to Vietnamese
      expect((await html(tx, articleId, "en")).bodyHtml).toContain('alt="Ảnh mới"');
      expect(r.invalidate.tags).toEqual(expect.arrayContaining([`media:${id}`, `article:${articleId}`, "home"]));
      expect(r.invalidate.paths).toEqual(expect.arrayContaining(["/vi/media-test-vi", "/en/media-test-en"]));
    }));
});

describe.skipIf(!dbUp)("deleteMedia", () => {
  it("refuses while a photo is in an article body, a hero image or a portrait", () =>
    inRollback(async (tx) => {
      const { bucket, deleted } = uploaded();
      const inBody = await photo(tx);
      await article(tx, inBody);
      const result = await deleteMedia(tx, bucket, inBody);
      expect(result.ok).toBe(false);
      expect(JSON.stringify(result)).toContain("in the text of");

      const [hero] = await tx.insert(s.media).values({ r2Key: "test/hero.svg", mimeType: "image/svg+xml", width: 1, height: 1, sizeBytes: 1 }).returning();
      await tx.insert(s.categories).values({});
      const [cat] = await tx.insert(s.categories).values({}).returning();
      await tx.insert(s.articles).values({ categoryId: cat.id, heroMediaId: hero.id });
      expect((await deleteMedia(tx, bucket, hero.id)).ok).toBe(false);

      const [portrait] = await tx.insert(s.media).values({ r2Key: "test/p.svg", mimeType: "image/svg+xml", width: 1, height: 1, sizeBytes: 1 }).returning();
      await tx.insert(s.authors).values({ name: "P", slug: "media-test-p", avatarMediaId: portrait.id });
      expect((await deleteMedia(tx, bucket, portrait.id)).ok).toBe(false);
      expect(deleted).toEqual([]);
    }));

  it("deletes an unused photo and all its stored sizes", () =>
    inRollback(async (tx) => {
      const { bucket, deleted } = uploaded();
      const id = await photo(tx);
      ok(await deleteMedia(tx, bucket, id));
      expect(await tx.select().from(s.media).where(eq(s.media.id, id))).toHaveLength(0);
      expect(deleted.sort()).toEqual([`${KEY}/480`, `${KEY}/960`]);
    }));

  it("frees a photo once the article no longer uses it", () =>
    inRollback(async (tx) => {
      const { bucket } = uploaded();
      const id = await photo(tx);
      const articleId = await article(tx, id);
      await tx.delete(s.articles).where(eq(s.articles.id, articleId)); // cascades to article_media
      ok(await deleteMedia(tx, bucket, id));
    }));
});

describe("parseMediaForm", () => {
  const form = (fields: Record<string, string>) => {
    const f = new FormData();
    for (const [k, v] of Object.entries(fields)) f.set(k, v);
    return f;
  };

  it("requires Vietnamese alt text; English is optional", () => {
    expect(parseMediaForm(form({ "en.alt": "Only English" }))).toMatchObject({ ok: false, errors: { "vi.alt": expect.any(String) } });
    expect(parseMediaForm(form({ "vi.alt": "Chỉ tiếng Việt" }))).toEqual({
      ok: true,
      value: { credit: null, translations: { vi: { alt: "Chỉ tiếng Việt", caption: null } } },
    });
  });

  it("refuses an English caption without English alt text, and over-long fields", () => {
    expect(parseMediaForm(form({ "vi.alt": "a", "en.caption": "c" }))).toMatchObject({ ok: false, errors: { "en.alt": expect.any(String) } });
    expect(parseMediaForm(form({ "vi.alt": "a".repeat(301) }))).toMatchObject({ ok: false });
  });
});
