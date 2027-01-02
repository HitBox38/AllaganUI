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

const theme = (label: Theme["label"]) =>
  THEMES.find((item) => item.label === label)!

test("a saved theme is there before the page's scripts run", async ({
  page,
}) => {
  await page.addInitScript(() => {
    localStorage.setItem("allagan-xiv-theme", "clear-pink")
    localStorage.setItem("theme", "light")
  })
  let release = () => {}
  const held = new Promise<void>((resolve) => (release = resolve))
  await page.route("**/_next/static/**/*.js*", async (route) => {
    await held
    await route.continue()
  })
  await page.goto("/", { waitUntil: "commit" })
  await expect(page.locator("body")).toHaveAttribute(
    "data-xiv-theme",
    "clear-pink"
  )
  await expect(page.locator("html")).toContainClass("light")
  /* The server wrote Dark in the picker, so it stays out of sight until React knows better. */
  const picker = page.getByRole("combobox", { name: "Theme" })
  await expect(picker).toBeVisible()
  await expect(picker.getByText("Dark")).toBeHidden()

  release()
  await hydrated(page.locator("#content"))
  await expectTheme(page, theme("Clear Pink"))
  await expect(picker.getByText("Clear Pink")).toBeVisible()
})

test("a preview opened on its own keeps the saved theme", async ({ page }) => {
  await visit(page, "/components/card")
  await chooseTheme(page, "Clear Green")
  await page.goto("/preview/card")
  await hydrated(page.locator("[data-slot=stage] > *").first())
  await expect(page.locator("body")).toHaveAttribute(
    "data-xiv-theme",
    "clear-green"
  )
})

test("typing a letter outside a field leaves the theme alone", async ({
  page,
}) => {
  await visit(page, "/")
  await chooseTheme(page, "Classic FF")
  await page.locator("#content").press("d")
  await page.reload()
  await hydrated(page.locator("#content"))
  await expectTheme(page, theme("Classic FF"))
})
