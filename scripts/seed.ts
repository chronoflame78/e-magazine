// Sample data. Wipes all content tables first, then inserts articles in both languages.
//   pnpm db:seed                 local Docker database (refuses anything else)
//   pnpm db:seed --no-demo       same, without the demo content, as production gets it
//   pnpm db:seed:prod --yes      production, only while SITE_INDEXING is "off"
// Node 24 runs this TypeScript file natively.
// Design: docs/features/content-model/design.md, docs/features/deployment/design.md (D8)
import { spawn } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as s from "../src/db/schema.ts";
import { renderRichText } from "../src/lib/richtext/render.ts";
import { prodDatabaseUrl } from "./lib/prod-db.ts";
import * as c from "./seed-content.ts";

const args = process.argv.slice(2);
const targetProd = args.includes("--target") && args[args.indexOf("--target") + 1] === "prod";

function resolveUrl(): string {
  if (!targetProd) {
    // Local settings live in .dev.vars (not .env.local, which OpenNext would bundle into the Worker).
    if (!process.env.DATABASE_URL && existsSync(".dev.vars")) process.loadEnvFile(".dev.vars");
    const url = process.env.DATABASE_URL;
    if (!url) throw new Error("DATABASE_URL is not set (see .dev.vars.example)");
    const host = new URL(url).hostname;
    if (host !== "localhost" && host !== "127.0.0.1") throw new Error(`Refusing to seed non-local database at ${host}`);
    return url;
  }

  // Production: never once the site is live with real content.
  const wrangler = readFileSync("wrangler.jsonc", "utf8");
  if (/"SITE_INDEXING"s*:s*"on"/.test(wrangler)) {
    throw new Error("Refusing to seed production: SITE_INDEXING is \"on\" in wrangler.jsonc, so the site has real content.");
  }
  const url = prodDatabaseUrl();
  const host = new URL(url).hostname;
  if (!args.includes("--yes")) {
    throw new Error(`This would WIPE all content in the production database at ${host}. Re-run with --yes to confirm.`);
  }
  console.log(`Seeding production database at ${host}`);
  return url;
}

const url = resolveUrl();
const client = postgres(url, { max: 1, onnotice: () => {} });
const db = drizzle(client, { schema: s });
const SEEDER = "seed@localhost";

type Doc = { type: string; content: unknown[] };
const SEED_MEDIA_DIR = "scripts/seed-media";
const SEED_WIDTHS = [480, 960, 1600];
const fullManifest = JSON.parse(readFileSync(`${SEED_MEDIA_DIR}/manifest.json`, "utf8")) as Record<string, { width: number; height: number; sizeBytes: number; credit: string }>;

// Production gets no demo content (seed-content.ts DEMO_AUTHORS): not their articles, the
// draft, their author pages, nor the photos and tags only they use.
const withDemo = !targetProd && !args.includes("--no-demo");
const articles = withDemo ? c.articles : c.articles.filter((a) => !c.isDemo(a));
const drafts = withDemo ? [c.draft] : [];
const authors = withDemo ? c.authors : c.authors.filter((a) => !c.DEMO_AUTHORS.includes(a.key));
const photosOf = (a: c.SeedArticle) => [a.hero, ...(["vi", "en"] as const).flatMap((l) => a[l]?.body ?? []).map((b) => (typeof b === "object" && "image" in b ? b.image : undefined))];
const demoOnly = new Set(c.articles.filter(c.isDemo).concat(c.draft).flatMap(photosOf));
for (const a of articles) for (const k of photosOf(a)) demoOnly.delete(k);
const manifest = withDemo ? fullManifest : Object.fromEntries(Object.entries(fullManifest).filter(([k]) => !demoOnly.has(k)));
const usedTags = new Set([...articles, ...drafts].flatMap((a) => a.tags));
const tags = withDemo ? c.tags : c.tags.filter((t) => usedTags.has(t.key));

