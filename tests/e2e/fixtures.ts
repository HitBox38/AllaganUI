import { expect, test as base, type Locator, type Page } from "@playwright/test"

/* Every test fails on anything the page threw, logged as an error or failed to load. */
const test = base.extend<{ problems: string[] }>({
  problems: [
    async ({ page, baseURL }, use) => {
      const problems: string[] = []
      /* React throws a hydration mismatch here too. */
      page.on("pageerror", (error) => problems.push(`thrown: ${error.message}`))
      page.on("console", (message) => {
        if (message.type() === "error")
          problems.push(`console: ${message.text()}`)
      })
      page.on("requestfailed", (request) => {
        const error = request.failure()?.errorText
        /* Leaving a page cancels what it was still fetching ahead: links, demos. A broken request fails otherwise. */
        if (error !== "net::ERR_ABORTED")
          problems.push(`failed: ${request.url()} ${error}`)
      })
      page.on("response", (response) => {
        const { origin, pathname } = new URL(response.url())
        if (origin === baseURL && response.status() >= 400)
          problems.push(`${response.status()}: ${pathname}`)
      })
      await use(problems)
      /* A round trip, so what the page has already reported arrives first. */
      await page.evaluate(() => {})
      expect(problems, "nothing is thrown, logged or missing").toEqual([])
    },
    { auto: true },
  ],
})

/*
 * Waits until React runs the element. The HTML is there before it, and a click then does nothing.
 * No page shows this to a user, so it reads the mark React leaves on each element it has hydrated.
 */
async function hydrated(element: Locator) {
  await expect
    .poll(
      () =>
        element.evaluate((node) =>
          Object.keys(node).some((key) => key.startsWith("__reactProps$"))
        ),
      { message: "React hydrates the element" }
    )
    .toBe(true)
  /* React may still have to commit, and reports a mismatch when it does. */
  await element.evaluate(
    () => new Promise((done) => requestIdleCallback(done, { timeout: 1000 }))
  )
}

/* Opens one of the site's pages, ready to use. */
async function visit(page: Page, path: string) {
  const response = await page.goto(path)
  expect(response?.status()).toBe(200)
  /* While a streamed page replaces its loading screen, both are in the document. */
  const content = page.locator("#content")
  await expect(content).toHaveCount(1)
  await hydrated(content)
}

async function chooseTheme(page: Page, label: string) {
  await page.getByRole("combobox", { name: "Theme" }).click()
  await page.getByRole("option", { name: label, exact: true }).click()
}

export { chooseTheme, expect, hydrated, test, visit }
