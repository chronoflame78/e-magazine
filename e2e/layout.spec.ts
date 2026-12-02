// Magazine layout from docs/features/reading-pages/design.md (Revision 2026-12-02):
// sections, menu panels, sidebar, YouTube embeds. Needs `pnpm db:seed`.
import { expect, test } from "@playwright/test";

const SECTIONS_EN = ["Travel", "History & Books", "Food", "Photography", "Videos", "Arts & Culture", "What's on"];

test("the menu has the reference magazine's sections, each with a working page", async ({ page, request }) => {
  await page.goto("/en");
  const bar = page.getByRole("navigation", { name: "Sections" });
  for (const name of ["Home", ...SECTIONS_EN]) {
    await expect(bar.locator("a:visible", { hasText: new RegExp(`^${name.replace(/[&']/g, ".")}$`) }).first()).toBeVisible();
  }
  for (const slug of ["travel", "history-books", "food", "photography", "videos", "arts-and-culture", "whats-on"]) {
    const res = await request.get(`/en/category/${slug}`);
    expect(res.status(), slug).toBe(200);
  }
});

test("hovering a section opens its panel with subcategories and newest stories", async ({ page }) => {
  await page.goto("/en");
  const travel = page.locator("nav a:visible", { hasText: /^Travel$/ }).first();
  await travel.hover();
  const panel = travel.locator("xpath=following-sibling::div[1]");
  await expect(panel).toBeVisible();
  for (const sub of ["North Vietnam", "Central Region", "South Vietnam", "Beyond"]) {
    await expect(panel.getByRole("link", { name: sub, exact: true })).toBeVisible();
  }
  await expect(panel.locator("article")).toHaveCount(3);
});

test("home has the mosaic, highlights and the featured sidebar; articles show the sidebar too", async ({ page }) => {
  await page.goto("/vi");
  await expect(page.getByRole("heading", { name: "Nổi bật" })).toBeVisible();
  const sidebar = page.getByRole("complementary", { name: "Tiêu điểm" });
  await expect(sidebar.locator("article")).toHaveCount(5);
  await page.goto("/vi/hoi-an-ve-dem");
  await expect(page.getByRole("complementary", { name: "Tiêu điểm" })).toBeVisible();
});

test("video articles embed the player from youtube-nocookie.com, lazily", async ({ page }) => {
  await page.goto("/en/video-ha-long-bay-natural-world-heritage-site");
  const player = page.locator("figure.video iframe");
  await expect(player).toHaveAttribute("src", "https://www.youtube-nocookie.com/embed/B6ZkJ3MN6lg");
  await expect(player).toHaveAttribute("loading", "lazy");
  await expect(page.locator("figure.video figcaption")).toContainText("World Heritage Journey");
});
