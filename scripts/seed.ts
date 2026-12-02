// Sample data. Wipes all content tables first, then inserts articles in both languages.
//   pnpm db:seed                 local Docker database (refuses anything else)
//   pnpm db:seed:prod --yes      production, only while SITE_INDEXING is "off"
// Node 24 runs this TypeScript file natively.
// Design: docs/features/content-model/design.md, docs/features/deployment/design.md (D8)
import { spawnSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as s from "../src/db/schema.ts";
import { prodDatabaseUrl } from "./lib/prod-db.ts";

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

/** A tiny Tiptap document and its HTML, so both body columns are realistic. */
function body(paragraphs: string[]) {
  return {
    bodyJson: {
      type: "doc",
      content: paragraphs.map((text) => ({ type: "paragraph", content: [{ type: "text", text }] })),
    },
    bodyHtml: paragraphs.map((p) => `<p>${p}</p>`).join(""),
  };
}

await db.transaction(async (tx) => {
  await tx.execute(sql`
    TRUNCATE article_media, article_tags, article_authors, article_slug_history, article_translations,
      articles, tag_translations, tags, author_translations, authors,
      category_translations, categories, media_translations, media
    RESTART IDENTITY CASCADE`);

  // Media: placeholder SVGs, put into the media bucket below (media-library D11)
  const [hoiAn, pho, portrait] = await tx
    .insert(s.media)
    .values([
      { r2Key: "seed/hoi-an-lanterns.svg", mimeType: "image/svg+xml", width: 2400, height: 1600, sizeBytes: 812_000, credit: "Nguyễn Văn An", createdBy: SEEDER },
      { r2Key: "seed/pho-bo.svg", mimeType: "image/svg+xml", width: 2400, height: 1600, sizeBytes: 640_000, credit: "Trần Thị Bích", createdBy: SEEDER },
      { r2Key: "seed/author-portrait.svg", mimeType: "image/svg+xml", width: 800, height: 800, sizeBytes: 90_000, createdBy: SEEDER },
    ])
    .returning({ id: s.media.id });
  await tx.insert(s.mediaTranslations).values([
    { mediaId: hoiAn.id, locale: "vi", alt: "Đèn lồng phố cổ Hội An về đêm", caption: "Phố cổ Hội An lúc lên đèn" },
    { mediaId: hoiAn.id, locale: "en", alt: "Lanterns in Hội An's old town at night", caption: "Hội An's old town as the lanterns come on" },
    { mediaId: pho.id, locale: "vi", alt: "Bát phở bò nóng hổi" },
    { mediaId: pho.id, locale: "en", alt: "A steaming bowl of beef phở" },
    { mediaId: portrait.id, locale: "vi", alt: "Chân dung tác giả" },
    { mediaId: portrait.id, locale: "en", alt: "Author portrait" },
  ]);

  // Categories: Travel → Central Region, and Food
  const [travel, food] = await tx
    .insert(s.categories)
    .values([{ position: 0 }, { position: 1 }])
    .returning({ id: s.categories.id });
  const [central] = await tx
    .insert(s.categories)
    .values({ parentId: travel.id, position: 0 })
    .returning({ id: s.categories.id });
  await tx.insert(s.categoryTranslations).values([
    { categoryId: travel.id, locale: "vi", name: "Du lịch", slug: "du-lich" },
    { categoryId: travel.id, locale: "en", name: "Travel", slug: "travel" },
    { categoryId: central.id, locale: "vi", name: "Miền Trung", slug: "mien-trung" },
    { categoryId: central.id, locale: "en", name: "Central Region", slug: "central-region" },
    { categoryId: food.id, locale: "vi", name: "Ẩm thực", slug: "am-thuc" },
    { categoryId: food.id, locale: "en", name: "Food", slug: "food" },
  ]);

  // Authors
  const [an, bich] = await tx
    .insert(s.authors)
    .values([
      { name: "Nguyễn Văn An", slug: "nguyen-van-an", avatarMediaId: portrait.id },
      { name: "Trần Thị Bích", slug: "tran-thi-bich" },
    ])
    .returning({ id: s.authors.id });
  await tx.insert(s.authorTranslations).values([
    { authorId: an.id, locale: "vi", bio: "Nhà báo du lịch, sống tại Đà Nẵng." },
    { authorId: an.id, locale: "en", bio: "Travel writer based in Đà Nẵng." },
  ]);

  // Tags
  const [heritage, streetFood] = await tx
    .insert(s.tags)
    .values([{}, {}])
    .returning({ id: s.tags.id });
  await tx.insert(s.tagTranslations).values([
    { tagId: heritage.id, locale: "vi", name: "Di sản", slug: "di-san" },
    { tagId: heritage.id, locale: "en", name: "Heritage", slug: "heritage" },
    { tagId: streetFood.id, locale: "vi", name: "Ẩm thực đường phố", slug: "am-thuc-duong-pho" },
    { tagId: streetFood.id, locale: "en", name: "Street food", slug: "street-food" },
  ]);

  // Articles
  const published = new Date("2026-11-20T08:00:00Z");
  const [a1, a2, a3] = await tx
    .insert(s.articles)
    .values([
      { categoryId: central.id, heroMediaId: hoiAn.id, createdBy: SEEDER, updatedBy: SEEDER },
      { categoryId: food.id, heroMediaId: pho.id, createdBy: SEEDER, updatedBy: SEEDER },
      { categoryId: travel.id, createdBy: SEEDER, updatedBy: SEEDER },
    ])
    .returning({ id: s.articles.id });

  await tx.insert(s.articleTranslations).values([
    // a1: published in both languages
    { articleId: a1.id, locale: "vi", title: "Hội An về đêm", slug: "hoi-an-ve-dem", excerpt: "Phố cổ lung linh ánh đèn lồng.", ...body(["Khi hoàng hôn buông xuống, phố cổ Hội An bừng sáng."]), credits: "Bài: Nguyễn Văn An; Ảnh: Nguyễn Văn An", status: "published", publishedAt: published, updatedBy: SEEDER },
    { articleId: a1.id, locale: "en", title: "Hội An by night", slug: "hoi-an-by-night", excerpt: "The old town glows under its lanterns.", ...body(["As dusk falls, Hội An's old town lights up."]), credits: "Text: Nguyễn Văn An; Photo: Nguyễn Văn An", status: "published", publishedAt: published, updatedBy: SEEDER },
    // a2: published in Vietnamese, English still a draft
    { articleId: a2.id, locale: "vi", title: "Phở bò Nam Định", slug: "pho-bo-nam-dinh", ...body(["Phở Nam Định có nước dùng đậm đà."]), status: "published", publishedAt: published, updatedBy: SEEDER },
    { articleId: a2.id, locale: "en", title: "Nam Định beef phở", slug: "nam-dinh-beef-pho", ...body(["Draft translation."]), status: "draft", updatedBy: SEEDER },
    // a3: Vietnamese-only draft, no English row at all
    { articleId: a3.id, locale: "vi", title: "Đà Lạt mùa hoa dã quỳ", slug: "da-lat-mua-hoa-da-quy", ...body(["Bản nháp."]), status: "draft", updatedBy: SEEDER },
  ]);

  // a1's English slug was changed once: the old URL should redirect
  await tx.insert(s.articleSlugHistory).values({ articleId: a1.id, locale: "en", slug: "hoi-an-at-night" });

  await tx.insert(s.articleAuthors).values([
    { articleId: a1.id, authorId: an.id, position: 0 },
    { articleId: a2.id, authorId: bich.id, position: 0 },
    { articleId: a2.id, authorId: an.id, position: 1 },
    { articleId: a3.id, authorId: an.id, position: 0 },
  ]);
  // 13 short Food articles, older than the ones above, so category pages paginate (12 per page)
  const fillers = await tx
    .insert(s.articles)
    .values(Array.from({ length: 13 }, () => ({ categoryId: food.id, heroMediaId: pho.id, createdBy: SEEDER, updatedBy: SEEDER })))
    .returning({ id: s.articles.id });
  await tx.insert(s.articleTranslations).values(
    fillers.flatMap(({ id }, i) => {
      const n = i + 1;
      const publishedAt = new Date(Date.UTC(2026, 9, 30 - n, 8)); // October 2026, one per day
      return [
        { articleId: id, locale: "vi" as const, title: `Ghi chép ẩm thực số ${n}`, slug: `ghi-chep-am-thuc-so-${n}`, excerpt: "Một món ăn, một câu chuyện.", ...body([`Ghi chép số ${n}.`]), status: "published" as const, publishedAt, updatedBy: SEEDER },
        { articleId: id, locale: "en" as const, title: `Food notebook no. ${n}`, slug: `food-notebook-no-${n}`, excerpt: "One dish, one story.", ...body([`Notebook entry ${n}.`]), status: "published" as const, publishedAt, updatedBy: SEEDER },
      ];
    }),
  );
  await tx.insert(s.articleAuthors).values(fillers.map(({ id }) => ({ articleId: id, authorId: bich.id, position: 0 })));

  await tx.insert(s.articleTags).values([
    { articleId: a1.id, tagId: heritage.id },
    { articleId: a2.id, tagId: streetFood.id },
  ]);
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

// Placeholder images into the media bucket: the simulated local one (shared by pnpm dev and
// pnpm preview), or production's. Photos uploaded earlier are left in the bucket.
const SEED_MEDIA_DIR = "scripts/seed-media";
for (const file of readdirSync(SEED_MEDIA_DIR)) {
  const result = spawnSync(
    process.execPath,
    [
      "node_modules/wrangler/bin/wrangler.js",
      "r2", "object", "put", `e-magazine-media/seed/${file}`,
      "--file", `${SEED_MEDIA_DIR}/${file}`,
      "--content-type", "image/svg+xml",
      targetProd ? "--remote" : "--local",
    ],
    { encoding: "utf8", shell: false },
  );
  if (result.status !== 0) throw new Error(`Uploading seed/${file} failed: ${result.stderr || result.error?.message}`);
}
console.log(`Seed images uploaded to the ${targetProd ? "production" : "local"} media bucket.`);
