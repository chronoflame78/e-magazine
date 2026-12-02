---
name: feature-spec
description: Produce or amend the design specification for a new or changed feature, then stop for human approval before writing any implementation code. Use when a change touches the database schema (src/db/schema.ts), public URLs or SEO, caching/revalidation, admin access or security, a Cloudflare binding or third-party integration, the Workers CPU budget, or adds a new reader- or editor-facing capability. Skip for typo fixes, styling tweaks, copy changes, config changes, bug fixes that make the code match what design.md already says, and refactors that leave documented behavior and structure intact.
---

# Feature specification workflow

Before writing implementation code for a change with wide blast radius, the feature's
design document must be current and approved.

```
docs/features/<feature-name>/design.md
```

Use a descriptive kebab-case folder name: `article-page`, `category-navigation`,
`search`, `editorial-workflow`, `media-library`, `newsletter`.

One document. One gate. That is the whole process.

## When this applies

**Blast radius is the test — not diff size, and not whether a document happens to
mention the thing you are changing.**

Invoke this skill when the change touches any of:

- **the database schema** — a table, column, enum, index or relationship in
  `src/db/schema.ts`, i.e. anything that needs a migration;
- **public URLs or SEO** — routes, locale prefixes (`/vi`, `/en`), slug rules,
  redirects, canonical URLs, `hreflang`, metadata, sitemap, RSS, structured data.
  Published links are a contract with readers and search engines;
- **caching and revalidation** — cache tags, `revalidateTag` calls after admin
  writes, `revalidate` settings, the OpenNext cache configuration, what is static
  versus dynamic;
- **admin access and security** — login and sessions, the Server Action guard, draft
  visibility, HTML sanitization, signed upload URLs: anything that decides who can
  read or write what;
- **the Workers CPU budget** — anything that adds server work per request, or a heavy
  new server-side dependency (Free plan: 10 ms CPU per request, 1 s startup; see `AGENTS.md`);
- **an integration** — a new Cloudflare binding, external service, analytics, ads,
  newsletter provider, payment;
- **a new user-visible capability** — for readers or for editors in `/admin`.

A wide change with a small diff needs the skill. A narrow change with a large diff
does not. Adding one optional column to `articles` that the article page renders is
wide (schema + migration + admin form + rendering + cache); restyling the article page is not.

**Genuinely exempt** — make the change, and correct any line in `design.md` it
falsifies, in the same change:

- typo and copy fixes, styling and layout adjustments, configuration changes;
- **bug fixes that make the code match what `design.md` already says** — the document
  is already right, so there is nothing to approve;
- refactors that leave documented behavior *and* documented structure intact.

That last qualifier matters: `design.md` describes structure, so a refactor with zero
behavior change can still make it wrong. Moving queries from page files into
`src/lib/queries` invalidates a sentence saying each page fetches its own data.
Correct the sentence.

If it is genuinely ambiguous, ask. Do not run a spec pass to authorize a two-line fix.

### Which path

| Situation | What to do |
|---|---|
| Changing a feature with `docs/features/<name>/design.md` | **Amend it in place.** Do not create a second folder. |
| New capability, large enough to stand alone | Create `docs/features/<name>/design.md`. |
| Changing an area with no document yet | Ask: document current behavior first, or write a fresh document covering only the new scope. Do not silently pick. |

A change spanning several features amends each affected `design.md`, and says so in
the approval summary.

## Step 1 — Understand the existing code

Before writing anything:

- Inspect the parts of the codebase the change will touch, and **read the relevant
  `design.md` files in full**. A change described against a misremembered baseline is
  worse than no change.
- Identify existing tables, queries, components, admin forms and helpers **to reuse**.
- Trace who *else* depends on the thing you are changing. Most of the value of this
  step is finding what a change silently breaks:
  - queries, pages and admin forms that read a column you rename or remove (`grep`
    the Drizzle field name across `src/`);
  - foreign keys pointing at a table you change;
  - cache tags that must now be revalidated, and the admin writes that revalidate them;
  - published URLs that a slug or route change would break;
  - both locales: a change to translatable content touches `vi` and `en` rows,
    the language switcher, and `hreflang`;
  - existing rows in production that a new required field or changed enum won't fit.

Prefer existing project conventions (see `AGENTS.md`). Avoid new dependencies and
architectural changes the work does not require. Any dependency must run on
Cloudflare Workers (no native Node modules) and stay light on CPU and startup time.

## Step 2 — Write or amend `design.md`

Open the document with the section that does the most work.

### `Decisions & open questions`

Every product, editorial or data decision the change forces, stated plainly, at the top.

- Decisions you made yourself, each with a one-line reason.
- **Open questions** you could not answer from the code — asked as questions, not
  buried as assumptions. Typical ones here: Is this translatable (per-locale row) or
  shared across languages? Who may edit it? Does it show on listings or only the article page?
  What happens to existing articles that have no value?

An invented decision that reaches implementation is far more expensive than a flagged
gap. When two readings of an answer lead to materially different work, say so and give
the cost of each before proceeding.

### The rest of the document

