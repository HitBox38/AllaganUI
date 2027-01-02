import { registryEntries } from "@/app/_registry/entries"

import { expect, test, visit } from "./fixtures"

test("finds an item by another name and opens it", async ({ page }) => {
  await visit(page, "/components")
  const field = page.getByRole("searchbox", { name: "Search components" })
  await field.fill("modal")
  const results = page.getByRole("region", { name: 'Results for "modal"' })
  await expect(results.getByRole("heading", { level: 3 }).first()).toHaveText(
    "Dialog"
  )
  await expect(results.getByRole("link", { name: "Hotbar" })).toHaveCount(0)

  /* The search is in the address, so it can be shared. */
  await expect(page).toHaveURL("/components?q=modal")
  await visit(page, "/components?q=modal")
  await expect(field).toHaveValue("modal")
  await expect(results).toBeVisible()

  await field.press("Enter")
  await expect(page).toHaveURL("/components/dialog")
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Dialog")
})

test("says when nothing matches and starts over", async ({ page }) => {
  await visit(page, "/components")
  await page
    .getByRole("searchbox", { name: "Search components" })
    .fill("no such thing")
  const nothing = page.getByRole("region", {
    name: 'Nothing matches "no such thing"',
  })
  await expect(nothing).toBeVisible()
  await expect(page.getByText("No matches")).toBeVisible()

  await page.getByRole("button", { name: "Clear search" }).click()
  await expect(nothing).toBeHidden()
  await expect(
    page.getByRole("main").getByRole("heading", { level: 3 })
  ).toHaveCount(registryEntries.length)
})

test("shows one group", async ({ page }) => {
  await visit(page, "/components")
  const main = page.getByRole("main")
  await main
    .getByRole("group", { name: "Show" })
    .getByRole("button", { name: "HUD" })
    .click()
  await expect(main.getByRole("region", { name: "HUD" })).toBeVisible()
  await expect(main.getByRole("region", { name: "Controls" })).toHaveCount(0)
  await expect(main.getByRole("heading", { level: 3 })).toHaveText(
    registryEntries
      .filter(({ group }) => group === "hud")
      .map(({ title }) => title)
  )
})

test("the tray counts what is picked", async ({ page }) => {
  await visit(page, "/components")
  const tray = page.getByRole("region", { name: "Install command" })
  for (const [index, title] of ["Window", "Gauge", "Button"].entries()) {
    await page
      .getByRole("checkbox", { name: `Add ${title} to the install command` })
      .click()
    await expect(tray.getByText(`${index + 1} selected`)).toBeVisible()
  }
})
