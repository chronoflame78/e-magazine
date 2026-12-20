// Magazine layout from docs/features/reading-pages/design.md (Revisions 2026-12-02 and
// 2026-12-06): Khuổi Hoa menu, menu panels, About, sidebar, YouTube embeds. Needs `pnpm db:seed`.
import { expect, test } from "@playwright/test";

const SECTIONS_EN = ["Sections", "Photography", "Video", "Special+"];

test("the menu has Khuổi Hoa's sections, each with a working page", async ({ page, request }) => {
  await page.goto("/en");
  const bar = page.getByRole("navigation", { name: "Menu" });
  for (const name of ["Home", "About", ...SECTIONS_EN]) {
    await expect(bar.locator("a:visible", { hasText: new RegExp(`^${name.replace(/[&'+]/g, ".")}$`) }).first()).toBeVisible();
  }
  for (const slug of ["sections", "photography", "video", "special", "the-roots", "beyond-the-pages"]) {
    const res = await request.get(`/en/category/${slug}`);
    expect(res.status(), slug).toBe(200);
  }
});

test("hovering a section opens its panel with subcategories and newest stories", async ({ page }) => {
  await page.goto("/en");
  const sections = page.locator("nav a:visible", { hasText: /^Sections$/ }).first();
  await sections.hover();
  const panel = sections.locator("xpath=following-sibling::div[1]");
  await expect(panel).toBeVisible();
  for (const sub of ["The Roots", "The Cipher of Threads", "The Firekeeper", "Heritage in New Currents", "The Global Journey"]) {
    await expect(panel.getByRole("link", { name: sub, exact: true })).toBeVisible();
  }
  await expect(panel.locator("article")).toHaveCount(3);
});

test("home has the mosaic, highlights and the featured sidebar; other pages don't", async ({ page }) => {
  await page.goto("/vi");
  await expect(page.getByRole("heading", { name: "Nổi bật" })).toBeVisible();
  const sidebar = page.getByRole("complementary", { name: "Tiêu điểm" });
  await expect(sidebar.locator("article")).toHaveCount(5);
  for (const path of ["/vi/hoi-an-ve-dem", "/vi/category/chum-anh", "/vi/about"]) {
    await page.goto(path);
    await expect(page.getByRole("complementary", { name: "Tiêu điểm" })).toHaveCount(0);
  }
});

test("video articles embed the player from youtube-nocookie.com, lazily", async ({ page }) => {
  await page.goto("/en/video-ha-long-bay-natural-world-heritage-site");
  const player = page.locator("figure.video iframe");
  await expect(player).toHaveAttribute("src", "https://www.youtube-nocookie.com/embed/B6ZkJ3MN6lg");
  await expect(player).toHaveAttribute("loading", "lazy");
  await expect(page.locator("figure.video figcaption")).toContainText("World Heritage Journey");
});

test("About exists in both languages, and the footer carries the project and contact lines", async ({ page }) => {
  await page.goto("/vi");
  await page.getByRole("navigation", { name: "Menu" }).locator("a:visible", { hasText: /^Giới thiệu$/ }).first().click();
  await expect(page).toHaveURL(/\/vi\/about$/);
  await expect(page.getByRole("heading", { level: 1, name: "Về Khuổi Hoa" })).toBeVisible();
  // The editor's letter comes before the project line.
  const main = page.locator("main");
  await expect(main).toContainText("Quý độc giả thân mến,");
  await expect(main).toContainText("Kim Linh Trà My");
  const text = (await main.textContent()) ?? "";
  expect(text.indexOf("Kim Linh Trà My")).toBeLessThan(text.indexOf("Một sản phẩm thuộc dự án"));
  await expect(page.locator('link[rel="alternate"][hreflang="en"]')).toHaveAttribute("href", /\/en\/about$/);
  const footer = page.locator("footer");
  await expect(footer).toContainText("Học viện Báo chí và Tuyên truyền");
  await expect(footer.locator('a[href^="mailto:"]')).toBeVisible();
  await page.goto("/en/about");
  await expect(page.getByRole("heading", { level: 1, name: "About Khuổi Hoa" })).toBeVisible();
  await expect(page.locator("main")).toContainText("Dear readers,");
});

test("the back-to-top button appears after scrolling and returns to the top", async ({ page }) => {
  await page.goto("/vi/luong-noi-mien-ky-uc");
  const button = page.getByRole("link", { name: "Lên đầu trang" });
  await expect(button).toBeHidden(); // at the top, not shown yet
  await page.mouse.wheel(0, 2000);
  await expect(button).toBeVisible();
  await button.click();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
});