await db.transaction(async (tx) => {
  await tx.execute(sql`
    TRUNCATE article_media, article_tags, article_authors, article_slug_history, article_translations,
      articles, tag_translations, tags, author_translations, authors,
      category_translations, categories, media_translations, media
    RESTART IDENTITY CASCADE`);

  // Media: photos from Wikimedia Commons, put into the media bucket below (media-library D11)
  const mediaIds: Record<string, number> = {};
  for (const [name, m] of Object.entries(manifest)) {
    const text = c.photos[name];
    if (!text) throw new Error(`No alt text for seed photo "${name}" in seed-content.ts`);
    const [row] = await tx
      .insert(s.media)
      .values({ r2Key: `seed/${name}`, variantWidths: SEED_WIDTHS, mimeType: "image/webp", width: m.width, height: m.height, sizeBytes: m.sizeBytes, credit: m.credit, createdBy: SEEDER })
      .returning({ id: s.media.id });
    mediaIds[name] = row.id;
    await tx.insert(s.mediaTranslations).values([
      { mediaId: row.id, locale: "vi", alt: text.vi[0], caption: text.vi[1] ?? null },
      { mediaId: row.id, locale: "en", alt: text.en[0], caption: text.en[1] ?? null },
    ]);
  }
  const bodyImages = (locale: "vi" | "en") =>
    new Map(
      Object.entries(manifest).map(([name, m]) => [
        mediaIds[name],
        { r2Key: `seed/${name}`, variantWidths: SEED_WIDTHS, width: m.width, height: m.height, alt: c.photos[name][locale][0], caption: c.photos[name][locale][1] ?? null, credit: m.credit },
      ]),
    );
  const images = { vi: bodyImages("vi"), en: bodyImages("en") };

  // Categories (parents first)
  const categoryIds = {} as Record<c.CategoryKey, number>;
  for (const cat of c.categories) {
    const [row] = await tx
      .insert(s.categories)
      .values({ parentId: cat.parent ? categoryIds[cat.parent] : null, position: cat.position })
      .returning({ id: s.categories.id });
    categoryIds[cat.key] = row.id;
    await tx.insert(s.categoryTranslations).values([
      { categoryId: row.id, locale: "vi", name: cat.vi[0], slug: cat.vi[1], description: cat.description?.[0] ?? null },
      { categoryId: row.id, locale: "en", name: cat.en[0], slug: cat.en[1], description: cat.description?.[1] ?? null },
    ]);
  }

  // Authors
  const authorIds = {} as Record<c.AuthorKey, number>;
  const authorNames = {} as Record<c.AuthorKey, string>;
  for (const a of authors) {
    const [row] = await tx.insert(s.authors).values({ name: a.name, slug: a.slug }).returning({ id: s.authors.id });
    authorIds[a.key] = row.id;
    authorNames[a.key] = a.name;
    await tx.insert(s.authorTranslations).values([
      { authorId: row.id, locale: "vi", bio: a.bio[0] },
      { authorId: row.id, locale: "en", bio: a.bio[1] },
    ]);
  }

  // Tags
  const tagIds = {} as Record<c.TagKey, number>;
  for (const t of tags) {
    const [row] = await tx.insert(s.tags).values({}).returning({ id: s.tags.id });
    tagIds[t.key] = row.id;
    await tx.insert(s.tagTranslations).values([
      { tagId: row.id, locale: "vi", name: t.vi[0], slug: t.vi[1] },
      { tagId: row.id, locale: "en", name: t.en[0], slug: t.en[1] },
    ]);
  }

  // Articles: bodies go through the real renderer, as an admin save would (media-library D6)
  const toDoc = (blocks: c.Block[], locale: "vi" | "en"): Doc => ({
    type: "doc",
    content: blocks.map((b) => {
      const p = (text: string) => ({ type: "paragraph", content: [{ type: "text", text }] });
      if (typeof b === "string") return p(b);
      if ("h2" in b) return { type: "heading", attrs: { level: 2 }, content: [{ type: "text", text: b.h2 }] };
      if ("quote" in b) return { type: "blockquote", content: [p(b.quote)] };
      if ("youtube" in b) return { type: "youtube", attrs: { videoId: b.youtube, caption: b.caption ?? "" } };
      return { type: "image", attrs: { mediaId: mediaIds[b.image], src: `/media/seed/${b.image}/960`, alt: c.photos[b.image][locale][0] } };
    }),
  });

  for (const a of [...articles, ...drafts]) {
    const [row] = await tx
      .insert(s.articles)
      .values({
        categoryId: categoryIds[a.category],
        heroMediaId: a.hero ? mediaIds[a.hero] : null,
        featuredAt: a.featured ? new Date(a.publishedAt) : null,
        createdBy: SEEDER,
        updatedBy: SEEDER,
      })
      .returning({ id: s.articles.id });
    const names = a.authors.map((k) => authorNames[k]).join(", ");
    for (const locale of ["vi", "en"] as const) {
      const t = a[locale];
      if (!t) continue;
      const bodyJson = toDoc(t.body, locale);
      const status = t.status ?? "published";
      await tx.insert(s.articleTranslations).values({
        articleId: row.id,
        locale,
        title: t.title,
        slug: t.slug,
        excerpt: t.excerpt,
        bodyJson,
        bodyHtml: renderRichText(bodyJson, { images: images[locale] }),
        credits: `${locale === "vi" ? "Bài" : "Text"}: ${names}`,
        status,
        publishedAt: status === "published" ? new Date(a.publishedAt) : null,
        updatedBy: SEEDER,
      });
      const used = [...new Set(t.body.flatMap((b) => (typeof b === "object" && "image" in b ? [mediaIds[b.image]] : [])))];
      if (used.length) await tx.insert(s.articleMedia).values(used.map((mediaId) => ({ articleId: row.id, locale, mediaId })));
    }
    if (a.oldEnSlug) await tx.insert(s.articleSlugHistory).values({ articleId: row.id, locale: "en", slug: a.oldEnSlug });
    await tx.insert(s.articleAuthors).values(a.authors.map((k, position) => ({ articleId: row.id, authorId: authorIds[k], position })));
    if (a.tags.length) await tx.insert(s.articleTags).values(a.tags.map((k) => ({ articleId: row.id, tagId: tagIds[k] })));
  }
});

