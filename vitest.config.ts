import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { playwright } from "@vitest/browser-playwright"
import { defineConfig } from "vitest/config"

export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    /* A test that asserts nothing fails. */
    expect: { requireAssertions: true, poll: { timeout: 4000 } },
    projects: [
      {
        extends: true,
        test: {
          name: "unit",
          environment: "node",
          include: ["tests/unit/**/*.test.ts"],
        },
      },
      {
        extends: true,
        plugins: [react(), tailwindcss()],
        /* Tailwind runs through its Vite plugin here; postcss.config.mjs would run it twice. */
        css: { postcss: { plugins: [] } },
        /* Found while a test runs, a dependency makes Vite reload the page and fail the run, so all of them are listed. */
        optimizeDeps: {
          entries: ["registry/allagan/**/*.tsx", "tests/**/*.tsx"],
          include: ["axe-core", "react", "react-dom", "react/jsx-dev-runtime"],
        },
        test: {
          name: "browser",
          include: ["tests/**/*.test.tsx"],
          setupFiles: ["tests/support/setup.ts"],
          browser: {
            enabled: true,
            headless: true,
            screenshotFailures: false,
            provider: playwright({
              contextOptions: {
                reducedMotion: "reduce",
                locale: "en-US",
                timezoneId: "UTC",
              },
            }),
            instances: [
              {
                browser: "chromium",
                viewport: { width: 1280, height: 900 },
              },
            ],
          },
        },
      },
    ],
  },
})
