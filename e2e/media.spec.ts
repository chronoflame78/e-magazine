// Media library flows from docs/features/media-library/design.md (Tests), against
// `pnpm preview` with the simulated R2 bucket. Needs E2E_ADMIN_PASSWORD in .dev.vars.
import { existsSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import postgres from "postgres";

if (existsSync(".dev.vars")) process.loadEnvFile(".dev.vars");
const PASSWORD = process.env.E2E_ADMIN_PASSWORD;
const USERNAME = process.env.ADMIN_USERNAME ?? "admin";

test.describe.configure({ mode: "serial" });
test.skip(!PASSWORD, "Set E2E_ADMIN_PASSWORD in .dev.vars to run the media tests");
test.skip(Boolean(process.env.E2E_BASE_URL), "Media tests write data: local only");

const run = Date.now().toString(36);
const ALT_VI = `Ảnh kiểm thử ${run}`;
const ALT_EN = `Test photo ${run}`;
const CAPTION = `Chú thích ${run}`;
const CAPTION_EDITED = `Chú thích mới ${run}`;
const slug = `e2e-media-${run}`;
let mediaPage = "";

async function cleanUp() {
  const sql = postgres(process.env.DATABASE_URL!, { max: 1, onnotice: () => {} });
  await sql`delete from admin_login_attempts`;
  await sql`delete from articles where id in (select article_id from article_translations where slug like 'e2e-media-%')`;
  await sql`delete from media where id in (select media_id from media_translations where alt like 'Ảnh kiểm thử %')`;
  await sql.end();
}
test.beforeAll(cleanUp);
test.afterAll(cleanUp);

async function signIn(page: Page) {
  await page.goto("/admin/login");
  await page.getByLabel("Username").fill(USERNAME);
  await page.getByLabel("Password").fill(PASSWORD!);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/admin$/);
}

/** A real 1200×800 JPEG, made by the browser. */
async function testJpeg(page: Page): Promise<Buffer> {
  const bytes = await page.evaluate(async () => {
    const c = document.createElement("canvas");
    c.width = 1200;
    c.height = 800;
    const x = c.getContext("2d")!;
    x.fillStyle = "#b5473a";
    x.fillRect(0, 0, 1200, 800);
    x.fillStyle = "#f3d27a";
    x.beginPath();
    x.arc(600, 400, 250, 0, Math.PI * 2);
    x.fill();
    const blob = await new Promise<Blob>((r) => c.toBlob((b) => r(b!), "image/jpeg", 0.9));
    return Array.from(new Uint8Array(await blob.arrayBuffer()));
  });
  return Buffer.from(bytes);
}

const KEY = "2026/12/e2e-upload-0000beef";

test("uploads are refused without a session, and from other sites", async ({ request }) => {
  const res = await request.put(`/admin/media/upload/${KEY}/480`, { data: Buffer.from("x"), headers: { "Content-Type": "image/webp" } });
  expect(res.status()).toBe(401);
  const crossSite = await request.put(`/admin/media/upload/${KEY}/480`, { data: Buffer.from("x"), headers: { Origin: "https://evil.example" } });
  expect(crossSite.status()).toBe(401);
  expect((await request.get(`/media/${KEY}/480`)).status()).toBe(404);
});

test("the upload route checks what it stores", async ({ page }) => {
  await signIn(page);
  const put = (path: string, data: Buffer) =>
    page.evaluate(
      async ({ path, data }) => {
        const r = await fetch(path, { method: "PUT", body: new Uint8Array(data) });
        return r.status;
      },
      { path, data: [...data] },
    );
  expect(await put(`/admin/media/upload/${KEY}/480`, Buffer.from("<svg><script>alert(1)</script></svg>"))).toBe(400);
  expect(await put(`/admin/media/upload/seed/evil.svg/480`, await testJpeg(page))).toBe(400);
  // A real JPEG, but 1200 px wide: the width in the address must match.
  expect(await put(`/admin/media/upload/${KEY}/480`, await testJpeg(page))).toBe(400);
});

