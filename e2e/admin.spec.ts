// Admin flows from docs/features/admin/design.md (Verification), against `pnpm preview`
// with the real (simulated) page cache. Needs E2E_ADMIN_PASSWORD in .dev.vars (gitignored).
import { existsSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import postgres from "postgres";

if (existsSync(".dev.vars")) process.loadEnvFile(".dev.vars");
const PASSWORD = process.env.E2E_ADMIN_PASSWORD;
const USERNAME = process.env.ADMIN_USERNAME ?? "admin";
const remote = Boolean(process.env.E2E_BASE_URL);

test.describe.configure({ mode: "serial" });
test.skip(!PASSWORD, "Set E2E_ADMIN_PASSWORD in .dev.vars to run the admin tests");
test.skip(remote, "Admin tests write data: local only");

const slug = `e2e-${Date.now()}`;
const TITLE = `Bài kiểm thử ${slug}`; // unique per run: earlier runs leave archived articles behind
const EDITED = `${TITLE} (sửa)`;
let articleUrl = "";

// Test articles go in "Văn hóa", which the reading tests don't count, and are removed
// before and after (local database only).
async function cleanUp() {
  const sql = postgres(process.env.DATABASE_URL!, { max: 1, onnotice: () => {} });
  await sql`delete from admin_login_attempts`; // earlier failed logins would trip the rate limit
  await sql`delete from articles where id in (select article_id from article_translations where slug like 'e2e-%')`;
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

test("the admin is closed without signing in", async ({ page, request }) => {
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/admin\/login$/);
  const res = await request.get("/admin/articles/new", { maxRedirects: 0 });
  expect([303, 307, 308]).toContain(res.status());
  expect(res.headers()["x-robots-tag"]).toContain("noindex");
});

test("a wrong password is refused", async ({ page }) => {
  await page.goto("/admin/login");
  await page.getByLabel("Username").fill(USERNAME);
  await page.getByLabel("Password").fill("definitely-wrong");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByText("Wrong username or password.")).toBeVisible();
  await expect(page).toHaveURL(/\/admin\/login$/);
});

test("write a draft, preview it, publish it, and see it on the site immediately", async ({ page, request }) => {
  await signIn(page);
  await page.getByRole("link", { name: "New article" }).click();
  await page.getByLabel("Category").selectOption({ label: "Văn hóa & Nghệ thuật › Văn hóa" });
  await page.getByRole("button", { name: "Choose…" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Đèn lồng phố cổ Hội An về đêm" }).click();
  await page.getByLabel("Title", { exact: true }).fill(TITLE);
  await page.getByLabel("Slug (URL)").fill(slug);
  await page.getByLabel("Excerpt").fill("Một bài viết do kiểm thử tạo.");
  await page.locator('[aria-label="Body (vi)"]').click();
  await page.keyboard.type("Đoạn văn đầu tiên <script>alert(1)</script>");
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page).toHaveURL(/\/admin\/articles\/\d+\?saved=1$/);
  articleUrl = `/vi/${slug}`;

  // Draft: not public. Visiting it also puts a 404 into the page cache…
  expect((await request.get(articleUrl)).status()).toBe(404);

  // …preview shows it, with the body escaped (no script element).
  const editUrl = page.url().replace(/\?saved=1$/, "");
  const preview = await page.context().newPage();
  await preview.goto(`${editUrl}/preview/vi`);
  await expect(preview.getByRole("heading", { level: 1 })).toHaveText(TITLE);
  await expect(preview.locator(".article-body")).toContainText("<script>alert(1)</script>");
  await expect(preview.locator(".article-body script")).toHaveCount(0);
  await preview.close();

  // Publish → the cached 404 must be replaced within moments. The cache-tag write
  // finishes just after the save responds (measured ~0.3 s locally), so poll briefly.
  await page.getByLabel("Status").selectOption("published");
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByRole("status")).toContainText("Saved");
  await expect.poll(async () => (await request.get(articleUrl)).status(), { timeout: 5_000, intervals: [100] }).toBe(200);
  const live = await request.get(articleUrl);
  expect(await live.text()).toContain(TITLE);

  // And the category page lists it right away.
  await expect.poll(async () => (await request.get("/vi/category/van-hoa")).text(), { timeout: 5_000, intervals: [100] }).toContain(TITLE);
});

