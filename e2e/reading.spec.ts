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
