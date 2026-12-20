# Reading pages

The public, reader-facing site: language routing and switcher, home, article,
category, author and tag pages, SEO metadata, sitemap and robots. Built on the
content model (`docs/features/content-model/design.md`) and its seed data.

Status: **implemented** (approved 2026-12-02; Q1–Q4 answered with the recommendations).

### Changes made during implementation

- **Configuration comes from `.dev.vars` only; `.env.local` is gone.** OpenNext copies
  `.env` / `.env.local` into the Worker bundle, where they override real Worker
  variables (found when canonical URLs showed `.env.local`'s value). App code reads
  variables through `src/lib/env.ts` (`getCloudflareContext().env`); Node scripts
  (migrations, seed, tests) load `.dev.vars` directly.
- **Mobile menu is a native `<details>` element**, so the language switcher is the
  only client component (D16).
- **Publishing must also call `revalidatePath`** for the article's URLs: a URL visited
  while the article was still unpublished is cached as a 404, and that 404 carries no
  tags. Recorded here for the admin feature.
- **`pnpm typecheck` runs `next typegen` first**, so generated route types are never stale.
- **Article markup lives in `src/components/ArticleView.tsx`** (moved there by the admin
  feature), shared by the public article page and the admin draft preview.

Not in this feature: the admin, media upload / image resizing, search, homepage
curation (featured stories), RSS, the writable page cache and deployment.

---

## Revision 2026-12-15: brocade logo and valley background (R16)

Styling only: no schema, URL, caching or data changes. Chosen by the team from three
HTML mock-ups (version B: white sheets, brocade-red menu).

| # | Decision |
|---|---|
| R16 | **Look**: the valley photo (`public/brand/background.webp`, 1080 px WebP) sits fixed behind every public page, as a `position: fixed` pseudo-element on `body.site-bg` (phones ignore `background-attachment: fixed`). The masthead is the team's brocade "Tạp chí Khuổi Hoa" logo (`public/brand/khuoi-hoa-logo-{860,1720}.webp`, plain `<img>` with `srcset`) on a white veil that fades into the photo; the logo has a white background, blended with `mix-blend-mode: multiply`. Menu bar brocade red `#8F2A24` with a woven strip (`.brocade-strip`) under it, pinned to the top while the page scrolls (sticky, outside `<header>`); content on white sheets with a shadow; section headings centred between red rules and gold diamonds; article titles on cards in sentence case at the mock-up sizes (21 px cards, 20 px tiles, 26–40 px lead tile of the home mosaic, 22–26 px large tiles in the home bands, 16 px sidebar; menu panels stay small caps); photo tiles put the title bottom left over a dark gradient, and the home mosaic adds the section name in gold above it and, on the lead tile, the excerpt (6 px gaps, 270 px rows); Highlights and related-story cards are photo, red section label, title and excerpt, with no date or rule; footer indigo `#1E2B45`. On the home page the bands sit on a second sheet after a band where the photo shows, with `site.interlude`. Palette tokens in `globals.css` (accent becomes red, replacing R4's ochre; adds `brocade`, `gold`, `gold-light`, `indigo`). The 404 page sits on a white sheet too. |

Runtime: the images are static assets (not Worker requests, `Cache-Control` 7 days in
`public/_headers`); the home page HTML grows by under 1 KB.

---

## Revision 2026-12-06: Khuổi Hoa name, menu and footer

Status: **approved** 2026-12-06 (Q1: b, Q2: a, Q3: all four, Vietnamese names translated by us, Q4: phone and email). Replaces R1 (category tree) and R2 (name) of the
2026-12-02 revision below; the layout, palette, mega menu and everything else stay.

Source: the "Content Mapping" tab of the team's Google Doc (read 2026-12-06). The
magazine is **Khuổi Hoa**, a bilingual cultural magazine made by International
Communication students (Cohort 43) at the Academy of Journalism and Communication.

### Decisions & open questions

| # | Decision | Reason |
|---|---|---|
| K1 | **Name and tagline**: wordmark "Khuổi Hoa" (both languages); under it the tagline "Dòng chảy của di sản" / "A Living Flow of Heritage". `site.description` (meta description, home page) becomes "Tạp chí văn hóa song ngữ Khuổi Hoa: dòng chảy của di sản." / "Khuổi Hoa, a bilingual cultural magazine: a living flow of heritage." The admin title follows ("Khuổi Hoa admin"). | The doc's name and tagline. Strings stay in `src/messages/*.json`. |
| K2 | **Menu order**: Trang chủ / Home · Giới thiệu / About · Chuyên mục / Sections · Chùm ảnh / Photography · Video / Video · Mở rộng / Special+. Home and About are fixed links in `SiteHeader`; the other four are top-level categories (data), so the mega menu (R5) and its cache (R6) work unchanged. | The doc's navigation. Categories stay editable in `/admin`. |
| K3 | **New category tree** (table below) replaces the vietnamheritage tree. Slugs from `slugify()`. | The doc's sections, with its English names. |
| K4 | **Chùm ảnh's five titles are articles** (photo essays) in the Chùm ảnh category, not subcategories. They are added when the team sends them. | They read as story titles ("Đi tìm người dệt bình minh"), not sections. |
| K5 | **Luống Nọi moves to Mạch nguồn / The Roots** (doc: articles 1–2). | It is about the village where the craft lives; the Craft subcategory disappears. |
| K6 | **Footer**: wordmark, tagline, the menu links, then the project line from the doc in the page's language, the contact line (phone, email) and ©. New keys `footer.about`, `footer.contact` in both message files. | The doc's "Thông tin" block. |
| K7 | **The menu label** (mobile button, `nav` aria-label) changes from "Chuyên mục" / "Sections" to "Menu" in both languages, so it no longer clashes with the new "Chuyên mục" / "Sections" item. | Copy change. |
| K8 | **Sample articles re-filed** (Q1 b): Travel (13) and the draft → Chuyến đi của di sản; History & Books → Mạch nguồn (with Luống Nọi); Culture (bánh chưng, áo dài) → Kể chuyện bằng sợi và màu; Art and Craft (water puppets, Đông Hồ) → Những người thức cùng khung cửi; Food (4) and What's on → Gieo hoa văn vào dòng chảy mới; Photography → Chùm ảnh; Videos → Video. Special+ starts empty. | Every section has content; the 13-article pagination fixture moves to Chuyến đi của di sản. |