test("upload a photo in the library", async ({ page }) => {
  await signIn(page);
  await page.getByRole("link", { name: "Media" }).click();
  await page.getByText("Upload a photo").click();
  await page.getByLabel("Photo", { exact: true }).setInputFiles({ name: "Test photo.jpg", mimeType: "image/jpeg", buffer: await testJpeg(page) });
  await page.getByLabel("Alt text (Vietnamese)").fill(ALT_VI);
  await page.getByLabel("Alt text (English, optional)").fill(ALT_EN);
  await page.getByLabel("Caption (Vietnamese, optional)").fill(CAPTION);
  await page.getByLabel("Photographer (optional)").fill("Kiểm Thử");
  await page.getByRole("button", { name: "Upload" }).click();
  await expect(page).toHaveURL(/\/admin\/media\/\d+$/, { timeout: 20_000 });
  mediaPage = page.url();
  await expect(page.getByText("Sizes: 480 px, 960 px, 1200 px")).toBeVisible();
  await expect(page.getByText("image/webp")).toBeVisible();

  // Served with year-long caching, and never overwritten.
  const src = await page.locator("main img").first().getAttribute("src");
  const image = await page.request.get(src!);
  expect(image.status()).toBe(200);
  expect(image.headers()["content-type"]).toBe("image/webp");
  expect(image.headers()["cache-control"]).toContain("immutable");
  expect(image.headers()["x-content-type-options"]).toBe("nosniff");
  const again = await page.evaluate(async (path) => (await fetch(path.replace("/media/", "/admin/media/upload/"), { method: "PUT", body: "x" })).status, src!);
  expect([400, 409]).toContain(again);
});

test("use it as hero and in the text, publish, and see both on the site", async ({ page, request }) => {
  await signIn(page);
  await page.getByRole("link", { name: "New article" }).click();
  await page.getByLabel("Category").selectOption({ label: "Văn hóa & Nghệ thuật › Văn hóa" });
  await page.getByRole("button", { name: "Choose…" }).click();
  await page.getByRole("dialog").getByLabel("Search photos").fill(run);
  await page.getByRole("dialog").getByRole("button", { name: ALT_VI }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);

  // Vietnamese
  await page.getByLabel("Title", { exact: true }).fill(`Bài ảnh ${run}`);
  await page.getByLabel("Slug (URL)").fill(slug);
  await page.locator('[aria-label="Body (vi)"]').click();
  await page.keyboard.type("Đoạn mở đầu.");
  await page.getByRole("toolbar", { name: "Body (vi) formatting" }).getByRole("button", { name: "Image" }).click();
  await page.getByRole("dialog").getByRole("button", { name: ALT_VI }).click();
  await expect(page.locator('[aria-label="Body (vi)"] figure img')).toHaveCount(1);
  await page.getByLabel("Status").selectOption("published");

  // English
  await page.getByRole("tab", { name: /English/ }).click();
  await page.getByLabel("This article has a English version").check();
  await page.locator("#panel-en").getByLabel("Title", { exact: true }).fill(`Photo story ${run}`);
  await page.locator("#panel-en").getByLabel("Slug (URL)").fill(`${slug}-en`);
  await page.locator('[aria-label="Body (en)"]').click();
  await page.getByRole("toolbar", { name: "Body (en) formatting" }).getByRole("button", { name: "Image" }).click();
  await page.getByRole("dialog").getByRole("button", { name: ALT_VI }).click();
  await page.locator("#panel-en").getByLabel("Status").selectOption("published");

  await page.getByRole("button", { name: "Save" }).click();
  await expect(page).toHaveURL(/\/admin\/articles\/\d+\?saved=1$/);

  const vi = await request.get(`/vi/${slug}`);
  expect(vi.status()).toBe(200);
  const viHtml = await vi.text();
  expect(viHtml).toMatch(/srcset="\/media\/\d{4}\/\d{2}\/test-photo-[0-9a-f]{8}\/480 480w/);
  expect(viHtml).toContain(`alt="${ALT_VI}"`);
  expect(viHtml).toContain(`<figcaption>${CAPTION} · Kiểm Thử</figcaption>`);
  expect(viHtml).toMatch(/og:image" content="[^"]+\/media\/[^"]+\/1200"/);

  const enHtml = await (await request.get(`/en/${slug}-en`)).text();
  expect(enHtml).toContain(`alt="${ALT_EN}"`);
  expect(enHtml).toContain("<figcaption>Kiểm Thử</figcaption>"); // no English caption: credit only
});

test("editing the caption updates the article; deleting a photo in use is refused", async ({ page, request }) => {
  await signIn(page);
  await page.goto(mediaPage);
  await expect(page.getByText(/^In the text of/)).toHaveCount(2);
  await expect(page.getByRole("button", { name: "Delete photo" })).toHaveCount(0);
  await expect(page.getByText("To delete this photo, first remove it")).toBeVisible();

  await page.locator("#vi\\.caption").fill(CAPTION_EDITED);
  await page.getByRole("button", { name: "Save photo" }).click();
  await expect(page.getByRole("status")).toContainText("Saved");

  await expect
    .poll(async () => (await (await request.get(`/vi/${slug}`)).text()).includes(`<figcaption>${CAPTION_EDITED} · Kiểm Thử</figcaption>`), { timeout: 5_000 })
    .toBe(true);
});
