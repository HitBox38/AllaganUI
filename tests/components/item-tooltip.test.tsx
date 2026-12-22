import { expect, test } from "vitest"
import { page, userEvent } from "vitest/browser"

import { Button } from "@/registry/allagan/ui/button"
import {
  HighQualityIcon,
  ItemComparison,
  ItemComparisonArrow,
  ItemComparisonFooter,
  ItemComparisonHint,
  ItemComparisonPane,
  ItemComparisonPanes,
  ItemTooltip,
  ItemTooltipBonus,
  ItemTooltipBonuses,
  ItemTooltipContent,
  ItemTooltipIcon,
  ItemTooltipItemLevel,
  ItemTooltipMateria,
  ItemTooltipMateriaSlot,
  ItemTooltipName,
  ItemTooltipRequirement,
  ItemTooltipStat,
  ItemTooltipStats,
  ItemTooltipTrigger,
} from "@/registry/allagan/ui/item-tooltip"
import { renderXiv } from "@/tests/support/render"

/* The first Tab enters the page, on Off Hand; the second is the page's own and reaches the slot. */
function Sword({ disabled }: { disabled?: boolean }) {
  return (
    <div style={{ padding: 40 }}>
      <Button>Off Hand</Button>
      <ItemTooltip disabled={disabled}>
        <ItemTooltipTrigger render={<Button />}>Main Hand</ItemTooltipTrigger>
        <ItemTooltipContent>
          <ItemTooltipName>Bronze Spatha</ItemTooltipName>
        </ItemTooltipContent>
      </ItemTooltip>
    </div>
  )
}

const slot = page.getByRole("button", { name: "Main Hand" })
const tooltip = page.getByRole("tooltip")

test("pointing at an item opens its card to the right, and leaving closes it", async () => {
  await renderXiv(<Sword />)
  await expect.element(tooltip).not.toBeInTheDocument()
  await slot.hover()
  await expect.element(tooltip).toBeVisible()
  await expect.element(tooltip).toHaveTextContent("Bronze Spatha")
  await expect.element(slot).toHaveAccessibleDescription("Bronze Spatha")
  const item = slot.element().getBoundingClientRect()
  /* The page's edge would push the card away, hence the padding round the slot. */
  const card = tooltip.element().getBoundingClientRect()
  expect(card.left - item.right).toBeCloseTo(6, 0)
  expect(card.top).toBeCloseTo(item.top, 0)
  await slot.unhover()
  await expect.element(tooltip).not.toBeInTheDocument()
})

test("focus opens it, and Escape closes it without moving focus", async () => {
  await renderXiv(<Sword />)
  await userEvent.tab()
  await userEvent.tab()
  await expect.element(slot).toHaveFocus()
  await expect.element(tooltip).toBeVisible()
  await userEvent.keyboard("{Escape}")
  await expect.element(tooltip).not.toBeInTheDocument()
  await expect.element(slot).toHaveFocus()
})

test("a disabled tooltip stays shut", async () => {
  await renderXiv(<Sword disabled />)
  await userEvent.tab()
  await userEvent.tab()
  await expect.element(slot).toHaveFocus()
  await expect.element(tooltip).not.toBeInTheDocument()
})

test("an icon shows its two dyes and its badge, also 0, only when it has them", async () => {
  const icon = (props: React.ComponentProps<typeof ItemTooltipIcon>) => (
    <ItemTooltipIcon role="img" aria-label="Sword" {...props} />
  )
  const screen = await renderXiv(
    icon({ dyes: ["rgb(255, 0, 0)", "rgb(0, 0, 255)"], badge: 0 })
  )
  const image = screen.getByRole("img", { name: "Sword" })
  const dyes = () =>
    [...image.element().querySelectorAll<HTMLElement>("[style]")].map(
      (bar) => getComputedStyle(bar).backgroundColor
    )
  expect(dyes()).toEqual(["rgb(255, 0, 0)", "rgb(0, 0, 255)"])
  await expect.element(image).toHaveTextContent("0")

  await screen.rerender(icon({ badge: "" }))
  expect(dyes()).toEqual([])
  /* Only the art's frame is left. */
  expect(image.element().childElementCount).toBe(1)
})

test("the high quality mark is read out only when it has a label", async () => {
  const screen = await renderXiv(<HighQualityIcon label="HQ" />)
  await expect
    .element(screen.getByRole("img", { name: "HQ" }))
    .toBeInTheDocument()
  await screen.rerender(<HighQualityIcon />)
  await expect.element(screen.getByRole("img")).not.toBeInTheDocument()
})

test("a stat pairs its label with its value, and marks a gain or a loss", async () => {
  const screen = await renderXiv(
    <ItemTooltipStats>
      <ItemTooltipStat label="Physical Damage" value={20} delta="+2" />
      <ItemTooltipStat label="Auto-attack" value={12} delta="-1" worse />
      <ItemTooltipStat label="Delay" value={0} delta={0} />
      <ItemTooltipStat label="Block" value={5} delta="" />
    </ItemTooltipStats>
  )
  const terms = screen.getByRole("term").elements()
  expect(terms.map((term) => term.textContent)).toEqual([
    "Physical Damage",
    "Auto-attack",
    "Delay",
    "Block",
  ])
  const values = screen.getByRole("definition").elements()
  expect(values.map((value) => value.textContent)).toEqual([
    "20(+2)",
    "12(-1)",
    "0(0)",
    "5",
  ])
  const color = (text: string) =>
    getComputedStyle(screen.getByText(text).element()).color
  expect(color("(+2)")).toBe(color("(0)"))
  expect(color("(-1)")).not.toBe(color("(+2)"))
})

