# Admin

A small admin at `/admin` for one person: log in, then write and publish articles in
Vietnamese and English, and manage categories, authors and tags. Published changes
appear on the public site immediately. Builds on the content model, reading pages
and deployment docs.

Status: **approved** 2026-12-02. Q1: your own password (D2 revised below). Q2–Q4: as recommended (English UI, username `admin`, images next).

**Replaces** the earlier plan (in `AGENTS.md` and `README.md`) of protecting `/admin`
with Cloudflare Access: you asked for a single hard-coded account instead.

Not in this feature: **image upload** (next feature: media library), search, homepage
curation, revision history, scheduled publishing, multiple users or roles.

---

## Decisions & open questions

### Decisions

| # | Decision | Reason |
|---|---|---|
| D1 | **One admin account from configuration**: `ADMIN_USERNAME` (a plain Worker variable) and `ADMIN_PASSWORD_HASH` (a Worker **secret**). No users table. | Your choice; nothing to manage. |
| D2 | **Your own password**, hashed with **PBKDF2-SHA-256** (Web Crypto, 100,000 iterations, random 16-byte salt), stored as `pbkdf2-sha256$<iterations>$<salt>$<hash>`. `pnpm admin:set-password [--local]` reads the password from the gitignored file `.admin-password` (delete it afterwards), hashes it, and sets `ADMIN_PASSWORD_HASH` (+ `SESSION_SECRET` if missing) as a Worker secret, or in `.dev.vars` with `--local`. No minimum length is enforced (your call); the login rate limit (D5) is what slows guessing. | Q1 answer. A chosen password needs a slow hash in case the hash ever leaks. Login CPU cost is measured; logins are rare. |
| D3 | **Sessions are signed cookies**, no session table: `__Host-admin_session` = payload (username, issued, expires) + HMAC-SHA-256 signature with secret `SESSION_SECRET`. HttpOnly, Secure, SameSite=Strict, 7-day expiry. Log out clears it; **rotating `SESSION_SECRET` logs out every session.** | Stateless and cheap to verify (one HMAC, well under 1 ms CPU). |
| D4 | **Every admin page *and every Server Action* calls `requireAdmin()`.** A check in the admin layout alone is not enough: Server Actions can be called directly by POST without rendering the layout. | The most common way Next.js admin areas get bypassed. Covered by tests. |
| D5 | **Login attempts are limited using Postgres**: new table `admin_login_attempts`. Refused when there are ≥ 5 failures from the same IP, or ≥ 20 failures in total, within 15 minutes. The message never says which part was wrong. | Cloudflare's rate-limiting binding doesn't state Free-plan availability and is only approximate. One small table is exact and free. |
| D6 | **CSRF**: Next.js Server Actions already reject requests whose `Origin` doesn't match the host; the session cookie is `SameSite=Strict`. Nothing extra. | Defence in depth without custom tokens. |
| D7 | **Rich text: Tiptap in the browser; HTML generated on the server by our own renderer** from the Tiptap JSON (`src/lib/richtext/render.ts`), using an allow-list: paragraph, heading (h2/h3), bold, italic, link, bullet and numbered lists, blockquote, line break, horizontal rule. Unknown nodes are dropped, all text is escaped, links must be `http(s)://`, `mailto:` or start with `/`; external links get `rel="noopener noreferrer"`. **No HTML is ever parsed.** | "Safe by construction" instead of sanitizing HTML: no HTML-parser dependency on the Worker, no parser bugs to inherit. Images in the body come with the media library. |
| D8 | **Server-side validation by hand-written functions** (`src/lib/admin/validate.ts`), not a schema library. | A handful of forms; avoids adding a library to the Worker. |
| D9 | **Saving an article** is one transaction: shared fields (category, hero image, authors in order, tags) and each language's fields (title, slug, excerpt, body, credits, SEO title and description, status). Publishing sets `published_at` the **first** time only. | Matches the content model. |
| D10 | **Slugs**: filled from the title with `slugify()`, editable; must be valid, not reserved, and unique in that language. If a slug changes **after the translation has been published**, the old slug goes into `article_slug_history` (old links keep working); history rules from the content model apply. Category and tag slug changes show a warning that old URLs will break (content-model Q4). | Keeps published links alive without history for drafts. |
| D11 | **Revalidation after a save** (in the Server Action, after the transaction commits): `updateTag` for every tag in the content-model contract, for **both old and new** values (e.g. the old and new category if it changed), plus `revalidatePath` for every old and new public URL of the article. If OpenNext turns out not to honour `updateTag`, use `revalidateTag(tag, { expire: 0 })` (checked by an end-to-end test). | `updateTag` expires immediately, so you see your edit on the next page view, which is what an editor expects. |
| D12 | **No deleting articles**: set them to *archived* (removed from the public site). Categories, authors and tags can be deleted only when nothing uses them (the database already refuses; the admin shows what still uses them). | Deleting published content is rarely what you want; archived is reversible. |
| D13 | **Draft preview**: `/admin/articles/{id}/preview/{locale}` renders any translation, draft or not, with the public article layout, uncached, behind `requireAdmin()`. The public article page's markup moves into a shared `ArticleView` component both use. | See the result before publishing. The extraction is a refactor of the reading pages (documented structure changes). |
| D14 | **Admin routes are a separate root layout** (`src/app/admin/layout.tsx`), always rendered per request (`dynamic = "force-dynamic"`), never cached, `noindex`. The folder name `admin` takes priority over the public `[locale]` segment. | Admin must never land in the page cache. |
| D15 | **Admin UI language: English** (single user; no translation files for the admin). See Q2. | Less to build. |
| D16 | **Plain server-rendered forms**; client components only for the Tiptap editor, slug auto-fill, and author ordering. | Keeps admin server work small (every admin request renders: 30–60 ms CPU measured for comparable pages; tolerated by the Free-plan decision). |

