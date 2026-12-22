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

for (const path of ["/components/no-such-item", "/preview/no-such-item"])
  test(`${path} is not found`, async ({ page, problems }) => {
    const response = await page.goto(path)
    expect(response?.status()).toBe(404)
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("404")
    await expect.poll(() => problems.length).toBe(2)
    expect(problems.splice(0).sort()).toEqual([
      `404: ${path}`,
      "console: Failed to load resource: the server responded with a status of 404 (Not Found)",
    ])
  })
