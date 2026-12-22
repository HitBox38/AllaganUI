import * as React from "react"
import { expect, test, vi } from "vitest"
import { page, userEvent } from "vitest/browser"

import {
  Currency,
  CurrencyAmount,
  CurrencyCategories,
  CurrencyCategory,
  CurrencyGil,
  CurrencyHeading,
  CurrencyItem,
  CurrencyPanel,
  CurrencySection,
  CurrencySectionNote,
  CurrencySectionTitle,
} from "@/registry/allagan/ui/currency"
import { renderXiv } from "@/tests/support/render"

type Props = {
  value?: string
  disabled?: string
  onValueChange?: (value: string | null) => void
}

const NAMES = ["Common", "Battle", "Crafting"]

function Example({ value, disabled, onValueChange }: Props) {
  return (
    <Currency
      {...(value ? { value } : { defaultValue: "Common" })}
      onValueChange={(next) => onValueChange?.(next)}
    >
      <CurrencyCategories>
        {NAMES.map((name) => (
          <CurrencyCategory
            key={name}
            value={name}
            aria-label={name}
            disabled={name === disabled}
          />
        ))}
      </CurrencyCategories>
      {NAMES.map((name) => (
        <CurrencyPanel key={name} value={name}>
          <CurrencyHeading>{name}</CurrencyHeading>
        </CurrencyPanel>
      ))}
    </Currency>
  )
}

const tab = (name: string) => page.getByRole("tab", { name })
const panel = (name: string) => page.getByRole("tabpanel", { name })

/* The one open category: its tab, its page and that page's heading. */
async function expectOpen(name: string) {
  await expect.element(tab(name)).toHaveAttribute("aria-selected", "true")
  await expect.element(page.getByRole("tabpanel")).toHaveLength(1)
  await expect
    .element(panel(name).getByRole("heading", { name, level: 3 }))
    .toBeVisible()
}

test("a category's icon opens its page and reports it", async () => {
  const onValueChange = vi.fn()
  await renderXiv(<Example onValueChange={onValueChange} />)
  await expect
    .element(page.getByRole("tablist", { name: "Currency categories" }))
    .toBeVisible()
  await expectOpen("Common")
  await tab("Battle").click()
  await expectOpen("Battle")
  expect(onValueChange.mock.calls).toEqual([["Battle"]])
})

test("arrow keys, Home and End move between categories, and Tab goes on to the page", async () => {
  await renderXiv(<Example />)
  await tab("Common").click()
  for (const [key, name] of [
    ["{ArrowRight}", "Battle"],
    ["{End}", "Crafting"],
    ["{ArrowRight}", "Common"],
    ["{ArrowLeft}", "Crafting"],
    ["{Home}", "Common"],
  ]) {
    await userEvent.keyboard(key)
    await expect.element(tab(name)).toHaveFocus()
    await expectOpen(name)
  }
  await userEvent.tab()
  await expect.element(panel("Common")).toHaveFocus()
})

test("a disabled category can be reached but not opened", async () => {
  const onValueChange = vi.fn()
  await renderXiv(<Example disabled="Battle" onValueChange={onValueChange} />)
  const battle = tab("Battle")
  await expect.element(battle).toHaveAttribute("aria-disabled", "true")
  await battle.click({ force: true })
  await tab("Common").click()
  await userEvent.keyboard("{ArrowRight}")
  await expect.element(battle).toHaveFocus()
  await userEvent.keyboard("{Enter}")
  await userEvent.keyboard(" ")
  await expectOpen("Common")
  expect(onValueChange).not.toHaveBeenCalled()
})

test("a controlled window shows its prop and only asks to change", async () => {
  const onValueChange = vi.fn()
  const ui = (value: string) => (
    <Example value={value} onValueChange={onValueChange} />
  )
  const screen = await renderXiv(ui("Battle"))
  await tab("Crafting").click()
  await expect.poll(() => onValueChange.mock.calls).toEqual([["Crafting"]])
  await expectOpen("Battle")
  await screen.rerender(ui("Crafting"))
  await expectOpen("Crafting")
})

