import { defineConfig, devices } from "@playwright/test";

// End-to-end tests against the Workers runtime (`pnpm preview`, port 8787), or against
// a deployed site with E2E_BASE_URL (no local server is started then).
// They expect the sample data: run `pnpm db:seed` first.
const remote = process.env.E2E_BASE_URL;
export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  // The local preview is one Worker process: too many parallel cold renders queue up and
  // time out. Three workers and a longer assertion timeout keep the run reliable.
  workers: remote ? undefined : 3,
  timeout: 60_000,
  expect: { timeout: 15_000 },
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: "list",
  use: { baseURL: remote ?? "http://localhost:8787", trace: "retain-on-failure" },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: remote
    ? undefined
    : {
        command: "pnpm preview",
        url: "http://localhost:8787/api/health",
        // Never reuse: a server left running from an older build would serve stale pages.
        reuseExistingServer: false,
        timeout: 300_000,
      },
});
