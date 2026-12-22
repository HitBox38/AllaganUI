import { afterEach, expect, test, vi } from "vitest"
import { page, userEvent } from "vitest/browser"

import { Button } from "@/registry/allagan/ui/button"
import {
  GilIcon,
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
  ItemTooltipCard,
  ItemTooltipCategory,
  ItemTooltipContent,
  ItemTooltipCrafter,
  ItemTooltipDescription,
  ItemTooltipDetails,
  ItemTooltipHeader,
  ItemTooltipIcon,
  ItemTooltipItemLevel,
  ItemTooltipMateria,
  ItemTooltipMateriaSlot,
  ItemTooltipName,
  ItemTooltipObtainedBadge,
  ItemTooltipRequirement,
  ItemTooltipSection,
  ItemTooltipSectionTitle,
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

afterEach(() => {
  vi.useRealTimers()
})

/* How long the pointer rests on an item before its card opens, in ms. */
async function waitFor(
  props: Partial<React.ComponentProps<typeof ItemTooltip>>
) {
  let entered = 0
  let opened = 0
  await renderXiv(
    <ItemTooltip {...props} onOpenChange={() => (opened = performance.now())}>
      <ItemTooltipTrigger
        render={<Button />}
        onPointerEnter={() => (entered = performance.now())}
      >
        Main Hand
      </ItemTooltipTrigger>
      <ItemTooltipContent>Bronze Spatha</ItemTooltipContent>
    </ItemTooltip>
  )
  await slot.unhover()
  vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "performance"] })
  /* Right after one card closes the next shows without its delay, so time moves on first. */
  vi.advanceTimersByTime(3_600_000)
  await slot.hover()
  vi.advanceTimersByTime(5000)
  /* Vitest also moves a faked clock while it waits, so the wait is read from the clock itself. */
  await expect.element(tooltip).toBeVisible()
  return opened - entered
}

test("the card opens after 0.15 seconds", async () => {
  expect(await waitFor({})).toBe(150)
})

test("the card opens after a delay of your own", async () => {
  expect(await waitFor({ delay: 1000 })).toBe(1000)
})

/*
 * The default is set before the caller's props are spread over it, so an undefined delay, as a
 * wrapper with an optional prop passes, erases it and UI SDK's 0.6 seconds apply. Tooltip and
 * HoverCard keep their defaults.
 */