Cover what applies; omit headings that don't.

- **Existing architecture involved**, with file paths (line numbers where they help).
- **Approach**, and files reused versus created.
- **Schema** — tables/columns/enums/indexes added or changed, with types,
  constraints, defaults, whether they are per-locale, and foreign keys.
- **Migration** — the migration needed, and what happens to existing rows
  (backfill, default, nullable). State whether it is safe to run before the new code
  deploys (it usually must be, since migrations run ahead of deploy).
- **Routes and SEO** — new or changed URLs, `generateMetadata`, JSON-LD, sitemap/RSS
  impact, redirects for anything that moves.
- **Data flow and caching** — which queries in `src/lib/queries` feed which pages,
  their cache tags, and which admin writes revalidate them. Static vs dynamic.
- **Editor experience** — how it looks and behaves in `/admin`: forms, both languages, drafts.
- **Runtime and performance** — Workers constraints, CPU per request (the Free plan's
  10 ms), Worker size change (`pnpm check:size`), image sizes, Core Web Vitals.
- **Error handling** — missing content, 404s, unpublished references, empty states.
- **Technical decisions and trade-offs.**

Mermaid diagrams only where they beat prose. Prefer the **simplest design** that
works and matches the current codebase. Record what a change *breaks*, not only what
it adds.

### `Manual checks`

A short bullet list, at the end, of what a human has to look at to know the change
worked — things that genuinely need eyes: layout on mobile and desktop, how a field
feels to an editor in `/admin`, how a shared link previews on social media.

Anything checkable **without** a human goes in an automated test instead (see
*Verification*). Don't list it here.

### `Observed Technical Debt`

A record of the current implementation, at the end of the document. Leave it alone
unless the change resolves an item — then mark that item resolved and note what fixed
it. Do not add aspirational entries.

## 🛑 The gate — stop here

Write **only** `design.md`. Do not write implementation code.

Report:

- the file(s) created or amended, **as a diff, not a description**:

```
docs/features/article-page/
  design.md  + `reading_time` column on `article_translations` (computed on save)
             ~ article header layout (reading time beside date)
             − tech-debt item 3 — resolved by this change
```

- the approach in a few lines, and the main alternative rejected;
- what is reused versus what is new;
- content-model, migration and existing-data impact;
- URL / SEO impact, and cache tags added or changed;
- every **open question**, asked plainly;
- anything this will collide with in the existing system.

Then wait. Approval must be explicit — "looks good", "approved", "continue". Silence
is not approval, and neither is a question about the document.

Until approved, do not: modify application code · change the schema or generate
migrations · add routes or components · install dependencies · refactor unrelated code.

## Step 3 — Implement, after approval

1. Re-read `design.md`. It is the source of truth.
2. Implement it. Reuse existing patterns.
3. If the schema changed: `pnpm db:generate`, review the generated SQL in
   `drizzle/`, apply it locally with `pnpm db:migrate`.
4. Add or extend tests where a harness exists (see *Verification*).
5. Run `pnpm typecheck`, `pnpm lint`, `pnpm build`; if a server-side dependency
   was added, `pnpm check:size` and report the size before and after.
6. **Run the site and exercise the change** — `pnpm dev` for the feature, and
   `pnpm preview` (Workers runtime) when the change touches dependencies, images,
   caching or anything server-side. This is the step that finds bugs. Documents do not.
7. Report results honestly, with the output of anything that failed, and say
   explicitly which `Manual checks` were not verified.
8. **Don't commit.** Ask the user for permission first and wait for an explicit yes
   (`AGENTS.md`, *Git*). Approval of the design is not permission to commit.

If implementation reveals the design is wrong: stop, say so, amend `design.md`, and
get approval for the deviation. Do not quietly diverge.

## Verification

**Do not write prose test cases.** They do not get run, and writing them crowds out
the checks that would.

Vitest is installed (`pnpm test`); database tests run against the local Docker
Postgres inside rolled-back transactions (see `src/db/schema.test.ts`). Playwright
(end-to-end) is planned; the first feature that needs it proposes adding it in its
design doc.

- **Logic, queries, HTML rendering, session checks** → Vitest. Security gets a test:
  a request without a valid session must not reach an admin action, and public
  routes must not return drafts.
- **Reader and editor flows across pages** → Playwright: the article renders in both
  languages, the switcher lands on the same article, a published edit appears after
  revalidation, an old slug redirects.
- **Needs a human looking at the screen** → a `Manual checks` bullet in `design.md`.

If a test harness the change needs doesn't exist yet, say so in the design and ask
whether to add it; don't silently skip the test.

## Retroactively documenting undocumented code

Distinct from the workflow above: capturing a feature that already exists, with **no
change being made to it**. Do not do this unprompted — it is a large amount of work and
only useful when asked for.

- Describe what the code **currently does**, not what it should do. Prefer
  implementation evidence over assumption; do not infer behavior from a filename.
- Mark anything you cannot confirm from the code as **Unknown / needs confirmation**.
- Keep known problems out of the main description, in `Observed Technical Debt` at the
  end, so the current design reads straight.
- Change no application code.