### Open questions

**Q1. Generated password (D2), or your own?** If you'd rather choose your own, it must
be at least 16 characters, and I'd store it with PBKDF2 at a moderate cost (more CPU
per login, ~tens of ms). Recommendation: generated.

**Q2. Admin interface in English (D15), or Vietnamese?** Vietnamese means admin strings
in a dictionary too. About half a day more. Recommendation: English.

**Q3. Username**: what should `ADMIN_USERNAME` be? (Not secret; default `admin`.)

**Q4. Image upload comes next, as its own feature.** Until then, an article's hero
image can only be picked from images already in the database (just the sample
placeholders), so real articles would have no images. OK to split it this way?
The alternative is one much bigger design doc covering both.

---

## Existing architecture involved

- `src/db/schema.ts`: all content tables (unchanged) + one new table.
- `src/lib/slug.ts`: `slugify`, `isValidSlug`, `isReservedSlug` (reused).
- `src/lib/queries/public.ts`: published-only queries (unchanged). The admin gets its
  own queries that ignore status.
- `src/lib/queries/index.ts`: defines the cache tags the admin must revalidate.
- `src/app/[locale]/[slug]/page.tsx`: article markup moves into `src/components/ArticleView.tsx`.
- `src/lib/env.ts`: gains `ADMIN_USERNAME`, `ADMIN_PASSWORD_HASH`, `SESSION_SECRET`.
- `src/app/robots.ts`: already disallows `/admin/`.

## Schema

New table `admin_login_attempts`:

| Column | Type | Notes |
|---|---|---|
| `id` | integer identity PK | |
| `ip` | text, not null | from `cf-connecting-ip` |
| `succeeded` | boolean, not null | |
| `attempted_at` | timestamptz, not null, default `now()` | |

Index on (`attempted_at`) and (`ip`, `attempted_at`). Rows older than one day are
deleted on each login attempt (stays tiny).

**Migration**: adds one table; no existing data affected; safe to run before deploying
the new code (`pnpm db:migrate:prod` then `pnpm deploy`).

## Routes

| URL | Purpose |
|---|---|
| `/admin/login` | login form (only page reachable without a session) |
| `/admin` | articles: list with language status (vi/en: draft, published, archived, missing), newest first |
| `/admin/articles/new`, `/admin/articles/{id}` | edit form: shared fields + a tab per language |
| `/admin/articles/{id}/preview/{vi\|en}` | draft preview |
| `/admin/categories`, `/admin/authors`, `/admin/tags` (+ `/new`, `/{id}`) | simple list and form pages |
| `POST` via Server Actions | login, logout, save, archive, delete (taxonomy) |