const counts = await db.execute<{ table: string; rows: number }>(sql`
  SELECT 'articles' AS table, count(*)::int AS rows FROM articles
  UNION ALL SELECT 'article_translations', count(*)::int FROM article_translations
  UNION ALL SELECT 'categories', count(*)::int FROM categories
  UNION ALL SELECT 'authors', count(*)::int FROM authors
  UNION ALL SELECT 'tags', count(*)::int FROM tags
  UNION ALL SELECT 'media', count(*)::int FROM media`);
console.log("Seeded:", Object.fromEntries(counts.map((r) => [r.table, r.rows])));
await client.end();

// Photos into the media bucket: the simulated local one (shared by pnpm dev and pnpm
// preview), or production's. Photos uploaded through the admin are left in the bucket.
function put(key: string, file: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const child = spawn(
      process.execPath,
      ["node_modules/wrangler/bin/wrangler.js", "r2", "object", "put", `e-magazine-media/${key}`, "--file", file, "--content-type", "image/webp", targetProd ? "--remote" : "--local"],
      { shell: false, stdio: ["ignore", "ignore", "pipe"] },
    );
    let stderr = "";
    child.stderr.on("data", (d) => (stderr += d));
    child.on("close", (code) => (code === 0 ? resolve() : reject(new Error(`Uploading ${key} failed: ${stderr}`))));
  });
}
const uploads = Object.keys(manifest).flatMap((name) => SEED_WIDTHS.map((w) => [`seed/${name}/${w}`, `${SEED_MEDIA_DIR}/${name}/${w}.webp`]));
if (targetProd) {
  const queue = [...uploads];
  await Promise.all(
    Array.from({ length: 6 }, async () => {
      for (let job = queue.shift(); job; job = queue.shift()) await put(job[0], job[1]);
    }),
  );
} else {
  // The simulated bucket is a SQLite file that locks under parallel wrangler processes:
  // write through one in-process binding instead (same .wrangler/state as pnpm dev/preview).
  const { getPlatformProxy } = await import("wrangler");
  const proxy = await getPlatformProxy<{ MEDIA_BUCKET: { put(key: string, value: Uint8Array, options: object): Promise<unknown> } }>();
  for (const [key, file] of uploads) {
    await proxy.env.MEDIA_BUCKET.put(key, new Uint8Array(readFileSync(file)), { httpMetadata: { contentType: "image/webp" } });
  }
  await proxy.dispose();
}
console.log(`${uploads.length} seed images uploaded to the ${targetProd ? "production" : "local"} media bucket.`);
