import { defineConfig, devices } from "@playwright/test"

const ci = Boolean(process.env.CI)
const PORT = 3100

/* Site tests run against the production build: `pnpm build` first. */
export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  forbidOnly: ci,
  /* No retries: a flaky test is a bug to fix, not to hide. */
  retries: 0,
  reporter: ci ? [["github"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "retain-on-failure",
    contextOptions: { reducedMotion: "reduce" },
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: `pnpm exec next start -p ${PORT}`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !ci,
  },
})