No public routes change.

## Files

| File | Status | Contents |
|---|---|---|
| `src/lib/auth/password.ts` | new | PBKDF2 hash format, `hashPassword`, `verifyPassword` (constant-time compare) |
| `src/lib/auth/session.ts` | new | `createSession`, `verifySession` (HMAC via Web Crypto), cookie options |
| `src/lib/auth/guard.ts` | new | `requireAdmin()` for pages (redirects to login) and actions (throws) |
| `src/lib/auth/rate-limit.ts` | new | `checkLoginAllowed(db, ip)`, `recordAttempt` |
| `src/lib/richtext/render.ts` | new | Tiptap JSON → safe HTML (D7), size and depth limits |
| `src/lib/admin/validate.ts` | new | form parsing and validation |
| `src/lib/admin/articles.ts` | new | `saveArticle(db, input, editor)` → result + the tags/paths to revalidate (pure DB logic, testable) |
| `src/lib/admin/taxonomy.ts` | new | save/delete for categories, authors, tags (+ their tags/paths) |
| `src/lib/admin/queries.ts` | new | admin lists and edit-form loaders (any status) |
| `src/app/admin/**` | new | layout, pages, Server Actions (thin: guard → validate → save → revalidate) |
| `src/components/admin/*` | new | `RichTextEditor` (client, Tiptap), `SlugField` (client), `AuthorPicker` (client), form controls |
| `src/components/ArticleView.tsx` | new | article markup shared by the public page and preview |
| `src/app/[locale]/[slug]/page.tsx` | changed | uses `ArticleView` |
| `src/db/schema.ts` + `drizzle/0001_*.sql` | changed / new | `admin_login_attempts` |
| `scripts/admin-password.ts` | new | `pnpm admin:set-password [--local]`: read `.admin-password`, hash, set `ADMIN_PASSWORD_HASH` (+ `SESSION_SECRET` if missing) via `wrangler secret put`, or into `.dev.vars` with `--local` |
| `wrangler.jsonc` | changed | `vars.ADMIN_USERNAME` |
| `.gitignore`, `.dev.vars.example` | changed | `.admin-password`; local admin variables |
| `package.json` | changed | Tiptap packages (client-only): `@tiptap/react`, `@tiptap/pm`, `@tiptap/starter-kit`; script `admin:set-password` |
| `AGENTS.md`, `README.md` | changed | admin/security rules replace the Cloudflare Access plan; how to log in, rotate the password, log everyone out |
| `docs/features/reading-pages/design.md` | amended | `ArticleView` extraction |

## Data flow

```mermaid
sequenceDiagram
  participant E as Editor (browser)
  participant A as Server Action (Worker)
  participant DB as Postgres
  participant C as Page cache (R2 + D1 tags)
  E->>A: save (form + Tiptap JSON), session cookie
  A->>A: requireAdmin, validate, render HTML from JSON
  A->>DB: transaction: article, translations, slug history, authors, tags
  A->>C: updateTag(article, categories, authors, tags, home, locale) + revalidatePath(URLs)
  A-->>E: redirect to edit page with "Saved"
  Note over C: next public visit re-renders from DB, then caches
```

## Runtime and performance

- **Worker size**: admin pages and the renderer add server code; Tiptap is browser-only.
  Measured with `pnpm check:size` before (7.1 MiB) and after.
- **CPU**: login ≈ PBKDF2 (100,000 iterations; measured after deploy) + one HMAC + two small queries. Admin pages render per
  request (expected 30–60 ms CPU, like uncached public pages); acceptable for one
  editor under the Free-plan decision. Saving renders HTML once.
- **Public site**: unaffected, except a save invalidates the affected cached pages.

## Error handling

- Validation errors come back to the form with the entered values kept, per field and
  per language.
- Duplicate slug → "This slug is already used in Vietnamese/English."
- A Server Action without a valid session → 401, nothing written.
- Login refused by the rate limit → "Too many attempts, try again in 15 minutes."
- Missing `ADMIN_PASSWORD_HASH` or `SESSION_SECRET` → login is disabled with a clear
  message (fail closed), never "no password required".
- Deleting a category/author/tag in use → message listing what still uses it.

## Verification