test("a badge is drawn over the icon, 0 too, and nothing for an empty one", async () => {
  const ui = (badge: React.ReactNode) => (
    <Currency>
      <CurrencyCategories aria-label="Categories">
        <CurrencyCategory
          value="allied"
          aria-label="Allied Societies"
          badge={badge}
        >
          {({ selected }) => (selected ? "open" : "closed")}
        </CurrencyCategory>
      </CurrencyCategories>
      <CurrencyPanel value="allied">Tribes</CurrencyPanel>
    </Currency>
  )
  const screen = await renderXiv(ui("1"))
  const allied = tab("Allied Societies")
  await expect.element(allied.getByText("1", { exact: true })).toBeVisible()
  await screen.rerender(ui(0))
  await expect.element(allied.getByText("0", { exact: true })).toBeVisible()
  for (const blank of [undefined, null, false, "", ["", null]]) {
    await screen.rerender(ui(blank))
    await expect.element(allied).toHaveTextContent("open")
  }
  await expect
    .element(page.getByRole("tablist", { name: "Categories", exact: true }))
    .toBeVisible()
})

test("a section pairs each currency's labels with its amounts", async () => {
  const screen = await renderXiv(
    <CurrencySection aria-label="Tomestones">
      <CurrencySectionTitle>Allagan Tomestones</CurrencySectionTitle>
      <CurrencySectionNote>Reset in 128h 57m</CurrencySectionNote>
      <CurrencyItem>
        <CurrencyAmount label="Total">450/2,000</CurrencyAmount>
        <CurrencyAmount label="This Week">{0}</CurrencyAmount>
      </CurrencyItem>
    </CurrencySection>
  )
  const section = screen.getByRole("region", { name: "Tomestones" })
  await expect
    .element(
      section.getByRole("heading", { name: "Allagan Tomestones", level: 4 })
    )
    .toBeVisible()
  await expect.element(section.getByText("Reset in 128h 57m")).toBeVisible()
  const read = (role: "term" | "definition") =>
    section
      .getByRole(role)
      .elements()
      .map((element) => element.textContent)
  expect(read("term")).toEqual(["Total", "This Week"])
  expect(read("definition")).toEqual(["450/2,000", "0"])
})

test("the gil count names its unit, and two coins share no gradient", async () => {
  const screen = await renderXiv(
    <>
      <CurrencyGil data-testid="purse">460,030</CurrencyGil>
      <CurrencyGil data-testid="purse">{0}</CurrencyGil>
    </>
  )
  const { container } = screen
  const purse = screen.getByTestId("purse")
  for (const [index, amount] of ["460,030", "0"].entries()) {
    const count = purse.nth(index)
    await expect.element(count.getByText(amount, { exact: true })).toBeVisible()
    await expect.element(count.getByText("gil")).toBeInTheDocument()
  }
  const counts = purse.elements()
  const ids = Array.from(
    container.querySelectorAll("radialGradient"),
    ({ id }) => id
  )
  expect(new Set(ids).size).toBe(2)
  for (const [index, id] of ids.entries())
    expect(counts[index].innerHTML).toContain(`url(#${id})`)
})

test("className on each part can be a function of its state", async () => {
  await renderXiv(
    <Currency defaultValue="a" className={() => "root"} data-testid="root">
      <CurrencyCategories className={() => "list"}>
        <CurrencyCategory
          value="a"
          aria-label="A"
          className={({ selected }) => (selected ? "is-open" : "is-closed")}
        />
        <CurrencyCategory value="b" aria-label="B" className="mine" />
      </CurrencyCategories>
      <CurrencyPanel value="a" className={() => "panel"}>
        Gil
      </CurrencyPanel>
    </Currency>
  )
  await expect.element(page.getByTestId("root")).toHaveClass("root")
  await expect.element(page.getByRole("tablist")).toHaveClass("list")
  await expect.element(tab("A")).toHaveClass("is-open")
  await expect.element(tab("B")).toHaveClass("mine")
  await expect.element(page.getByRole("tabpanel")).toHaveClass("panel")
})