test("the card says the item level, and which requirement you don't meet", async () => {
  const screen = await renderXiv(
    <>
      <ItemTooltipItemLevel>13</ItemTooltipItemLevel>
      <ItemTooltipRequirement>GLA PLD</ItemTooltipRequirement>
      <ItemTooltipRequirement unmet>Lv. 15</ItemTooltipRequirement>
    </>
  )
  const lines = screen.getByRole("paragraph").elements()
  expect(lines.map((line) => line.textContent)).toEqual([
    "Item Level 13",
    "GLA PLD",
    "Lv. 15 (not met)",
  ])
})

test("bonuses and materia are lists, and an open socket is marked empty", async () => {
  const screen = await renderXiv(
    <>
      <ItemTooltipBonuses aria-label="Bonuses">
        <ItemTooltipBonus>Strength +2</ItemTooltipBonus>
      </ItemTooltipBonuses>
      <ItemTooltipMateria aria-label="Materia">
        <ItemTooltipMateriaSlot color="rgb(200, 0, 0)">
          Savage Aim
        </ItemTooltipMateriaSlot>
        <ItemTooltipMateriaSlot aria-label="Empty materia slot" />
      </ItemTooltipMateria>
    </>
  )
  await expect
    .element(
      screen.getByRole("list", { name: "Bonuses" }).getByRole("listitem")
    )
    .toHaveTextContent("Strength +2")
  const sockets = screen
    .getByRole("list", { name: "Materia" })
    .getByRole("listitem")
  await expect.element(sockets.nth(0)).toHaveTextContent("Savage Aim")
  await expect.element(sockets.nth(0)).not.toHaveAttribute("data-empty")
  await expect.element(sockets.nth(1)).toHaveAttribute("data-empty")
  const gem = (socket: Element) =>
    getComputedStyle(socket.firstElementChild!).backgroundImage
  expect(gem(sockets.nth(0).element())).toContain("rgb(200, 0, 0)")
  expect(gem(sockets.nth(1).element())).toBe("none")
})

const comparison = (props?: React.ComponentProps<typeof ItemComparison>) => (
  <ItemComparison {...props}>
    <ItemComparisonPanes>
      <ItemComparisonPane label="Slot: Main Hand">Bronze</ItemComparisonPane>
      <ItemComparisonArrow />
      <ItemComparisonPane label="Selected Item">Brass</ItemComparisonPane>
    </ItemComparisonPanes>
    <ItemComparisonFooter>
      <ItemComparisonHint keys="Shift">Hide Comparison</ItemComparisonHint>
      <Button>Close</Button>
    </ItemComparisonFooter>
  </ItemComparison>
)

test("the comparison window has a title, captioned panes and no cross", async () => {
  const screen = await renderXiv(comparison())
  await expect
    .element(screen.getByRole("heading"))
    .toHaveTextContent("Item Comparison")
  const captions = screen.getByRole("paragraph").elements()
  expect(captions.map((line) => line.textContent)).toEqual([
    "Slot: Main Hand",
    "Selected Item",
    "ShiftHide Comparison",
  ])
  expect(screen.getByRole("button").elements()).toHaveLength(1)
  expect(screen.getByText("Shift").element().tagName).toBe("KBD")
  await screen.rerender(comparison({ title: "Compare" }))
  await expect.element(screen.getByRole("heading")).toHaveTextContent("Compare")
})

test("the key hint sits right of Close in a wide window, and above it in a narrow one", async () => {
  const screen = await renderXiv(comparison())
  const places = () => {
    const box = (text: string) =>
      screen.getByText(text).element().getBoundingClientRect()
    return { hint: box("Hide Comparison"), close: box("Close") }
  }
  const wide = places()
  expect(wide.hint.left).toBeGreaterThan(wide.close.right)
  await screen.rerender(comparison({ style: { width: 400 } }))
  const narrow = places()
  expect(narrow.hint.bottom).toBeLessThanOrEqual(narrow.close.top)
})

test("the card takes className as a string or a function of its state", async () => {
  const card = (
    className: React.ComponentProps<typeof ItemTooltipContent>["className"]
  ) => (
    <ItemTooltip defaultOpen>
      <ItemTooltipTrigger render={<Button />}>Main Hand</ItemTooltipTrigger>
      <ItemTooltipContent className={className}>Sword</ItemTooltipContent>
    </ItemTooltip>
  )
  const screen = await renderXiv(card("mine"))
  await expect.element(tooltip).toHaveClass("mine", "isolate")
  await screen.rerender(card(({ open }) => (open ? "is-open" : "is-shut")))
  await expect.element(tooltip).toHaveClass("is-open", "isolate")
})