test("known bug: a delay of undefined waits 0.6 seconds, not 0.15", async () => {
  expect(await waitFor({ delay: undefined })).toBe(600)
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

/* How everything inside a part is drawn. */
const styles = (part: Element) =>
  [...part.querySelectorAll("*")].map((element) => getComputedStyle(element))

test("an icon shows its two dyes and its badge, also 0, only when it has them", async () => {
  const icon = (props: React.ComponentProps<typeof ItemTooltipIcon>) => (
    <ItemTooltipIcon role="img" aria-label="Sword" {...props} />
  )
  const screen = await renderXiv(
    icon({ dyes: ["rgb(255, 0, 0)", "rgb(0, 0, 255)"], badge: 0 })
  )
  const image = screen.getByRole("img", { name: "Sword" })
  const dyes = () =>
    styles(image.element())
      .map((style) => style.backgroundColor)
      .filter((color) => /255, 0, 0|0, 0, 255/.test(color))
  expect(dyes()).toEqual(["rgb(255, 0, 0)", "rgb(0, 0, 255)"])
  await expect.element(image.getByText("0")).toBeVisible()

  await screen.rerender(icon({ badge: "" }))
  expect(dyes()).toEqual([])
  expect(image.element().textContent).toBe("")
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
    <>
      <ItemTooltipStats>
        <ItemTooltipStat label="Physical Damage" value={20} delta="+2" />
        <ItemTooltipStat label="Auto-attack" value={12} delta="-1" worse />
        <ItemTooltipStat label="Delay" value={0} delta={0} />
        <ItemTooltipStat label="Block" value={5} delta="" />
      </ItemTooltipStats>
      <p style={{ color: "var(--xiv-positive)" }}>gain colour</p>
      <p style={{ color: "var(--xiv-negative)" }}>loss colour</p>
    </>
  )
  const stats = [
    ["Physical Damage", "20", "(+2)"],
    ["Auto-attack", "12", "(-1)"],
    ["Delay", "0", "(0)"],
  ]
  for (const [index, [label, value, delta]] of stats.entries()) {
    await expect
      .element(screen.getByRole("term").nth(index))
      .toHaveTextContent(label)
    const stat = screen.getByRole("definition").nth(index)
    expect(stat.element().textContent).toMatch(new RegExp(`^${value}\\b`))
    await expect.element(stat.getByText(delta)).toBeVisible()
  }
  const plain = screen.getByRole("definition").nth(3).element()
  expect(plain.textContent).toBe("5")
  const color = (text: string) =>
    getComputedStyle(screen.getByText(text).element()).color
  expect(color("gain colour")).not.toBe(color("loss colour"))
  expect(color("(+2)")).toBe(color("gain colour"))
  expect(color("(0)")).toBe(color("gain colour"))
  expect(color("(-1)")).toBe(color("loss colour"))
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
  const [, met, unmet] = lines.map((line) => getComputedStyle(line).color)
  expect(unmet).not.toBe(met)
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
    styles(socket)
      .map((style) => style.backgroundImage)
      .filter((image) => image !== "none")
  expect(gem(sockets.nth(0).element())).toEqual([
    expect.stringContaining("rgb(200, 0, 0)"),
  ])
  expect(gem(sockets.nth(1).element())).toEqual([])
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
  for (const text of [
    "Slot: Main Hand",
    "Bronze",
    "Selected Item",
    "Brass",
    "Shift",
    "Hide Comparison",
  ])
    await expect.element(screen.getByText(text, { exact: true })).toBeVisible()
  expect(screen.getByRole("button").elements()).toHaveLength(1)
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
  await expect.element(tooltip).toHaveClass("mine")
  await screen.rerender(card(({ open }) => (open ? "is-open" : "is-shut")))
  await expect.element(tooltip).toHaveClass("is-open")
  /* It is still drawn as the card. */
  await expect.element(tooltip).not.toHaveStyle({ backgroundImage: "none" })
})

test("a card placed in the page shows everything you put in it, under its headings", async () => {
  const screen = await renderXiv(
    <ItemTooltipCard title="card" className="mine">
      <ItemTooltipHeader>
        <ItemTooltipIcon badge={<ItemTooltipObtainedBadge />} />
        <ItemTooltipName>Bronze Spatha</ItemTooltipName>
        <ItemTooltipCategory>Gladiator&apos;s Arm</ItemTooltipCategory>
      </ItemTooltipHeader>
      <ItemTooltipDescription>A plain blade.</ItemTooltipDescription>
      <ItemTooltipSection>
        <ItemTooltipSectionTitle>
          Crafting &amp; Repairs
        </ItemTooltipSectionTitle>
      </ItemTooltipSection>
      <ItemTooltipDetails>
        <p>
          Sells for 12 <GilIcon />
        </p>
      </ItemTooltipDetails>
      <ItemTooltipCrafter>Wedge</ItemTooltipCrafter>
    </ItemTooltipCard>
  )
  const card = screen.getByTitle("card")
  await expect.element(card).toHaveClass("mine")
  await expect
    .element(card.getByRole("heading", { level: 3, name: "Bronze Spatha" }))
    .toBeVisible()
  await expect
    .element(
      card.getByRole("heading", { level: 4, name: "Crafting & Repairs" })
    )
    .toBeVisible()
  for (const text of [
    "Gladiator's Arm",
    "A plain blade.",
    "Sells for 12",
    "Wedge",
  ])
    await expect.element(card.getByText(text)).toBeVisible()
  /* The check and the gil sign are art, and take up room. */
  await expect.element(screen.getByRole("img")).not.toBeInTheDocument()
  const drawn = [...card.element().querySelectorAll("svg")]
  expect(drawn).toHaveLength(2)
  for (const icon of drawn) expect(icon).toBeVisible()
})
