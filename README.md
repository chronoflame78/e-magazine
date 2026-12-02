# e-magazine

A bilingual (Vietnamese / English) online magazine for long-form features on culture,
travel, food, history and the arts. Editors write and publish in a small admin panel;
readers get fast, image-rich article pages, category browsing, search, sharing and a
language switcher.

Built to run on the **Cloudflare Workers Free plan**.

> **Status:** live on Cloudflare Workers with sample data (hidden from search engines):
> reading pages in both languages and the admin at `/admin`. The media library (photo
> upload) works locally and is about to be deployed.

## Features (planned)

**Readers**
- Vietnamese and English, with a language switcher (`/vi/...`, `/en/...`)
- Home page with a lead story, per-category sections, trending and latest articles
- Category and subcategory pages, paginated
- Long-form articles: hero image, captions, photo credits, pull quotes, photos and YouTube videos in the text
- Layout and sections modelled on vietnamheritage.com.vn: Travel, History & Books, Food,
  Photography, Videos, Arts & Culture, What's on; menu panels with each section's newest stories
- Author pages and tags
- Full-text search that handles Vietnamese diacritics
- Related articles, social sharing, RSS feed, sitemap
- "Photo of the day" and events ("What's on")

**Editors** (custom admin at `/admin`)
- Write and edit articles in both languages, with a rich-text editor (Tiptap)
- Drafts and publishing; a "Featured" checkbox picks the home page's lead stories
- Draft preview; archive instead of delete
- Categories, authors, tags
- Media library: photos resized in the browser, stored in Cloudflare R2, used as hero
  images, author portraits and images inside articles

**Not planned for now:** print-issue archive, comments, newsletter, paywall, ads.

## Tech stack

| Layer | Choice | Why |
|---|---|---|
| Framework | **Next.js 16** (App Router, TypeScript) | Server rendering + caching suits a content site; strong SEO |
| Hosting | **Cloudflare Workers** via **OpenNext** | Free plan, global edge |
| Database | **PostgreSQL** (Neon in production, Docker locally) | Relational fit for articles, categories, authors, translations |
| DB access | **Drizzle ORM** + postgres.js, through **Cloudflare Hyperdrive** | Light on CPU and startup time; Hyperdrive pools connections |
| Admin login | One account (username + password hash as Worker secrets), signed cookie | Single editor; nothing to manage |
| Editor | **Tiptap** (in the browser) | Browser code doesn't count toward the Worker size limit |
| Media | **Cloudflare R2**, resized in the editor's browser | No egress fees, no server CPU, no image service |
| i18n | Plain dictionaries + per-locale content rows | A few dozen UI strings don't need a library |
| Styling | Tailwind CSS 4 | |
| Search | Postgres full-text + `unaccent` | No extra service |

### Why not a full CMS (Payload, etc.)?
The Workers Free plan allows **10 ms of CPU per request**. A full CMS like Payload
renders its admin panel on the server, which would very likely exceed that. A small
custom admin keeps server work minimal (the rich-text editor runs in the browser).
The cost: drafts, revisions, previews and roles are built by hand, as needed.
(This decision was first made on a 3 MiB size limit that turned out not to exist; the
CPU limit still supports it.)

## Getting started

Prerequisites: Node.js 24, pnpm (`corepack enable pnpm`), Docker Desktop.

```bash
pnpm install
cp .dev.vars.example .dev.vars     # all local settings (don't create .env files; see AGENTS.md)
pnpm db:up                         # Postgres on localhost:54329
pnpm db:migrate                    # create the tables
pnpm db:seed                       # optional: sample articles in both languages
pnpm exec playwright install chromium   # once, for pnpm test:e2e
pnpm dev                           # http://localhost:3000 → /vi or /en
```

Run in the real Workers runtime (catches edge-only problems):

```bash
pnpm preview                       # http://localhost:8787
```

On **Windows**, OpenNext warns that it is not fully supported. It works with the
`nodeLinker: hoisted` setting in `pnpm-workspace.yaml`; if a build fails strangely,
try WSL.

## Scripts

| Command | Purpose |
|---|---|
| `pnpm dev` | Dev server |
| `pnpm preview` | Local Workers-runtime preview |
| `pnpm build` | Next.js production build |
| `pnpm check:size` | Print the Worker's size (limit: 64 MiB uncompressed) |
| `pnpm test` | Unit and database tests (Vitest) |
| `pnpm test:e2e` | End-to-end tests in Chromium (Playwright; run `pnpm db:seed` first) |
| `pnpm typecheck` / `pnpm lint` | Static checks |
| `pnpm db:up` | Start local Postgres |
| `pnpm db:generate` / `pnpm db:migrate` / `pnpm db:studio` | Migrations and DB browser |
| `pnpm db:seed` | Load local sample data |
| `pnpm deploy` | Deploy to Cloudflare |

## Admin

`/admin`, one account. Username: `ADMIN_USERNAME` in `wrangler.jsonc` (default `admin`).

Set or change the password:

```bash
# put the password in .admin-password (gitignored, one line), then:
pnpm admin:set-password --local    # local login (.dev.vars)
pnpm admin:set-password            # production (Worker secret, applies immediately)
rm .admin-password
```

Add `--rotate-session` to sign out every browser. Five wrong passwords from one IP
(or 20 in total) lock logins for 15 minutes.

## Deployment

One environment: production, on the Workers Free plan. First-time setup is in
`docs/features/deployment/design.md`. Routine deploy:

```bash
pnpm db:migrate:prod   # if there are new migrations (reads .prod.vars)
pnpm deploy
```

The site starts with `SITE_INDEXING=off` (hidden from search engines) while it holds
sample data.

### Resources

Cloudflare resources to create when we first deploy:

- **Neon** Postgres (Singapore) behind **Hyperdrive** `e-magazine-db` (query caching off)
- **R2** bucket `e-magazine-cache` (page cache), **D1** `e-magazine-tags` (cache tags),
  Durable Object `DOQueueHandler` (time-based refresh)
- **R2** bucket `e-magazine-media` (uploaded photos)

## Project docs

- `AGENTS.md`: rules for AI coding agents (also loaded via `CLAUDE.md`)
- `docs/features/<name>/design.md`: feature design documents
- `.claude/skills/feature-spec/`: the design-first workflow for significant changes
