import { registryEntries } from "@/app/_registry/entries"

import { expect, test, visit } from "./fixtures"

test("the home page", async ({ page }) => {
  await visit(page, "/")
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "The Final Fantasy XIV interface for shadcn"
  )
})

test("the gallery lists every item", async ({ page }) => {
  await visit(page, "/components")
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    `All ${registryEntries.length} components`
  )
  const cards = page.getByRole("main").getByRole("heading", { level: 3 })
  await expect(cards).toHaveCount(registryEntries.length)
})

test("the hidden page finishes loading", async ({ page }) => {
  test.slow()
  await visit(page, "/aetheryte")
  /* A veil covers the page until its 3D scene is ready, which takes a while without a GPU. */
  await expect(page.getByText("Attuning to Aetheryte")).toHaveCount(0, {
    timeout: 60_000,
  })
  await expect(
    page.getByRole("heading", { level: 1, name: "AllaganUI" })
  ).toBeVisible()
})

for (const path of [
  "/no-such-page",
  "/components/no-such-item",
  "/preview/no-such-item",
])
  test(`${path} is not found`, async ({ page, problems }) => {
    const response = await page.goto(path)
    expect(response?.status()).toBe(404)
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Page not found"
    )
    await expect(page).toHaveTitle("Page not found · AllaganUI")
    /* One bar, whichever layout the address falls under. */
    await expect(page.getByRole("banner")).toHaveCount(1)
    await expect.poll(() => problems.length).toBe(2)
    expect(problems.splice(0).sort()).toEqual([
      `404: ${path}`,
      "console: Failed to load resource: the server responded with a status of 404 (Not Found)",
    ])
    await page
      .getByRole("main")
      .getByRole("link", { name: "Browse components" })
      .click()
    await expect(page).toHaveURL("/components")
  })

test("a page that breaks says so and can be tried again", async ({
  page,
  problems,
}) => {
  await page.addInitScript(() => {
    const Real = window.ResizeObserver
    window.ResizeObserver = class {
      constructor() {
        throw new Error("broken on purpose")
      }
    } as unknown as typeof ResizeObserver
    Object.assign(window, { repair: () => (window.ResizeObserver = Real) })
  })
  await page.goto("/components/checkbox")
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "This page failed to load"
  )
  await expect(page.getByRole("banner")).toHaveCount(1)
  expect(problems.splice(0).join()).toContain("broken on purpose")

  await page.evaluate(() => (window as unknown as { repair(): void }).repair())
  await page.getByRole("button", { name: "Try again" }).click()
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Checkbox")
})

test("a shared link has a title, a description and a picture", async ({
  page,
  request,
}) => {
  await visit(page, "/components/checkbox")
  const meta = (name: string) =>
    page.locator(`meta[property="${name}"], meta[name="${name}"]`)
  await expect(meta("og:title")).toHaveAttribute(
    "content",
    "Checkbox · AllaganUI"
  )
  await expect(meta("og:description")).toHaveAttribute("content", /./)
  await expect(meta("twitter:card")).toHaveAttribute(
    "content",
    "summary_large_image"
  )
  await expect(meta("og:image:width")).toHaveAttribute("content", "1200")
  const image = new URL((await meta("og:image").getAttribute("content"))!)
  expect(image.origin).toBe("https://allagan-ui.vercel.app")
  expect((await request.get(image.pathname)).status()).toBe(200)
})

test("a preview is named and stays out of search", async ({ page }) => {
  await page.goto("/preview/checkbox")
  await expect(page).toHaveTitle("Checkbox demo · AllaganUI")
  await expect(page.locator("meta[name=robots]")).toHaveAttribute(
    "content",
    "noindex"
  )
})
