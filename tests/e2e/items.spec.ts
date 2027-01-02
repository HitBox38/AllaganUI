import type { Locator } from "@playwright/test"

import { registryEntries } from "@/app/_registry/entries"

import { expect, hydrated, test, visit } from "./fixtures"

/* Whether anything inside shows: text or a picture, larger than the 1px of text meant for screen readers. */
const drawsSomething = (stage: Locator) =>
  stage.evaluate((node) =>
    [...node.querySelectorAll("*")].some((element) => {
      const { width, height } = element.getBoundingClientRect()
      const visible = element.checkVisibility({
        opacityProperty: true,
        visibilityProperty: true,
      })
      if (!visible || width <= 1 || height <= 1) return false
      return (
        element.matches("svg, img, canvas") ||
        [...element.childNodes].some(
          (child) =>
            child.nodeType === Node.TEXT_NODE && child.textContent?.trim()
        )
      )
    })
  )

for (const { name, title } of registryEntries) {
  test(`preview of ${name}`, async ({ page }) => {
    const response = await page.goto(`/preview/${name}`)
    expect(response?.status()).toBe(200)
    const stage = page.locator("[data-slot=stage]")
    await expect.poll(() => drawsSomething(stage)).toBe(true)
    await hydrated(stage.locator("> *").first())
  })

  test(`page of ${name}`, async ({ page }) => {
    await visit(page, `/components/${name}`)
    await expect(
      page.getByRole("heading", { level: 1, name: title, exact: true })
    ).toBeVisible()
    await expect(
      page
        .getByRole("region", { name: "Installation" })
        .getByText(
          `npx shadcn@latest add @allagan/theme-allagan @allagan/${name}`,
          { exact: true }
        )
    ).toBeVisible()
    const playground = page.locator("[data-playground]")
    await expect(
      playground.getByRole("heading", { name: "State", exact: true })
    ).toBeVisible()
    await hydrated(playground)
  })
}

test("copies the install command", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"])
  await visit(page, "/components/checkbox")
  const installation = page.getByRole("region", { name: "Installation" })
  await installation.getByRole("button", { name: "Copy" }).click()
  await expect(installation.getByRole("status")).toHaveText(
    "Copied to clipboard"
  )
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    "npx shadcn@latest add @allagan/theme-allagan @allagan/checkbox"
  )
})

test("selects the text when the browser refuses to copy it", async ({
  page,
}) => {
  await page.addInitScript(() => {
    navigator.clipboard.writeText = () => Promise.reject(new Error("refused"))
  })
  await visit(page, "/components/checkbox")
  const selected = () => page.evaluate(() => getSelection()?.toString())

  const installation = page.getByRole("region", { name: "Installation" })
  await installation.getByRole("button", { name: "Copy" }).click()
  await expect(installation.getByRole("status")).toHaveText(/^Copy failed\./)
  expect(await selected()).toBe(
    "npx shadcn@latest add @allagan/theme-allagan @allagan/checkbox"
  )

  const playground = page.locator("[data-playground]")
  await hydrated(playground)
  await playground.getByRole("button", { name: "Copy" }).click()
  await expect(playground.getByRole("status")).toHaveText(/^Copy failed\./)
  expect(await selected()).toBe(
    await playground.getByRole("region", { name: "Code" }).innerText()
  )
})

test.describe("on a phone", () => {
  test.use({ viewport: { width: 390, height: 844 } })

  test("the component list and the playground are big enough to tap", async ({
    page,
  }) => {
    const height = async (target: Locator) =>
      (await target.boundingBox())!.height
    await visit(page, "/components/checkbox")
    const playground = page.locator("[data-playground]")
    await hydrated(playground)
    for (const target of [
      playground.getByRole("combobox").first(),
      playground.getByRole("button", { name: "Reset" }),
      playground.getByRole("button", { name: "Copy" }),
    ])
      expect(await height(target)).toBeGreaterThanOrEqual(36)

    await page.getByRole("button", { name: "Component list" }).click()
    const list = page.getByRole("dialog", { name: "Components" })
    await expect(list).toBeVisible()
    for (const target of [
      list.getByRole("searchbox", { name: "Filter components" }),
      list.getByRole("link", { name: "Gauge" }),
    ])
      expect(await height(target)).toBeGreaterThanOrEqual(44)
  })
})
