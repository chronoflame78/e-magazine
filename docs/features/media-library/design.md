# Media library

Upload photos in the admin, store them in R2, show them on the public site at sizes
that fit the screen, and use them as hero images, author portraits and images inside
article bodies. Builds on the content model (D10, D12, tech debt 2), reading pages (D14)
and admin docs.

Status: **approved** 2026-12-02, Q1–Q3 as recommended (body images included; Vietnamese alt
required, English optional; originals not kept). Implemented locally; not deployed yet.

Not in this feature: galleries (several photos in one block), video embeds, cropping
or editing photos, a custom domain for images, bulk upload, AI alt text.

---

## Decisions & open questions

### Decisions

| # | Decision | Reason |
|---|---|---|
| D1 | **Photos are resized in the editor's browser, not on the server.** On upload the browser decodes the photo, applies its EXIF rotation, and makes up to four sizes: **480, 960, 1600 and 2400 px wide** (never wider than the original), encoded as WebP at quality 0.82 (JPEG at 0.85 if the browser can't make WebP). Only these sizes are stored; **the original file is not kept**. | Zero server CPU (the Free plan's 10 ms), no image service and no quota. Re-encoding also strips EXIF metadata, including GPS position. 10 GB of free R2 holds about 10,000 photos at ~0.9 MB per photo. |
| D2 | **Uploads go through the Worker into a new R2 bucket, `e-magazine-media`** (binding `MEDIA_BUCKET`), one size per request: `PUT /admin/media/upload/<key>/<width>`, raw bytes, no multipart. The route checks the session, the key format, a size cap of 10 MB, and that the bytes really are WebP/JPEG/PNG with the claimed width (header parsed, ~0.1 ms). It refuses to overwrite an existing object. | **Replaces "browser uploads straight to R2 via signed URL"** in `AGENTS.md`: signed URLs need S3 API keys as extra secrets, request signing code, and CORS on the bucket. Going through the Worker uses the binding we already know, costs about 1 ms CPU per request (the body isn't parsed), and the Free plan accepts request bodies up to 100 MB. |
| D3 | **Then one Server Action, `createMediaAction`, saves the metadata** (key, sizes, width/height, alt text, captions, credit). It checks that every listed size exists in R2 before inserting the row. | Keeps the admin's rule that every write goes through `requireAdminAction()`. |
| D4 | **Images are served by the Worker from R2 at `/media/<key>/<width>`** with `Cache-Control: public, max-age=31536000, immutable`, `X-Content-Type-Options: nosniff` and a `Content-Security-Policy` that blocks scripts. `MEDIA_BASE_URL` becomes `/media`. Keys contain a random part, so a URL's content never changes. | Without a custom domain there's no safe public URL for R2: the `r2.dev` address is rate-limited and Cloudflare says not to use it in production. **Cost:** each image the browser doesn't already have is one Worker request (~1 ms CPU). The Cache API does nothing on `workers.dev`, so there's no edge cache. A page with 8 images is up to 9 requests on a first visit, which still allows several thousand first-time page views a day within the 100k-request quota. **When you add a custom domain,** connect it to the bucket and change `MEDIA_BASE_URL`: a configuration change, no code. |
| D5 | **Pages pick the size with `srcset`/`sizes`** on a plain `<img>` (`MediaImage`). `next/image` stays unoptimized as now (its optimizer would need the paid Images service). | The browser downloads 480 px on a phone and 1600–2400 px on a wide screen. |
| D6 | **Images inside article bodies**: a new Tiptap node `image` with only one attribute, `mediaId`. On save, the server renders it from the database as `<figure><img srcset …><figcaption>caption · credit</figcaption></figure>`, with alt text and caption in the article's language. HTML still comes only from our renderer; the browser can't set the image URL, alt text or anything else. | Same "safe by construction" rule as admin D7. |
| D7 | **Body usage is recorded in a new table `article_media`** (article, locale, media), rewritten on every save. A photo used as a hero image, an avatar or in any article body **can't be deleted**; the library shows where it's used. | Resolves content-model tech debt 2 (deleting a photo used inside a body would break published pages). |
| D8 | **Editing a photo's alt text, caption or credit updates the pages that show it**: articles whose body contains it are re-rendered (the stored HTML includes the caption) and their pages invalidated, plus the existing `media:<id>` tag for hero images and avatars. | Otherwise a corrected caption wouldn't appear in articles until each one is saved again. |
| D9 | **Deleting a photo removes its row and all its R2 objects.** Uploads abandoned between the size uploads and the metadata save leave unreferenced R2 objects; they're listed as tech debt, not cleaned automatically. | A single editor; rare and cheap (a few MB). |
| D10 | **Accepted input:** JPEG, PNG, WebP up to 40 MB and 60 megapixels, at least 480 px wide. HEIC (iPhone) only if the browser can open it (Safari can, Chrome can't); otherwise the editor sees "Export as JPEG first." No SVG uploads. | SVG can carry scripts; HEIC decoding isn't available in most browsers. |
| D11 | **Seed data**: the three placeholder SVGs move from `public/dev-media/` into R2. `pnpm db:seed` puts them in the local (simulated) bucket and `pnpm db:seed:prod` in the production bucket, with the same `/media/...` URLs. SVGs are allowed only for seed keys (`seed/...`), never through upload. | One way to serve images everywhere, so local matches production. |
| D12 | **Layout**: hero images and author portraits keep their current look. Body images are as wide as the text column, with a caption underneath. No "full-bleed" option for now. | Simplest first version; styling is exempt from the design gate. |

### Open questions

**Q1. Images inside article bodies (D6–D8): in this feature, or later?** Including
them adds the Tiptap image node, the `article_media` table, re-rendering on caption
edits, and the delete check: roughly half of this feature's work. Without them, the
library only feeds hero images and author portraits. *Recommendation: include them;
long-form articles need photos in the text.*

**Q2. Alt text: required in both languages?** Each photo needs alt text for screen
readers and search engines. Options: (a) **Vietnamese required, English optional**,
with English pages falling back to the Vietnamese text (as hero images already do);
(b) both required. *Recommendation: (a), since some articles will be Vietnamese-only.*

**Q3. Not keeping originals (D1) OK?** The largest stored size is 2400 px wide, plenty
for screens but not for print or for a future larger size. Keeping originals would
use 3–10× more storage (about 1,000–3,000 photos within the free 10 GB). *Recommendation:
don't keep them; you have the originals on your own computer.*

---

## Existing architecture involved

- `src/db/schema.ts:49-71`: `media` (`r2_key` unique, `mime_type`, `width`, `height`,
  `size_bytes`, `credit`, `created_by`) and `media_translations` (`alt` not null,
  `caption`). `articles.hero_media_id` and `authors.avatar_media_id` reference media
  with `ON DELETE RESTRICT`.
- `src/lib/media.ts`: `mediaUrl(r2Key)` joins `MEDIA_BASE_URL` and the key.
- `src/components/MediaImage.tsx`: `next/image` with `unoptimized`.
- `src/lib/queries/public.ts:35`: the `Image` type used by pages; hero alt text falls
  back to the other language (line 290).
- `src/lib/queries/index.ts:48`: article pages are tagged `media:<heroMediaId>`.
- `src/lib/richtext/render.ts`: the allow-list renderer (admin D7).
- `src/components/admin/RichTextEditor.tsx`, `ArticleForm.tsx` (hero image is a
  `<select>` of existing media), `forms.tsx` (`AuthorForm`, avatar).
- `src/lib/admin/queries.ts:99-117,164`: media options for the forms.
- `scripts/seed.ts`, `public/dev-media/seed/*.svg`.
- `wrangler.jsonc`: `MEDIA_BASE_URL=/dev-media`; an `images` binding exists but is unused
  (left as is).

## Approach

```mermaid
sequenceDiagram
  participant B as Browser (admin)
  participant W as Worker
  participant R as R2 e-magazine-media
  participant P as Postgres
  B->>B: decode, rotate, resize to 480/960/1600/2400, encode WebP
  loop each size
    B->>W: PUT /admin/media/upload/<key>/<width> (raw bytes)
    W->>W: session? key format? ≤10 MB? header = WebP/JPEG/PNG, width matches?
    W->>R: put (refuse if exists)
  end
  B->>W: createMediaAction(key, sizes, alt, caption, credit)
  W->>R: head each size
  W->>P: insert media + media_translations
  Note over B,W: Readers: GET /media/<key>/<width> → Worker → R2 (immutable cache headers)
```

The key is made by the browser: `YYYY/MM/<slugified-file-name>-<8 random hex>`, for
example `2026/12/hoi-an-lanterns-3f9a01c2`. The server accepts only that pattern.

### Files

| File | Status | Contents |
|---|---|---|
| `src/db/schema.ts` | changed | `media.variant_widths`; new `article_media` table |
| `drizzle/0002_*.sql` | new | generated migration |
| `wrangler.jsonc` | changed | R2 binding `MEDIA_BUCKET` → `e-magazine-media`; `MEDIA_BASE_URL=/media` |
| `src/lib/env.ts`, `cloudflare-env.d.ts` | changed | `MEDIA_BUCKET` |
| `src/lib/media.ts` | changed | `mediaUrl(image, width)`, `mediaSrcSet(image)`, key pattern, `isSeedKey` |
| `src/lib/media/sniff.ts` | new | reads the format and width/height from WebP/JPEG/PNG headers (pure, tested) |
| `src/app/media/[...path]/route.ts` | new | public image route (D4) |
| `src/app/admin/media/upload/[...path]/route.ts` | new | upload route (D2); checks the session itself, like `requireAdminAction()` |
| `src/lib/auth/guard.ts` | changed | a variant of the guard for route handlers (returns 401 instead of redirecting) |
| `src/app/admin/actions.ts` | changed | `createMediaAction`, `saveMediaAction` (alt/caption/credit), `deleteMediaAction` |
| `src/lib/admin/media.ts` | new | create, update (re-renders affected articles, D8), delete (usage check, R2 delete) |
| `src/lib/admin/validate.ts` | changed | `parseMediaForm` |
| `src/lib/admin/articles.ts` | changed | collect body image ids, rewrite `article_media`, pass media to the renderer |
| `src/lib/richtext/render.ts` | changed | `image` node: needs a media lookup map; an unknown id is dropped |
| `src/app/admin/(panel)/media/page.tsx`, `media/[id]/page.tsx` | new | library grid; edit page (alt, caption, credit, where used, delete) |
| `src/components/admin/MediaUpload.tsx` | new | client: file input, resizing, upload progress, metadata form |
| `src/components/admin/MediaPicker.tsx` | new | client: grid dialog to choose a photo, with "Upload new" inside it |
| `src/components/admin/ArticleForm.tsx`, `forms.tsx` | changed | picker replaces the hero `<select>` and the avatar field |
| `src/components/admin/RichTextEditor.tsx` | changed | "Image" toolbar button → picker → inserts the node (shows a thumbnail in the editor) |
| `src/app/admin/(panel)/layout.tsx` | changed | "Media" nav link |
| `src/components/MediaImage.tsx` | changed | plain `<img>` with `srcset`/`sizes` |
| `src/lib/queries/public.ts` | changed | `Image` gains `variantWidths` |
| `scripts/seed.ts` | changed | puts the seed photos into R2 (local or production). Since 2026-12-02 these are 24 real photos from Wikimedia Commons (480/960/1600 px WebP, `scripts/seed-media/`), replacing the SVG placeholders |
| `public/dev-media/` | removed | moved into R2 |

## Schema

`media` (changed):

| Column | Type | Notes |
|---|---|---|
| `variant_widths` | `integer[]`, not null, default `'{}'` | Sizes stored, e.g. `{480,960,1600,2400}`. Objects live at `<r2_key>/<width>`. Empty = a single object at `r2_key` (the seed SVGs). |
| `width`, `height` | unchanged | Dimensions of the largest stored size |
| `mime_type` | unchanged | `image/webp` or `image/jpeg` for uploads (all sizes share it) |
| `size_bytes` | unchanged | Total of all sizes |

`article_media` (new): `article_id` FK → articles (cascade), `locale` (locale enum),
`media_id` FK → media (**restrict**). PK (`article_id`, `locale`, `media_id`); index on
`media_id`. Rewritten for one (article, locale) on every save of that translation.

## Migration

`0002`: add `variant_widths` with a default (existing rows get `{}`, which means
"single file", correct for the seed SVGs); create `article_media` (empty; no existing
article bodies contain images). **Safe to run before the deploy**: the current code
ignores the new column and table.

## Routes and SEO

- New public route `/media/<key>/<width>` (and `/media/seed/<file>.svg`). Not in the
  sitemap; `robots.txt` unchanged (images may be indexed once `SITE_INDEXING` is on).
- Open Graph and JSON-LD use the **1600 px** size (absolute URL); `og:image:width/height`
  are scaled to match.
- `/dev-media/...` URLs disappear. They were only on the sample data, which is hidden from
  search engines, so no redirect is needed.

## Data flow and caching

- Image responses: immutable, one year. They don't go through the page cache (R2/D1).
- Media edits (D8) invalidate `media:<id>` and, for each article whose body uses the
  photo, the same tags and paths an article save does (`invalidate()` in `actions.ts`).
- Article saves: unchanged, plus `article_media` written in the same transaction.
- Re-rendering in D8 runs in the Server Action. It takes ~5 ms CPU per affected article
  translation; fine for a handful of articles.

## Editor experience

- **Media** in the admin nav: a grid of thumbnails (480 px), newest first, with alt
  text and "used in N places" under each.
- **Upload**: choose a file → preview → alt text (vi required, en optional, per Q2),
  caption vi/en, credit → **Upload**. A progress bar covers resizing and the four
  uploads (~2–5 s for a 12-megapixel photo on a good connection).
- **Article form**: "Hero image" shows the chosen photo with **Choose…** and **Remove**.
  **Choose…** opens the picker: a grid of existing photos and an **Upload new** tab
  (the same upload form; the new photo is selected when done).
- **Editor toolbar**: an **Image** button opens the same picker and inserts the photo
  at the cursor. In the editor it shows as a thumbnail with its caption; delete it like
  any block. Captions and alt text are edited on the photo's library page, so they stay
  the same in every article.
- **Author form**: the portrait uses the same picker.
- **Photo page**: edit alt text, caption, credit; "Used in" lists articles and authors
  with links; **Delete** is disabled while it's in use.

## Runtime and performance

- Upload route: ~1 ms CPU (no multipart parsing; the header check reads ≤ 64 KB).
- Image route: ~1 ms CPU, streams the R2 object.
- Server bundle: no new server dependency. The resizing code runs in the browser
  (Canvas / `createImageBitmap`, no library). The Tiptap image extension is
  browser-only. Expected Worker size change: negligible; will be reported.
- Core Web Vitals: `srcset` makes phone downloads ~10× smaller than serving one large
  file; `width`/`height` attributes keep layout stable. The hero image keeps
  `fetchpriority="high"`; body images get `loading="lazy"`.
- Free-plan quotas: R2 10 GB storage, 1M writes and 10M reads a month (an upload is 4
  writes; each image view not in the browser's cache is 1 read). Worker requests: see D4.

## Error handling

- Upload: wrong format, too big, too small, or a browser that can't decode it → message
  on the form before anything is sent. Server refusal → message, nothing saved.
  An interrupted upload leaves unreferenced objects (D9) and no row.
- `/media/...` for a missing object → 404, cached by the browser for 5 minutes only.
- A body image whose media row is gone can't happen (D7). An unknown `mediaId` in posted
  JSON is dropped by the renderer.
- Deleting a photo in use → "Used in: …" error, nothing deleted.

## Tests

- **Vitest**: header check (real small WebP/JPEG/PNG fixtures; truncated, mismatched
  and SVG/HTML bytes refused); key pattern; renderer `image` node (escaping of alt and
  caption, unknown id dropped, `srcset` output); `article_media` rewritten on save;
  delete refused when used in a body, hero or avatar; caption edit re-renders the
  article HTML; `parseMediaForm`.
- **Security**: upload route without a session → 401 and nothing in R2; with a session
  but a non-image body → 400; overwriting an existing key → 409.
- **Playwright**: upload a photo (fixture JPEG) → appears in the library; choose it as
  hero and insert it in the body → publish → the public page shows both with `srcset`
  and the right alt text in each language; edit its caption → the article shows the new
  caption; deleting it is refused; the `/media` URL returns `immutable` caching.

## Deployment steps (each needs your approval at the time)

1. `wrangler r2 bucket create e-magazine-media`.
2. `pnpm db:migrate:prod`.
3. `pnpm deploy`.
4. `pnpm db:seed:prod --yes` (re-seeds the sample data and puts the placeholder SVGs in
   the media bucket; without it, the sample articles show broken images).

## Manual checks

- Upload a real phone photo (portrait orientation): it isn't sideways, and looks sharp
  on desktop and phone.
- The picker and upload form are pleasant to use, on desktop and on a phone.
- A body image with a caption reads well in the article layout.
- A shared article link previews with its hero image (Facebook / Zalo).

## Implementation notes (2026-12-02)

Verified locally: 150 Vitest tests (header check with real browser-made WebP/JPEG/PNG
files, renderer, create/edit/delete with a fake bucket) and 20 Playwright tests (5 media)
against `pnpm preview` with the simulated R2 bucket; images also checked under `pnpm dev`.
Worker 8,022 → 8,280 KiB uncompressed (no new dependency).

### Changes made during implementation
- **File names:** `src/lib/media-shared.ts` (sizes, key pattern, paths; also used in the
  browser), `src/lib/image-sniff.ts` (header check), `src/lib/image-resize.ts`
  (browser resizing), `src/lib/admin/picker.ts` (picker list). Seed SVGs live in
  `scripts/seed-media/`. Not `src/lib/media/sniff.ts`: a `media/` folder beside
  `media.ts` would be confusing.
- **The upload route accepts WebP and JPEG only** (not PNG): the browser always produces
  one of those, so PNG would only ever come from something other than the upload form.
- **Open Graph / JSON-LD** use the smallest stored size ≥ 1600 px, or the largest if the
  photo is narrower; `og:image:width/height` match that size.
- **Body HTML always uses `/media/...`**, not `MEDIA_BASE_URL`: it is stored, so a later
  base change must not break it (the route keeps working).
- **Picker dialog** is rendered into `<body>` and the upload panel is not a `<form>`, so
  nothing in it can submit the article form.
- **Re-rendering on a caption edit keeps the article's `updated_at`** (the text didn't change).
- **Local `.dev.vars`** must change `MEDIA_BASE_URL` to `/media` (`.dev.vars.example` updated).

### Not yet verified
- All *Manual checks* above (real phone photo orientation, picker feel, layout, link previews).
- Production: bucket creation, migration, deploy, re-seed.

## Observed Technical Debt

1. **Abandoned uploads leave objects in R2** (D9): if the browser stops between the size
   uploads and the metadata save, nothing references them. No cleanup job.
2. **`pnpm db:seed:prod` wipes media rows but not their R2 objects**: photos uploaded to
   production before a re-seed stay in the bucket unreferenced.
3. **Body images always point at the Worker's `/media` route**; after a custom domain is
   added, existing bodies keep using the Worker until each article is saved again.
4. **Caption edits re-render affected articles one by one** in the Server Action (~5 ms
   CPU each); fine for a few articles, slow for a photo used in hundreds.