test("an edit shows up at once, and a new slug keeps the old URL working", async ({ page, request }) => {
  await signIn(page);
  await page.getByRole("link", { name: TITLE, exact: true }).click();
  await page.getByLabel("Title", { exact: true }).fill(EDITED);
  await page.getByLabel("Slug (URL)").fill(`${slug}-moi`);
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByRole("status")).toContainText("Saved");

  await expect.poll(async () => (await request.get(articleUrl, { maxRedirects: 0 })).status(), { timeout: 5_000, intervals: [100] }).toBe(308);
  const old = await request.get(articleUrl, { maxRedirects: 0 });
  expect(old.status()).toBe(308);
  expect(old.headers()["location"]).toMatch(new RegExp(`/vi/${slug}-moi$`));
  await expect.poll(async () => (await request.get(`/vi/${slug}-moi`)).text(), { timeout: 5_000, intervals: [100] }).toContain(EDITED);
  articleUrl = `/vi/${slug}-moi`;
});

test("a Server Action replayed without the session cookie changes nothing", async ({ page, playwright, baseURL }) => {
  await signIn(page);
  await page.getByRole("link", { name: EDITED, exact: true }).click();
  await page.getByLabel("Title", { exact: true }).fill("HIJACKED");
  // Capture the real Server Action request instead of sending it…
  await page.route("**/admin/articles/**", (route) => (route.request().method() === "POST" ? route.abort() : route.continue()));
  const [captured] = await Promise.all([
    page.waitForRequest((r) => r.method() === "POST" && Boolean(r.headers()["next-action"])),
    page.getByRole("button", { name: "Save" }).click(),
  ]);
  // …then replay it from a context with no cookies at all.
  const anonymous = await playwright.request.newContext({ baseURL });
  const headers = { ...captured.headers() };
  delete headers["cookie"];
  const replay = await anonymous.fetch(captured.url(), { method: "POST", headers, data: captured.postDataBuffer() ?? undefined });
  expect(replay.status()).toBeGreaterThanOrEqual(400);
  await anonymous.dispose();

  const sql = postgres(process.env.DATABASE_URL!, { max: 1, onnotice: () => {} });
  const rows = await sql`select title from article_translations where title = 'HIJACKED'`;
  await sql.end();
  expect(rows).toHaveLength(0);
});

test("archiving takes it off the site; signing out closes the admin", async ({ page, request }) => {
  await signIn(page);
  await page.getByRole("link", { name: EDITED, exact: true }).click();
  await page.getByLabel("Status").selectOption("archived");
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByRole("status")).toContainText("Saved");
  await expect.poll(async () => (await request.get(articleUrl)).status(), { timeout: 5_000, intervals: [100] }).toBe(404);

  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL(/\/admin\/login$/);
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/admin\/login$/);
});

test("the editor's Video button embeds a YouTube video; links to other sites are refused", async ({ page }) => {
  await signIn(page);
  await page.getByRole("link", { name: "New article" }).click();
  await page.getByLabel("Category").selectOption({ label: "Video" });
  await page.getByLabel("Title", { exact: true }).fill(`${TITLE} video`);
  await page.getByLabel("Slug (URL)").fill(`${slug}-video`);
  await page.locator('[aria-label="Body (vi)"]').click();
  const toolbar = page.getByRole("toolbar", { name: "Body (vi) formatting" });

  // The button uses window.prompt/alert: answer them in order.
  const answers: string[] = [];
  const messages: string[] = [];
  page.on("dialog", (d) => {
    messages.push(d.message());
    void (d.type() === "alert" ? d.accept() : d.accept(answers.shift() ?? ""));
  });

  // Another site: refused with a message, nothing inserted.
  answers.push("https://vimeo.com/123456789");
  await toolbar.getByRole("button", { name: "Video" }).click();
  await expect.poll(() => messages.some((m) => m.includes("isn't a YouTube"))).toBe(true);
  await expect(page.locator('[aria-label="Body (vi)"] figure.editor-video')).toHaveCount(0);

  // A YouTube link, then a caption.
  answers.push("https://youtu.be/B6ZkJ3MN6lg?si=abc", "Vịnh Hạ Long");
  await toolbar.getByRole("button", { name: "Video" }).click();
  await expect(page.locator('[aria-label="Body (vi)"] figure.editor-video')).toHaveCount(1);

  await page.getByRole("button", { name: "Save" }).click();
  await expect(page).toHaveURL(/\/admin\/articles\/\d+\?saved=1$/);
  await page.goto(`${page.url().replace(/\?saved=1$/, "")}/preview/vi`);
  await expect(page.locator("figure.video iframe")).toHaveAttribute("src", "https://www.youtube-nocookie.com/embed/B6ZkJ3MN6lg");
  await expect(page.locator("figure.video figcaption")).toHaveText("Vịnh Hạ Long");
});