#### Categories (replaces the table under R1)

| Top level (vi / en) | Slugs (vi / en) | Subcategories (vi / en, slugs) |
|---|---|---|
| Chuyên mục / Sections | `chuyen-muc` / `sections` | Mạch nguồn / The Roots (`mach-nguon` / `the-roots`), Kể chuyện bằng sợi và màu / The Cipher of Threads (`ke-chuyen-bang-soi-va-mau` / `the-cipher-of-threads`), Những người thức cùng khung cửi / The Firekeeper (`nhung-nguoi-thuc-cung-khung-cui` / `the-firekeeper`), Gieo hoa văn vào dòng chảy mới / Heritage in New Currents (`gieo-hoa-van-vao-dong-chay-moi` / `heritage-in-new-currents`), Chuyến đi của di sản / The Global Journey (`chuyen-di-cua-di-san` / `the-global-journey`) |
| Chùm ảnh / Photography | `chum-anh` / `photography` | — |
| Video / Video | `video` / `video` | — |
| Mở rộng / Special+ | `mo-rong` / `special` | Ngoài trang báo / Beyond the Pages (`ngoai-trang-bao` / `beyond-the-pages`), Tác phẩm sáng tạo / Creative Works (`tac-pham-sang-tao` / `creative-works`), Ghi chép hành trình / Field Notes & Journey (`ghi-chep-hanh-trinh` / `field-notes-journey`), Hậu trường Khuổi Hoa / The Making of Khuổi Hoa (`hau-truong-khuoi-hoa` / `the-making-of-khuoi-hoa`) |

#### Open questions

**Q1. What happens to the 27 sample articles?** They sit in the old tree (Travel, Food…).
- **(a, recommended) Remove them from the seed**; keep Luống Nọi only. The site shows
  what the team has actually written; empty sections show the existing empty state;
  home falls back gracefully (R15). Cost: e2e fixtures that rely on sample articles
  (Hội An by night and its old slug, the Vietnamese-only article, the draft, the
  13-article Travel pagination, video embeds) are rebuilt as small dedicated fixtures
  in the seed, marked "TEST FIXTURE", or created by the tests themselves. More work
  (~half the e2e file changes), but nothing misleading is published.