- **Vitest, unit**: renderer (escaping, `<script>` and `javascript:` links impossible,
  unknown nodes dropped, size/depth limits, nested lists); session (valid, tampered,
  expired, wrong secret); password (right, wrong, malformed hash, missing config fails
  closed); validators.
- **Vitest, database** (rolled-back transactions): rate limit (per IP, global, window,
  cleanup); `saveArticle` (create both languages; publish sets `published_at` once;
  reserved and duplicate slugs rejected; slug change after publish writes history;
  change before publish doesn't; taking back an old slug; authors order; returned
  tags/paths include old and new category); taxonomy delete-in-use refused.
- **Playwright** (`pnpm preview`): login wrong/right; `/admin` redirects to login when
  logged out; create a draft → not public; publish → visible on the public page
  **immediately** (proves revalidation with the real cache setup); change the slug →
  old URL 308s; archive → 404; logout → admin inaccessible.
- **Security test**: calling an admin Server Action without the cookie writes nothing.

## Manual checks

- The editor on desktop: writing a long article with headings, lists, links; switching
  languages; does it feel workable?
- The admin on a phone (quick edits).
- After deploy: log in on production, publish a real article, view it on the public site.

## Implementation notes (2026-12-02)

Implemented and verified locally: 126 Vitest tests, 15 Playwright tests (6 admin, 9
reader) against `pnpm preview` with the simulated R2/D1 cache. Worker 7.1 → 7.8 MiB
uncompressed.

**Deployed 2026-12-02** (version `1ee54722`): migration `0001` applied to Neon, password
hash and `SESSION_SECRET` set as Worker secrets, startup time 195 ms. Smoke test on
production: signed-out `/admin*` redirects to the login page; sign in, admin pages and
sign out all work. CPU from `wrangler tail` for one session:

| Request | CPU |
|---|---|
| First request after deploy (fresh instance) | 646 ms |
| Login POST (PBKDF2 + redirect) | 95 ms |
| Admin page renders / prefetches | 5–15 ms warm, 105–141 ms on a new instance |

No request was cut off.

### Changes made during implementation

- **D11 timing:** the cache-tag write finishes ~0.3 s *after* the save responds
  (measured), so "immediately" means "within a fraction of a second". Tests poll for up
  to 5 s. `updateTag` itself works with OpenNext's D1 tag cache (fallback not needed).
- **`published_at` uses the database clock** (`now()` in SQL), not the Worker's
  `new Date()`. Public queries compare against Postgres `now()`; a Worker clock running
  ahead would hide a just-published article and could cache a 404. Found by a DB test.
- **Sign-out bug fixed:** `cookies().delete()` doesn't send `Secure`/`Path`, so browsers
  ignored the deletion of the `__Host-` cookie and the session survived "Sign out".
  Logout now overwrites it with an expired cookie with the same attributes. Found by e2e.
- **"Saved" message bug fixed:** the edit form was keyed on its data, so it remounted
  after each save and lost its success state. Found by e2e.
- The password script uses Node's crypto with the same hash format as the Worker's Web
  Crypto code; a test checks a script-made hash verifies in Worker code.
- Fonts moved to `src/lib/fonts.ts` (shared by both root layouts).
- `getArticle()` in `src/lib/queries/public.ts` gained an `includeUnpublished` option
  for the preview; public callers are unchanged.

### Not yet verified
- All *Manual checks* above.

## Observed Technical Debt

1. **A 404 cached just before publishing can survive the publish.** If someone requests
   an unpublished article's URL and that 404's background cache write lands *after* the
   publish invalidated the path, the 404 looks newer than the invalidation and stays for
   up to a day. Seen once in e2e under heavy load; needs a request within about a second
   of publishing. Possible fix: re-run `revalidatePath` for the article's URLs a few
   seconds after the save (Next.js `after()`).
2. Admin pages render on every request (~30–60 ms CPU each, by comparison with public
   renders), above the Free plan's 10 ms; accepted for a single editor.
3. **Admin links prefetch every page they point to.** Next.js `<Link>` prefetches visible
   links in production, so one admin page view also renders the nav pages and listed
   articles (seen in `wrangler tail`). Each costs a request and CPU. `prefetch={false}` on
   admin links would stop it.
