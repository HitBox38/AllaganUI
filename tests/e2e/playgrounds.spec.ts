import { expect, hydrated, test, visit } from "./fixtures"

test("the checkbox and its State window follow each other", async ({
  page,
}) => {
  await visit(page, "/components/checkbox")
  const playground = page.locator("[data-playground]")
  await hydrated(playground)
  const item = playground.getByRole("checkbox", {
    name: "Enable action change.",
  })
  const state = playground.getByRole("combobox", { name: "checked" })
  await expect(item).toBeChecked()
  await expect(state).toHaveText("true")

  await state.click()
  await page.getByRole("option", { name: "false" }).click()
  await expect(item).not.toBeChecked()

  await item.click()
  await expect(item).toBeChecked()
  await expect(state).toHaveText("true")

  await playground.getByRole("checkbox", { name: "disabled" }).click()
  await expect(item).toBeDisabled()
})

test.describe("with motion", () => {
  test.use({ contextOptions: { reducedMotion: "no-preference" } })

  test("the talk window types a line out", async ({ page }) => {
    const line = "The crystal has called you here, adventurer. "
      .repeat(4)
      .trim()
    await page.clock.install()
    await visit(page, "/components/talk-window")
    const playground = page.locator("[data-playground]")
    await hydrated(playground)
    await playground.getByRole("textbox", { name: "Prompt / line" }).fill(line)
    await playground.getByRole("combobox", { name: "View" }).click()
    const dialogue = page.getByRole("option", { name: "Dialogue box" })
    await expect(dialogue).toBeVisible()

    /* From here the page's time only moves when told to, so half a line stays half a line. */
    await page.clock.pauseAt(await page.evaluate(() => Date.now() + 1000))
    await dialogue.click()
    const text = playground.locator("[data-slot=talk-window-text]")
    await expect(text).toHaveAttribute("data-typing")
    await page.clock.runFor(1000)

    /* The whole line is always in the page; what isn't typed yet is there but invisible. */
    const typed = await text
      .locator("[aria-hidden=true]")
      .evaluate((animated) => {
        const copy = animated.cloneNode(true) as Element
        copy.querySelectorAll(".invisible").forEach((rest) => rest.remove())
        return copy.textContent
      })
    /* It types 50 characters a second. */
    expect(typed.length).toBeGreaterThanOrEqual(45)
    expect(typed.length).toBeLessThanOrEqual(55)
    expect(line.startsWith(typed)).toBe(true)
    await expect(text.getByText(line).first()).toHaveCSS("opacity", "0")

    await page.clock.runFor(10_000)
    await expect(text).not.toHaveAttribute("data-typing")
    await expect(text).toHaveText(line)
    await expect(text.getByText(line)).toHaveCSS("opacity", "1")
  })
})