- **(b) Re-file them into the new tree** as placeholders (e.g. Hạ Long under "Chuyến đi
  của di sản"). Cheaper, the tests keep working, but readers see travel and food
  pieces under brocade sections until the team replaces them.

**Q2. "Giới thiệu / About" before the text exists** (the doc says it isn't written yet).
- **(a, recommended)** A new route `/{locale}/about` (English path word in both
  languages, like `category`), its text in the message files, with a short placeholder
  for now (the project line from K6). `about` joins `isReservedSlug()`. Cached like
  other pages; `generateMetadata`, `hreflang`, sitemap entry. Editing it later means a
  code change, not `/admin`.
- **(b)** Same route, but the link stays out of the menu until the text arrives.
- (c) An editable "page" type in the admin: a schema change and new admin screens;
  too much for one page.

**Q3. Mở rộng / Special+**: the doc lists four directions in English only (Beyond the
Pages, Creative Works, Field Notes & Journey, The Making of Khuổi Hoa) and says the
content isn't built. Create them now as subcategories with the English names in both
languages, or **(recommended) only the top-level "Mở rộng" for now** and add the four
when the team names them in Vietnamese?

**Q4. Public contact details.** The doc lists a personal phone number and email
(Ms Kim Linh). Put both in the footer as written, or only the email? Once
`SITE_INDEXING` is on, search engines and spam bots will pick them up.

### Implementation notes (2026-12-06)

Verified locally: 159 Vitest tests, 26 Playwright tests against `pnpm preview` (menu,
panel and pagination tests updated; one new test for About and the footer). Desktop
screenshots checked: wordmark diacritics, menu on one line, Chuyên mục panel, About, footer.
Not yet checked: phone width.

- **Masthead** shows the tagline; `site.label` ("Tạp chí văn hóa song ngữ") appears on
  the About page above the text.
- **About** is `src/app/[locale]/about/page.tsx`, in the sitemap next to home; `about`
  is a reserved slug.
- **Contact** values live in `footer.phoneNumber` / `footer.emailAddress` in both message
  files, rendered as `tel:` and `mailto:` links.

### Out of scope here (next steps from the same doc)

- Home section names (Bài viết nổi bật / Editor's Picks, Điểm tin / Latest News, Khám
  phá chuyên mục / Explore Our Sections, Qua ống kính / Through the Lens, Khám phá qua
  thước phim / Watch & Discover): a separate change to the home layout.

### What this breaks / changes

- **Category URLs** all change. Only sample data uses them and the site is hidden from
  search engines, so no redirects (as in the 2026-12-02 revision).
- **Re-seed needed** locally and in production (wipes production content again), then
  a deploy for cached pages (see deployment design).
- **e2e**: `layout.spec.ts` (menu sections) is rewritten for the new menu; the rest
  depends on Q1.
- **Caching**: unchanged. The About page is a plain cached page with no queries
  besides the layout's menu.
- **Admin**: no code change apart from the title; editors pick the new categories.

### Files

| File | Change |
|---|---|
| `src/messages/vi.json`, `en.json` | name, tagline, description, menu label, `nav.about`, `footer.about`, `footer.contact`, About page text |
| `src/components/SiteHeader.tsx` | "Giới thiệu / About" link after Home (desktop + mobile) |
| `src/components/SiteFooter.tsx` | tagline, About link, project and contact lines |
| `src/app/[locale]/about/page.tsx` | new (Q2 a/b) |
| `src/lib/slug.ts` | `about` reserved |
| `src/app/sitemap.ts` | About URLs |
| `src/app/admin/(panel)/layout.tsx`, `admin/login/page.tsx` | admin title |
| `scripts/seed-content.ts` | new category tree, Luống Nọi re-filed, sample articles per Q1 |
| `e2e/*.spec.ts` | menu test; fixtures per Q1 |

### Manual checks

- The wordmark "Khuổi Hoa" at 128 px: the stacked diacritics on "Ổ" aren't clipped by the
  tight line height, on desktop and phone.
- The six menu items fit on one line at desktop width, with "Kể chuyện bằng sợi và màu"
  and the other long names readable in the Chuyên mục panel and on mobile.
- Footer reads well in both languages.

---

## Revision 2026-12-02: magazine layout and categories modelled on vietnamheritage.com.vn

Status: **approved** 2026-12-02 (Q1: option b, a Featured checkbox; Q2: YouTube embeds; Q3:
Josefin Sans everywhere). Replaces D15 (visual direction) and Q4's home layout, and
changes the category tree. Everything else above still holds.

You asked for a UI closer to https://vietnamheritage.com.vn/ with the same categories.
What the reference does (checked 2026-12-02 with screenshots and computed styles):

- **Masthead**: a very large wordmark, left-aligned to the content width, tagline under it.
- **Menu**: a full-width ochre bar (≈ `#A87426`), white bold uppercase links with 1px
  letter-spacing; hovering a section opens a panel: subcategories on the left, its 3
  newest articles on the right with a "See all" link.
- **Type**: Josefin Sans everywhere; headings uppercase with wide letter-spacing (page
  titles 38px / 5px spacing, card titles 14–24px / 3px), section headings followed by a
  thick black rule (`TRAVEL ━━━━━━━`).
- **Home**: a mosaic (one big feature, two stacked), then "Highlights" (2-column cards:
  photo, ochre uppercase title, excerpt, grey category chips) with a right sidebar
  ("Trending"), then one band per section, each in a different layout: a row of photo
  tiles with white titles over the image, two large tiles, a row of cards, a mosaic.
- **Article**: content column (big photo, uppercase title, date, chips, body) + the same
  sidebar.
- **Category**: uppercase title with rule, then rows (photo left, title + excerpt right)
  + sidebar.
- **Footer**: near-black (`#10100F`), wordmark, links.
- Also there (not copied): banner ads, Facebook widget, like counters, search.

### Decisions

| # | Decision | Reason |
|---|---|---|
| R1 | **Same section structure as the reference**, in both languages (table below). Top level: Travel, History & Books, Food, Photography, Videos, Arts & Culture, What's on, plus "Home" in the menu. Two levels, as the content model allows. | Your request. |
| R2 | **Our own name and mark stay**: "E-Magazine" set as a large ochre wordmark in the same spirit, not their logo, name or tagline. No ads, no Facebook widget. | Copying another publication's branding would make the site look like theirs; ads are out of scope. |
| R3 | **Josefin Sans everywhere, article body included** (Q3 answer), via `next/font` (Google Fonts, OFL, Vietnamese subset, self-hosted). Body text at 17px with 1.8 line height to offset Josefin's small x-height. Noto Serif and Be Vietnam Pro are dropped. | Your choice: same font as the reference. |
| R4 | **Palette**: white page, ochre accent `#A87426` (menu bar, card titles, links), near-black text `#161616`, grey chips `#EEEEEE`, footer `#10100F`. | Measured from the reference. |
| R5 | **Mega menu**: subcategories + the section's 3 newest articles, CSS-only (`:hover`/`:focus-within`), no client JavaScript. On mobile the existing `<details>` menu lists sections and subcategories (no article previews). | Same behaviour; nothing added to the browser bundle (D16 holds). |
| R6 | **Menu data is one cached entry per locale** (top categories, subcategories, 3 newest per section via `newestPerTopCategory` + one card query; never more than 3 queries at once). Tagged `nav` **and `home`**. **Cost:** every article save already expires `home`, so a publish now also expires every cached page (they all show the menu); each re-renders on its next view (~33–60 ms CPU, measured). Fine at our volume. The alternative (subcategories only, no article previews) avoids that. | Keeps the reference's menu; the cost is stated, and dropping the previews is a one-line change. |
| R7 | **Home**: (1) mosaic of the 3 newest articles; (2) "Highlights": the next 10 newest, 2-column cards + sidebar; (3) one band per top-level section with articles, cycling through four band layouts (tile row, two large tiles, card row, mosaic). No pagination on home (as Q4). Same fixed query count whatever the number of sections (rule in `AGENTS.md`). | The reference's structure with our data. |
| R8 | **Sidebar** (home page only since 2026-12-20, at the editors' request; article and listing pages centre their content at the same width): "Featured" list of 5 thumbnails + titles. See Q1 for what goes in it. | The reference's "Trending" needs view counts, which we don't collect. |
| R9 | **Article page**: two columns on desktop (content ≈ 2/3, sidebar 1/3), full-width hero photo in the content column, uppercase Josefin title, date, author, category chips; body in serif (R3); tags, related stories below. Mobile: one column, sidebar after the article. | Matches the reference; keeps our captions/credits under photos. |
| R10 | **Category page**: uppercase title with rule, description, subcategory links, then rows (photo left, title/excerpt right) + sidebar, 12 per page (D7 unchanged). Author and tag pages use the same list. | Matches the reference. |
| R11 | **Card chips** show the category (linked). No like counter. | Their chips are categories/tags; likes need storage. |
| R13 | **YouTube embeds** (Q2 answer): a new `youtube` node in the editor ("Video" button → paste a YouTube link) and in the allow-list renderer. The node stores only `videoId` and an optional caption. The **editor parses the link, and the server re-checks the id** against `^[A-Za-z0-9_-]{11}$`; anything else renders nothing. Output: `<figure class="video"><iframe src="https://www.youtube-nocookie.com/embed/<id>" title="<caption or 'YouTube video'>" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe><figcaption>…</figcaption></figure>`, 16:9. The host is fixed in our code; the browser never supplies a URL. | Same "safe by construction" rule as images (admin D7, media D6). `youtube-nocookie.com` sets no cookies until the reader presses play; `loading="lazy"` keeps the player's ~0.5 MB off the page until it scrolls into view. |
| R14 | **Video articles** are ordinary articles in the Videos section with one or more embeds; they still need a hero photo to publish (the card and Open Graph image). | No schema change; cards and sharing work as for any article. |
| R15 | **"Featured" checkbox** on the article form (shared across languages). New column `articles.featured_at timestamptz null`: set to the database's `now()` when the box is ticked (kept if it was already featured), cleared when unticked. **Home mosaic** = the 3 most recently featured articles with a published translation in the page's language; **sidebar** = the next 5 featured. Both fall back to the newest articles when fewer are featured, so they're never empty. Changing it invalidates `home` (which every page carries, R6). Migration adds a nullable column: safe before deploy. | Q1 answer: you choose what leads. |
| R12 | **Seed data re-filed** into the new tree, plus new articles so every top-level section has content: History & Books (Temple of Literature), What's on (Mid-Autumn lanterns on Hàng Mã), Photography (a photo essay built from existing photos), and Videos: two articles embedding real, publicly embeddable YouTube videos about Vietnamese heritage, checked through YouTube's public oEmbed endpoint before use. Food subcategories other than Vietnamese, Street Food and Drinks start empty (their pages show the empty state). 2–3 more Commons photos, credited as before. | Every menu item leads somewhere real. |

### Categories (R1)

| Top level (vi / en) | Slugs (vi / en) | Subcategories (vi / en, slugs) |
|---|---|---|
| Du lịch / Travel | `du-lich` / `travel` | Miền Bắc / North Vietnam (`mien-bac` / `north-vietnam`), Miền Trung / Central Region (`mien-trung` / `central-region`), Miền Nam / South Vietnam (`mien-nam` / `south-vietnam`), Ngoài Việt Nam / Beyond (`ngoai-viet-nam` / `beyond`) |
| Lịch sử & Sách / History & Books | `lich-su-sach` / `history-books` | — |
| Ẩm thực / Food | `am-thuc` / `food` | Món Việt / Vietnamese Cuisine (`mon-viet` / `vietnamese-cuisine`), Món Nhật / Japanese Cuisine (`mon-nhat` / `japanese-cuisine`), Món Hàn / Korean (`mon-han` / `korean`), Món Thái / Thai (`mon-thai` / `thai`), Món Hoa / Chinese (`mon-hoa` / `chinese`), Ẩm thực đường phố / Street Food (`am-thuc-duong-pho` / `street-food`), Đồ uống / Drinks (`do-uong` / `drinks`) |
| Nhiếp ảnh / Photography | `nhiep-anh` / `photography` | — |
| Video / Videos | `video` / `videos` | — |
| Văn hóa & Nghệ thuật / Arts & Culture | `van-hoa-nghe-thuat` / `arts-and-culture` | Mỹ thuật / Art (`my-thuat` / `art`), Kiến trúc / Architecture (`kien-truc` / `architecture`), Thủ công / Craft (`thu-cong` / `craft`), Văn hóa / Culture (`van-hoa` / `culture`), Âm nhạc / Music (`am-nhac` / `music`), Con người / People (`con-nguoi` / `people`), Bảo tàng / Museums (`bao-tang` / `museums`) |
| Sự kiện / What's on | `su-kien` / `whats-on` | — |

The "Street food" **tag** is removed (it duplicates the subcategory).

### Open questions

**Q1. Sidebar and home mosaic: answered** (option b, a Featured checkbox): R15.

**Q2. Videos: answered** (add YouTube embeds): R13, R14.

**Q3. Article body font: answered** (same font as the reference): R3.

### Implementation notes (2026-12-02)

Implemented and verified locally: 159 Vitest tests, 25 Playwright tests (4 new layout
tests, 1 new editor-video test) against `pnpm preview`. Checked by screenshots at desktop
and phone widths. No new dependency; the font is a static asset.

- **Featured** is R15 as designed; the seed features 9 articles (featured_at = publish date).
- **Home bands** with one article show a single wide tile; with two, two large tiles.
- **The top strip** holds only the language switcher (the tagline sits under the wordmark).
- **Seed**: 25 categories, 27 articles (21 re-filed + Temple of Literature, Mid-Autumn on
  Hàng Mã, a photo essay, two video articles), 26 photos (2 new from Commons). Videos:
  "Ha Long Bay – UNESCO World Heritage Site" (World Heritage Journey, `B6ZkJ3MN6lg`) and
  "Tourism keeps Vietnam's ancient water puppets afloat" (AFP News Agency, `HLsyXkjMNHI`),
  both checked embeddable through YouTube's oEmbed endpoint.
- **Playwright runs 3 workers locally** with a 15 s assertion timeout: uncached renders now
  include the menu and sidebar, and six parallel workers queued up on the single local
  Worker process (timeouts, once a crashed `wrangler dev`).
- **Not yet verified**: production CPU per render with the menu and sidebar; the manual
  checks below.

### What this breaks / changes

- **Category URLs**: `/{vi,en}/category/...` slugs change for Food/Culture/Arts
  (`van-hoa` becomes a subcategory of `van-hoa-nghe-thuat`, `nghe-thuat` disappears,
  `northern-vietnam` → `north-vietnam`, `southern-vietnam` → `south-vietnam`). Only sample
  data uses them and the site is hidden from search engines, so no redirects.
- **Re-seed needed** locally and in production (wipes production content again).
- **Caching**: R6 (every publish expires all pages).
- **e2e**: tests that pick "Văn hóa" in the admin (now a subcategory) and any selectors on
  the current header/cards are updated. The Travel pagination fixture (13 articles) stays.
- **Admin**: unchanged (its own layout).

### Files

| File | Status | Change |
|---|---|---|
| `src/lib/fonts.ts` | changed | Josefin Sans (400/700, latin + vietnamese), Noto Serif; Be Vietnam Pro removed |
| `src/app/globals.css` | changed | palette (R4), heading styles, article body |
| `src/app/[locale]/layout.tsx`, `src/components/SiteHeader.tsx`, `SiteFooter.tsx` | changed/new | masthead, ochre menu with CSS mega panels (R5), dark footer |
| `src/components/home/*` | new | mosaic, highlights grid, four band layouts (R7) |
| `src/components/Sidebar.tsx`, `ArticleCard.tsx`, `ArticleRow.tsx`, `SectionHeading.tsx` | new/changed | sidebar (R8), card + row variants, ruled headings |
| `src/components/ArticleView.tsx`, `Listing.tsx` | changed | two-column article (R9), list rows (R10) |
| `src/lib/queries/public.ts`, `index.ts` | changed | `getMenu` (R6), `getSidebar` (Q1), home returns 3 + 10 + bands |
| `src/db/schema.ts`, `drizzle/0003_*.sql` | changed/new | `articles.featured_at` (R15) |
| `src/lib/admin/validate.ts`, `articles.ts`, `queries.ts`, `ArticleForm.tsx` | changed | Featured checkbox (R15) |
| `scripts/seed-content.ts`, `scripts/seed-media/` | changed | new tree, re-filed and new articles, 2–3 photos (R12) |
| `src/lib/richtext/render.ts`, `render.test.ts` | changed | `youtube` node (R13) |
| `src/lib/youtube.ts` | new | `youtubeId(link)`: link → id (used by the editor; pure, tested) |
| `src/components/admin/RichTextEditor.tsx` | changed | `youtube` node + "Video" button |
| `src/messages/{vi,en}.json` | changed | "Highlights", "Featured", "See all", menu labels |
| `e2e/*.spec.ts` | changed | selectors and category labels |

### Runtime and performance

- No new server dependency; fonts are static assets. Expect the Worker size to stay
  ≈ 8.3 MiB.
- Uncached page renders do a little more (menu + sidebar come from cached entries, so
  usually no extra queries). Every page stays at ≤ 3 concurrent queries.
- No client JavaScript added (mega menu is CSS).

### Tests

- Vitest, renderer: the `youtube` node renders only for a valid 11-character id, always to
  `www.youtube-nocookie.com/embed/`; ids with `/`, `?`, `"`, `javascript:`, extra length,
  or attributes like `src`/`host` are ignored; caption escaped. Editor link parsing
  (`youtu.be/<id>`, `youtube.com/watch?v=<id>`, `/shorts/<id>`, `/embed/<id>`).
- Vitest: featured: ticking sets `featured_at` once (re-saving keeps it), unticking clears it;
  mosaic/sidebar pick featured first and fall back to newest, only published translations.
- Vitest: `getMenu` (subcategories in position order, 3 newest per section, drafts
  excluded), `getSidebar`, home band data.
- Playwright: menu shows the seven sections and a section's subcategories; each section
  link opens its category page; article page shows the sidebar; existing reading, admin
  and media tests pass with updated selectors.

### Manual checks

- Desktop and mobile look and feel compared side by side with the reference.
- Mega menu usable with keyboard (Tab opens the panel via `:focus-within`).
- Vietnamese diacritics in uppercase Josefin Sans headings (stacked marks like "Ộ", "Ẩ")
  render cleanly at all sizes.

---

## Decisions & open questions

### Decisions

| # | Decision | Reason |
|---|---|---|
| D1 | **No `proxy.ts` (middleware).** In Next.js 16 proxy always runs on the Node.js runtime, which the OpenNext Cloudflare adapter calls *experimental*. Instead, `/` is a tiny route handler that redirects to `/vi` or `/en`; every other public URL already starts with a locale. | Avoids an unsupported runtime path. Costs nothing: only `/` needs language detection. |
| D2 | **Language choice for `/`**: `locale` cookie (set when the reader uses the switcher), then the browser's `Accept-Language`, then `vi`. Redirect is `307` (temporary) so search engines index `/vi` and `/en` themselves. | Readers who chose a language keep it; first-time visitors get their browser's language. |
| D3 | **Article URLs: `/{locale}/{slug}`**, e.g. `/vi/hoi-an-ve-dem`, `/en/hoi-an-by-night`. See Q1 for the alternatives. | Shortest; matches the reference site; moving an article to another category never changes its URL. |
| D4 | **Reserved slugs.** Because articles sit at the top level, an article slug may not be one of the route words: `category`, `author`, `tag`, `page`, `search`, `api`, `admin`, `sitemap`, `rss`. `RESERVED_SLUGS` + `isReservedSlug()` go in `src/lib/slug.ts`; the admin feature must reject them on save. (Next.js routes static folders before dynamic ones, so a clash would make the article unreachable, not break the route.) | Keeps D3 safe. |
| D5 | **Other routes use English path words in both languages**: `/vi/category/du-lich`, `/vi/author/nguyen-van-an`, `/vi/tag/di-san`. Only the slugs are translated. See Q2. | Translated path words (`/vi/chuyen-muc/...`) need a rewrite layer, which without proxy means duplicate route folders. |
| D6 | **Category URLs are flat** (`/vi/category/mien-trung`, not `/vi/category/du-lich/mien-trung`). Breadcrumbs still show *Du lịch › Miền Trung*. A parent category's page lists its own articles **and** its subcategories' articles. | Category slugs are already unique per language, and moving a subcategory under another parent doesn't break its URL. |
| D7 | **Pagination in the path**: `/vi/category/du-lich/page/2`. 12 articles per page. Page 1 has no `/page/1` (that URL redirects to the plain one). | Query strings (`?page=2`) would make the page dynamic and uncacheable in this Next.js setup. |
| D8 | **Only published translations are public**: `status = 'published' AND published_at <= now()`. Every public query goes through `src/lib/queries/`, which applies this filter in one place. | One place to get draft visibility right; tested. |
| D9 | **Old slugs redirect** (`308`) via `article_slug_history`: if `/en/hoi-an-at-night` isn't a current slug but is in history, redirect to `/en/hoi-an-by-night`. | Content-model D5; keeps shared links alive. |
| D10 | **Language switcher** (header, every page) links to the **same content** in the other language when that translation is published. If it isn't (e.g. a Vietnamese-only article), the option links to the other language's home page and shows "Not available in English" / "Chưa có bản tiếng Việt". Clicking it sets the `locale` cookie. | Resolves the earlier open question; the reader is never sent to a 404. |
| D11 | **UI strings: plain dictionaries, not `next-intl`.** `src/messages/vi.json` / `en.json`, a typed `getMessages(locale)` loaded in server components; dates formatted with the built-in `Intl.DateTimeFormat`. | We have a few dozen strings and no plurals worth a library. Adds no dependency and nothing to the bundle. **Changes `AGENTS.md`**, which names `next-intl`. |
| D12 | **Caching**: every query is wrapped in `unstable_cache` with the tags fixed by the content-model doc (`article:<id>`, `category:<id>`, `author:<id>`, `tag:<id>`, `home`, `nav`, plus `locale:<vi|en>` lists). Pages render on first request and are then cached (ISR: `generateStaticParams` returns `[]`, so the build never needs a database). Safety net: `revalidate = 86400` (one day) in case a tag revalidation is ever missed. | Matches the tag contract the admin will revalidate. Building without a database keeps CI and deploys simple. |
| D13 | **Locally, nothing is cached yet.** The current incremental cache is read-only (see `AGENTS.md`), so in `pnpm preview` every visit renders from the database. That's fine for development; the deploy feature adds the writable cache and checks the Free-plan KV write budget against the one-day safety net. | Stated so nobody mistakes it for a bug. |
| D14 | **Images: plain URLs for now.** `mediaUrl(r2Key)` joins `MEDIA_BASE_URL` and the key. Locally that's `/dev-media`, served from `public/dev-media/` with placeholder SVGs; the seed data's keys change from `.jpg` to `.svg` to match. `next/image` with `unoptimized` gives correct `width`/`height` (no layout shift). Real R2 + resizing come in the media feature. **Superseded** by the media library (D4, D5): `MEDIA_BASE_URL=/media`, images in R2, `srcset`. | Pages can show images today without R2. |
| D15 | **Visual direction: clean editorial.** Serif headlines (**Noto Serif**), sans body text (**Be Vietnam Pro**), both with full Vietnamese diacritic support, loaded via `next/font` (self-hosted, no Google request at runtime). Warm off-white background, near-black text, one accent colour, generous whitespace, large hero images, article text column ~68 characters wide. Article body styled with `@tailwindcss/typography` (CSS only; no bundle impact). | A starting point that suits long-form photography. Easy to restyle later: styling is exempt from the design gate. |
| D16 | **No `'use client'` except** the language switcher (sets the cookie) and the mobile menu toggle. Everything else is a server component. | Keeps browser JavaScript and hydration cost minimal. |

### Open questions

**Q1. Article URL pattern.** I chose `/{locale}/{slug}` (D3). The alternatives:
- `/vi/du-lich/hoi-an-ve-dem` (category in the URL): reads well, but changes when an
  article moves category (slug history would need to track category moves too: more
  work, about half a day).
- `/vi/bai-viet/hoi-an-ve-dem` + `/en/article/hoi-an-by-night` (fixed prefix): never
  clashes, so no reserved slugs; translated prefixes have the same cost as Q2.
  `/vi/article/...` in both languages costs nothing extra.

**Q2. English path words in Vietnamese URLs** (`/vi/category/du-lich`) — acceptable?
Translating them (`/vi/chuyen-muc/du-lich`, `/vi/tac-gia/...`) means duplicate route
folders per language or a proxy layer (D1). About half a day, plus ongoing duplication.
Recommendation: accept English path words; the slugs carry the language.

**Q3. Add Playwright now** for end-to-end checks (switcher lands on the same article,
old slug redirects, drafts 404)? Dev-only, but downloads a browser (~150 MB). The
alternative is route tests that call page handlers without a browser, which can't check
the switcher's cookie. Recommendation: yes, Chromium only.

**Q4. Home page content until curation exists.** Proposed: the newest published article
as the lead story, then the next 12 newest, then one row per top-level category (3
newest each). No pagination on home: older articles are reached through categories.
OK for now?

---

## Existing architecture involved

- `src/db/schema.ts`, `src/db/client.ts` (`getDb()`): read through new query functions.
- `src/lib/slug.ts`: gains `RESERVED_SLUGS` / `isReservedSlug()`.
- `src/app/layout.tsx`, `src/app/page.tsx`: the create-next-app template. **Replaced**:
  the root layout moves to `src/app/[locale]/layout.tsx` (so `<html lang>` is right
  per language) and `/` becomes a route handler.
- `src/app/api/health/route.ts`: unchanged; route handlers don't need a layout.
- `scripts/seed.ts`: media keys `.jpg` → `.svg`, MIME type `image/svg+xml`.
- `open-next.config.ts`: unchanged (read-only cache, see D13).

## Routes

| URL | File | Notes |
|---|---|---|
| `/` | `src/app/route.ts` | 307 → `/vi` or `/en` (D2) |
| `/{locale}` | `src/app/[locale]/page.tsx` | home (Q4) |
| `/{locale}/{slug}` | `src/app/[locale]/[slug]/page.tsx` | article; old slug → 308 (D9) |
| `/{locale}/category/{slug}` | `src/app/[locale]/category/[slug]/page.tsx` | list, 12 per page |
| `/{locale}/category/{slug}/page/{n}` | `…/category/[slug]/page/[n]/page.tsx` | `n ≥ 2`; `n = 1` → redirect |
| `/{locale}/author/{slug}` | `src/app/[locale]/author/[slug]/page.tsx` | bio + list (+ `/page/{n}`) |
| `/{locale}/tag/{slug}` | `src/app/[locale]/tag/[slug]/page.tsx` | list (+ `/page/{n}`) |
| `/sitemap.xml` | `src/app/sitemap.ts` | every published translation, with `alternates.languages` |
| `/robots.txt` | `src/app/robots.ts` | allow all; disallow `/api/`, `/admin/`; points to sitemap |
| anything else | `src/app/[locale]/not-found.tsx` | an unknown first segment (e.g. `/foo`) is treated as an invalid locale → 404 in the default language |

`[locale]` is validated with `hasLocale()`; anything other than `vi`/`en` → 404.

## Files

| File | Status | Contents |
|---|---|---|
| `src/app/route.ts` | new | `/` redirect, using `pickLocale()` |
| `src/app/[locale]/layout.tsx` | new | `<html lang>`, fonts, header (logo, category nav, switcher), footer |
| `src/app/[locale]/…/page.tsx` | new | pages in the table above |
| `src/app/[locale]/not-found.tsx` | new | 404 |
| `src/app/sitemap.ts`, `src/app/robots.ts` | new | |
| `src/app/layout.tsx`, `src/app/page.tsx` | **removed** | template files |
| `src/lib/i18n.ts` | new | `hasLocale()`, `pickLocale(cookie, acceptLanguage)`, `getMessages(locale)`, `formatDate(date, locale)`, `localeAlternates()` |
| `src/messages/vi.json`, `en.json` | new | UI strings (same keys; type-checked) |
| `src/lib/queries/*.ts` | new | `getArticle`, `getArticleBySlugHistory`, `listArticles({ categoryId \| authorId \| tagId, page })`, `getCategory`, `getNavCategories`, `getAuthor`, `getTag`, `getHome`, `listSitemapEntries`, all published-only (D8), cached with tags (D12) |
| `src/lib/media.ts` | new | `mediaUrl(r2Key)` |
| `src/lib/seo.ts` | new | metadata builders, canonical + `hreflang`, `Article` JSON-LD |
| `src/components/*` | new | `ArticleCard`, `ArticleList`, `Pagination`, `Breadcrumbs`, `LanguageSwitcher` (client), `MobileMenu` (client), `Byline` |
| `public/dev-media/seed/*.svg` | new | placeholder images for seed data |
| `.dev.vars.example` | changed | `MEDIA_BASE_URL=/dev-media` |
| `package.json` | changed | `@tailwindcss/typography` (dev); Playwright if Q3 = yes |
| `AGENTS.md`, `README.md` | changed | D11 (no `next-intl`), URL rules, reserved slugs |

## Data flow and caching

```mermaid
flowchart LR
  R[Request /vi/hoi-an-ve-dem] --> P["[locale]/[slug]/page.tsx"]
  P --> Q[queries/getArticle]
  Q -->|cache hit| C[(Incremental cache)]
  Q -->|miss| DB[(Postgres)]
  Q -. tags: article:1, category:2, author:1, tag:1, media:1 .-> C
```

- Each page calls one or two query functions; each returns plain serialisable data
  (no Drizzle objects), so `unstable_cache` can store it.
- An article page fetches: the translation (by locale + slug), its shared article row,
  category with parent (breadcrumb), authors in order, tags, hero media with alt text
  in this language, and which other locales have a published translation (for the
  switcher and `hreflang`). This is **one relational query** (`db.query.articles.findFirst`
  with `with: …`), not one query per piece.
- Related articles (bottom of the article page): 4 newest published in the same category,
  excluding the current one.
- Tags attached per query follow the content-model contract; lists also carry
  `locale:<locale>` so publishing any article can refresh lists in that language.

## SEO

- `generateMetadata` on every page: title (`seo_title` → `title`), description
  (`seo_description` → `excerpt`), canonical URL, Open Graph + Twitter card with the hero image.
- `alternates.languages` (`hreflang`) lists **only** published translations, plus
  `x-default` → the Vietnamese URL when it exists.
- Article pages emit `Article` JSON-LD (headline, image, datePublished, dateModified,
  author names, inLanguage).
- `NEXT_PUBLIC_SITE_URL` (new env var) builds absolute URLs for canonical, OG and sitemap.

## Runtime and performance

- **Bundle**: 1,066 KiB → **1,522 KiB** gzipped (+456 KiB; the estimate of under
  +200 KiB was wrong). Most of the growth is duplication, not page code: Turbopack
  puts a separate copy of the shared server code (Drizzle, postgres.js, queries,
  components) into several chunks. See *Observed Technical Debt*.
- **CPU**: pages render stored HTML (`body_html`) and do one or two queries; no
  per-request transformations. Real CPU numbers need the deployed Worker (deploy feature).
- **Browser JS**: two small client components (D16).
- `body_html` is rendered with `dangerouslySetInnerHTML`. It is trusted **only**
  because the admin sanitizes it on save (`AGENTS.md`). Seed data is plain `<p>` text.

## Error handling

- Invalid locale, unknown slug, unpublished translation, or a page number past the end → 404.
- A published article whose category has no translation in this locale: the breadcrumb
  falls back to the other language's name rather than failing the page.
- Missing hero image: the article renders without one; cards use a neutral placeholder.
- Database unreachable: the page errors (Next.js error page); cached pages keep serving
  once the writable cache exists.

## Verification

- **Vitest, unit** (`src/lib/i18n.test.ts`): `pickLocale` (cookie wins; `en-US,en;q=0.9`
  → `en`; `fr` → `vi`; malformed header → `vi`), `isReservedSlug`, `formatDate` in both
  languages, message files have identical keys.
- **Vitest, database** (`src/lib/queries/queries.test.ts`, against seed-like rows in a
  rolled-back transaction): drafts and future `published_at` never returned; English
  list excludes the article whose English is a draft; parent category list includes
  subcategory articles; slug-history lookup finds the current slug; available-locales
  list excludes unpublished translations; pagination boundaries.
  *Note:* query functions take the db as a parameter so tests can pass a transaction;
  the cached wrappers are thin and not tested directly.
- **Playwright** (if Q3 = yes; against `pnpm preview`): `/` redirects by
  `Accept-Language` and by cookie; switcher on a bilingual article lands on its
  translation; switcher on the Vietnamese-only article lands on `/en`; old slug 308s;
  draft URL 404s; category page 2 exists, page 1 redirects.
- `pnpm typecheck`, `pnpm lint`, `pnpm build`, `pnpm check:size`, and manual browsing in
  `pnpm preview`.

## Manual checks

- The look on mobile and desktop: home, article, category. Do headlines, Vietnamese
  diacritics and long titles read well?
- Language switcher placement and wording.
- Paste an article URL into a social-preview checker after deploy (needs a public URL;
  deferred to the deploy feature).

## Observed Technical Debt

1. **Duplicated server code in the Worker bundle.** Turbopack emits the database
   layer and shared modules into several near-identical chunks (two page chunks of
   ~100 KiB gzipped each, plus route-handler chunks), so they are counted 3–4 times.
   Possible fix to measure: build with webpack (`next build --webpack`, which needs
   Tailwind via PostCSS instead of the Turbopack loader). Low priority: the Free plan
   has no compressed size limit (64 MiB uncompressed; the bundle is ~7 MiB), so this
   matters only for startup time. (The 3 MiB limit assumed when this was written was wrong.)
2. **Language cookie is only saved once JavaScript has loaded.** A reader who clicks
   the switcher in the first moment after page load navigates correctly, but `/` won't
   remember the choice. Minor; a server-side redirect endpoint would remove it.
3. **Locally every visit hits the database** (read-only incremental cache, D13). Fixed
   by the deploy feature's writable cache.
4. **Pages tripled in size with the magazine layout, and even cached pages now exceed the
   Free plan's 10 ms CPU** (measured in production on 2026-12-02, version `5ffd3f5e`,
   with `wrangler tail`):

   | Request | CPU now | Before the redesign |
   |---|---|---|
   | Cached page, warm instance | **11–22 ms** | 4–8 ms |
   | Cached page, fresh instance | 200–300 ms | 100–211 ms |
   | Uncached render | 340–760 ms | 33–60 ms |

   Pages are 105–156 KB of HTML (15–17 KB gzipped), up from ~42 KB. Most of the growth is
   the menu panels (R5, R6): up to 21 article cards on every page, each with a full
   `srcset`, repeated again in the embedded React data. Serving a cached page costs CPU
   roughly in proportion to its size. No request was cut off. **Decision (2026-12-02): keep
   it for now and watch the Workers dashboard for error 1102 (exceeded CPU).** Options when
   it needs fixing:
   - (a) lighter panel cards: one small image each, no `srcset`, loaded lazily (same
     look, maybe a third smaller);
   - (b) drop the newest-story previews from the panels (subcategories only): pages back
     near their old size, and a publish no longer expires every page (R6).
