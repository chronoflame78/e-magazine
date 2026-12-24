// Reader flows from docs/features/reading-pages/design.md (Verification). Needs `pnpm db:seed`.
import { expect, test } from "@playwright/test";

test.beforeAll(async ({ request }) => {
  const res = await request.get("/vi/hoi-an-ve-dem");
  expect(res.status(), "Sample data missing: run `pnpm db:seed` before `pnpm test:e2e`").toBe(200);
});

test.describe("language at /", () => {
  test("follows the browser language", async ({ browser }) => {
    const context = await browser.newContext({ locale: "en-US" });
    const page = await context.newPage();
    await page.goto("/");
    await expect(page).toHaveURL(/\/en$/);
    await context.close();
  });

  test("defaults to Vietnamese for other languages", async ({ browser }) => {
    const context = await browser.newContext({ locale: "fr-FR" });
    const page = await context.newPage();
    await page.goto("/");
    await expect(page).toHaveURL(/\/vi$/);
    await context.close();
  });
});

test("switcher lands on the same article in the other language and remembers the choice", async ({ browser }) => {
  const context = await browser.newContext({ locale: "vi-VN" });
  const page = await context.newPage();
  await page.goto("/vi/hoi-an-ve-dem");
  await expect(page.locator("html")).toHaveAttribute("lang", "vi");
  await page.getByTestId("switch-en").click();
  await expect(page).toHaveURL(/\/en\/hoi-an-by-night$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Hội An by night");
  await expect(page.locator("html")).toHaveAttribute("lang", "en");

  // The cookie now beats the browser's Vietnamese preference.
  await page.goto("/");
  await expect(page).toHaveURL(/\/en$/);
  await context.close();
});

test("switcher on a Vietnamese-only article goes to the English home page and says why", async ({ page }) => {
  await page.goto("/vi/pho-bo-nam-dinh");
  await expect(page.getByTestId("switch-unavailable")).toHaveText("Chưa có bản tiếng Anh");
  await page.getByTestId("switch-en").click();
  await expect(page).toHaveURL(/\/en$/);
});

test("an old slug redirects permanently to the current one", async ({ request, page }) => {
  const res = await request.get("/en/hoi-an-at-night", { maxRedirects: 0 });
  expect(res.status()).toBe(308);
  expect(res.headers()["location"]).toMatch(/\/en\/hoi-an-by-night$/);
  await page.goto("/en/hoi-an-at-night");
  await expect(page).toHaveURL(/\/en\/hoi-an-by-night$/);
});

test("drafts are not public", async ({ request }) => {
  expect((await request.get("/vi/da-lat-mua-hoa-da-quy")).status()).toBe(404); // Vietnamese draft
  expect((await request.get("/en/nam-dinh-beef-pho")).status()).toBe(404); // English draft of a published article
});

// Special+ lists the press coverage from src/lib/press.ts; each card opens the outlet in a new tab.
test("Special+ shows press cards that open the outlet's page in a new tab", async ({ page }) => {
  // The Special+ menu panel shows the three newest press links (on every page).
  await page.goto("/vi");
  const menuLinks = page.locator("nav a[target=_blank]");
  await expect(menuLinks).toHaveCount(3);
  await expect(menuLinks.first()).toHaveAttribute("rel", "noopener noreferrer");

  // Special+ labels them "Beyond the Pages" and links to that subsection, which shows them too.
  await page.goto("/vi/category/mo-rong");
  await expect(page.locator("main").getByRole("link", { name: "Ngoài trang báo" }).first()).toHaveAttribute("href", "/vi/category/ngoai-trang-bao");
  // On a subsection the subsection chips stay, with the current one marked.
  await page.goto("/vi/category/ngoai-trang-bao");
  const chips = page.getByRole("navigation", { name: "Chuyên mục con" }).getByRole("link");
  expect(await chips.count()).toBeGreaterThan(1);
  await expect(chips.and(page.locator("[aria-current=page]"))).toHaveText("Ngoài trang báo");
  for (const [path, title] of [["/vi/category/mo-rong", "Lời tri ân"], ["/en/category/special", "Acknowledgements"], ["/en/category/beyond-the-pages", "Acknowledgements"]]) {
    await page.goto(path);
    await expect(page.getByRole("heading", { name: title })).toBeVisible();
    const cards = page.getByTestId("press-card").locator("a");
    await expect(cards).toHaveCount(5);
    for (const link of await cards.all()) {
      await expect(link).toHaveAttribute("href", /^https:\/\//);
      await expect(link).toHaveAttribute("target", "_blank");
      await expect(link).toHaveAttribute("rel", "noopener noreferrer");
    }
  }
});

// "Chuyến đi của di sản" holds 15 published sample articles: 13 travel pieces and Khuổi Hoa articles 8 and 9 (reading-pages K8).
test("category pages paginate; page 1 redirects to the plain URL", async ({ page, request }) => {
  await page.goto("/vi/category/chuyen-di-cua-di-san");
  await expect(page.getByTestId("article-card")).toHaveCount(12);
  await page.getByTestId("next-page").click();
  await expect(page).toHaveURL(/\/vi\/category\/chuyen-di-cua-di-san\/page\/2$/);
  await expect(page.getByTestId("article-card")).toHaveCount(3);

  const first = await request.get("/vi/category/chuyen-di-cua-di-san/page/1", { maxRedirects: 0 });
  expect(first.status()).toBe(308);
  expect((await request.get("/vi/category/chuyen-di-cua-di-san/page/3")).status()).toBe(404);
});

test("article pages carry canonical, hreflang and Article JSON-LD", async ({ page }) => {
  await page.goto("/vi/hoi-an-ve-dem");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/vi\/hoi-an-ve-dem$/);
  await expect(page.locator('link[rel="alternate"][hreflang="en"]')).toHaveAttribute("href", /\/en\/hoi-an-by-night$/);
  const ld = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent()) ?? "{}");
  expect(ld).toMatchObject({ "@type": "Article", headline: "Hội An về đêm", inLanguage: "vi" });
});

test("unknown pages return 404 in both languages", async ({ page }) => {
  const res = await page.goto("/vi/khong-ton-tai");
  expect(res?.status()).toBe(404);
  await expect(page.getByText("Không tìm thấy trang")).toBeVisible();
  await expect(page.getByText("Page not found")).toBeVisible();
});

// The menu marks where the reader is (design R16: gold underline): the page itself, or the
// section holding a subsection or an article.
test("the menu shows the active section", async ({ page }) => {
  const bar = page.locator("nav ul.md\\:flex > li > a");
  const underlined = async () => {
    const all = await bar.evaluateAll((els) => els.map((a) => [a.textContent?.trim(), getComputedStyle(a).boxShadow]));
    return all.filter(([, shadow]) => shadow && shadow !== "none").map(([text]) => text);
  };
  await page.goto("/vi");
  await expect(bar.first()).toHaveAttribute("aria-current", "page");
  expect(await underlined()).toEqual(["Trang chủ"]);

  await page.goto("/vi/category/ngoai-trang-bao"); // a subsection of Special+
  expect(await underlined()).toEqual(["Mở rộng"]);

  await page.goto("/vi/luong-noi-mien-ky-uc"); // an article in Photography
  expect(await underlined()).toEqual(["Chùm ảnh"]);
  await expect(page.locator("nav ul.md\\:flex [aria-current=page]")).toHaveCount(0);
});
