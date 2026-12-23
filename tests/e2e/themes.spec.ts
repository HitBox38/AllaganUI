import type { Locator, Page } from "@playwright/test"

import { THEMES } from "@/app/_components/xiv-theme"

import { chooseTheme, expect, hydrated, test, visit } from "./fixtures"

type Theme = (typeof THEMES)[number]

async function expectTheme(page: Page, { value, label, mode }: Theme) {
  await expect(page.getByRole("combobox", { name: "Theme" })).toHaveText(label)
  await expect(page.locator("html")).toContainClass(mode)
  await expect(page.locator("html")).not.toContainClass(
    mode === "dark" ? "light" : "dark"
  )
  /* Dark and Light are the class alone; the other six are named on the body. */
  const body = page.locator("body")
  if (value === mode) await expect(body).not.toHaveAttribute("data-xiv-theme")
  else await expect(body).toHaveAttribute("data-xiv-theme", value)
}

test("every theme can be picked and survives a reload", async ({ page }) => {
  await visit(page, "/components/window")
  const [dark, ...others] = THEMES
  await expectTheme(page, dark)
  /* Dark is the default, so it is picked last, coming from another. */
  for (const theme of [...others, dark])
    await test.step(theme.label, async () => {
      await chooseTheme(page, theme.label)
      await expectTheme(page, theme)
      await page.reload()
      await hydrated(page.locator("#content"))
      await expectTheme(page, theme)
    })
})

/* UI SDK renders popups in place, in the top layer, so there is no portal to follow. */
test("a picked theme reaches an open popup", async ({ page }) => {
  const background = (element: Locator) =>
    element.evaluate((node) => getComputedStyle(node).backgroundImage)

  await visit(page, "/components/alert-dialog")
  const inPage = page.getByRole("complementary").locator(".xiv-window")
  const dark = await background(inPage)
  await chooseTheme(page, "Clear Pink")

  const playground = page.locator("[data-playground]")
  await hydrated(playground)
  await playground.getByRole("checkbox", { name: "open" }).click()
  const popup = page.getByRole("alertdialog")
  await expect(popup).toBeVisible()
  await expect.poll(() => background(popup)).not.toBe(dark)
  expect(await background(popup)).toBe(await background(inPage))
})

test("the D key switches between Dark and Light, and the picker follows", async ({
  page,
}) => {
  const theme = (label: Theme["label"]) =>
    THEMES.find((item) => item.label === label)!
  await visit(page, "/")
  const content = page.locator("#content")
  await content.press("d")
  await expectTheme(page, theme("Light"))
  await content.press("d")
  await expectTheme(page, theme("Dark"))

  /* From one of the other six it goes to whichever of the two is unlike it, and stays there. */
  await chooseTheme(page, "Clear Pink")
  await content.press("d")
  await expectTheme(page, theme("Dark"))
  await page.reload()
  await hydrated(content)
  await expectTheme(page, theme("Dark"))
})
