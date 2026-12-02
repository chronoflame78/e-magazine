import { defineConfig, devices } from "@playwright/test";

// End-to-end tests against the Workers runtime (`pnpm preview`, port 8787).
// They expect the sample data: run `pnpm db:seed` first.
export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: "list",
  use: { baseURL: "http://localhost:8787", trace: "retain-on-failure" },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: "pnpm preview",
    url: "http://localhost:8787/api/health",
    // Never reuse: a server left running from an older build would serve stale pages.
    reuseExistingServer: false,
    timeout: 300_000,
  },
});
