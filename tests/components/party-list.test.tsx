import { ShieldIcon } from "lucide-react"
import { expect, test } from "vitest"

import {
  PartyList,
  PartyListHp,
  PartyListJob,
  PartyListMember,
  PartyListMembers,
  PartyListMp,
  PartyListName,
  PartyListNumber,
  PartyListTitle,
} from "@/registry/allagan/ui/party-list"
import { filled } from "@/tests/support/gauge"
import { renderXiv } from "@/tests/support/render"

/* The figure under the only bar: its large digits, then its small ones. The small zeros are
   shapes, read here as 0. */
function figure(container: Element) {
  const digits = [...container.querySelectorAll("*")].flatMap((element) => {
    if (element.closest("[role=meter]")) return []
    const own = element.matches("svg")
      ? "0"
      : [...element.childNodes]
          .filter((node) => node.nodeType === Node.TEXT_NODE)
          .map((node) => node.textContent)
          .join("")
    const size = parseFloat(getComputedStyle(element).fontSize)
    return Array.from(own, (digit) => ({ digit, size }))
  })
  const largest = Math.max(...digits.map(({ size }) => size))
  const read = (large: boolean) =>
    digits
      .filter(({ size }) => (size === largest) === large)
      .map(({ digit }) => digit)
      .join("")
  return [read(true), read(false)]
}

test("the party is a region named by its title, with a row for each member", async () => {
  const screen = await renderXiv(
    <PartyList aria-labelledby="party">
      <PartyListTitle id="party">Light Party</PartyListTitle>
      <PartyListMembers>
        <PartyListMember number={1}>
          <PartyListName level={50}>Square Enix</PartyListName>
        </PartyListMember>
        <PartyListMember number={2}>
          <PartyListName level={48}>Warrior Light</PartyListName>
        </PartyListMember>
      </PartyListMembers>
    </PartyList>
  )
  const party = screen.getByRole("region", { name: "Light Party" })
  await expect
    .element(party.getByRole("heading", { name: "Light Party" }))
    .toBeVisible()
  const rows = party.getByRole("listitem")
  await expect.element(rows).toHaveLength(2)
  for (const [index, texts] of [
    ["1", "Lv50", "Square Enix"],
    ["2", "Lv48", "Warrior Light"],
  ].entries())
    for (const text of texts)
      await expect
        .element(rows.nth(index).getByText(text, { exact: true }))
        .toBeVisible()
})

test("each member's bars are named after them, even when two share a name", async () => {
  const member = (hp: number) => (
    <PartyListMember>
      <PartyListName>Kain Highwind</PartyListName>
      <PartyListHp value={hp} max={3032} />
      <PartyListMp value={4250} max={10000} />
    </PartyListMember>
  )
  const screen = await renderXiv(
    <ol>
      {member(3032)}
      {member(1516)}
    </ol>
  )
  const hp = screen.getByRole("meter", { name: "Kain Highwind HP" })
  await expect
    .element(hp.nth(0))
    .toHaveAttribute("aria-valuetext", "3,032 of 3,032 HP")
  await expect
    .element(hp.nth(1))
    .toHaveAttribute("aria-valuetext", "1,516 of 3,032 HP")
  const mp = screen.getByRole("meter", { name: "Kain Highwind MP" })
  await expect
    .element(mp.nth(0))
    .toHaveAttribute("aria-valuetext", "4,250 of 10,000 MP")
})

test.each([
  ["knocked out", 0, 4099, 0, "0"],
  ["half", 2050, 4100, 50, "2050"],
  ["full", 4099, 4099, 100, "4099"],
  ["over the maximum", 9000, 4000, 100, "4000"],
  ["below zero", -20, 4000, 0, "0"],
  ["part of a point", 999.6, 1999.6, 50, "1000"],
  ["not a number", NaN, 4000, 0, "0"],
])("HP %s: %d of %d", async (_, value, max, percent, digits) => {
  const screen = await renderXiv(<PartyListHp value={value} max={max} />)
  const meter = screen.getByRole("meter", { name: "HP" })
  await expect.poll(() => filled(meter.element())).toBe(percent)
  expect(figure(screen.container)).toEqual([digits, ""])
  await expect
    .element(meter)
    .toHaveAttribute(
      "aria-valuetext",
      `${Number(digits).toLocaleString("en-US")} of ${Math.round(max).toLocaleString("en-US")} HP`
    )
})

test.each([
  [10000, "100", "00"],
  [4250, "42", "50"],
  [905, "9", "05"],
  [60, "0", "60"],
  [0, "0", "00"],
])("%d MP sets its last two digits small", async (value, big, small) => {
  const screen = await renderXiv(<PartyListMp value={value} max={10000} />)
  expect(figure(screen.container)).toEqual([big, small])
})

test.each([undefined, 0, -5, NaN, Infinity])(
  "with a maximum of %s the figure is said alone",
  async (max) => {
    const screen = await renderXiv(<PartyListHp value={4081.4} max={max} />)
    const meter = screen.getByRole("meter")
    await expect.element(meter).toHaveAttribute("aria-valuetext", "4,081 HP")
    expect(figure(screen.container)).toEqual(["4081", ""])
  }
)

test("a bar takes a name and a reading of your own", async () => {
  const screen = await renderXiv(
    <ol>
      <PartyListMember>
        <PartyListName>Vivi Ornitier</PartyListName>
        <PartyListHp value={25} max={50} aria-label="Shield" />
        <PartyListHp
          value={25}
          max={50}
          id="hp"
          format={{ style: "percent" }}
        />
        <PartyListMp
          value={25}
          max={50}
          getValueLabel={(value) => `${value} left`}
        />
      </PartyListMember>
    </ol>
  )
  await expect
    .element(screen.getByRole("meter", { name: "Shield", exact: true }))
    .toHaveAttribute("aria-valuetext", "25 of 50 HP")
  const hp = screen.getByRole("meter", { name: "Vivi Ornitier HP" })
  await expect.element(hp).toHaveAttribute("aria-valuetext", "50%")
  await expect.element(hp).toHaveAttribute("id", "hp")
  await expect
    .element(screen.getByRole("meter", { name: "Vivi Ornitier MP" }))
    .toHaveAttribute("aria-valuetext", "25 left")
})

test("the figure can be hidden and the 7.x marker shown", async () => {
  const screen = await renderXiv(<PartyListHp value={123} />)
  const { container } = screen
  const marker = () => container.querySelector("[data-slot=party-list-marker]")
  const drawn = screen.getByText("123")
  await expect.element(drawn).toBeVisible()
  /* The bar already says it, so the figure isn't read again. */
  expect(drawn.element().closest("[aria-hidden=true]")).not.toBeNull()
  expect(marker()).toBeNull()
  await screen.rerender(<PartyListHp value={123} hideValue marker />)
  expect(container.textContent).toBe("")
  expect(marker()).toBeVisible()
})

test("without a number or a level neither is drawn, and 0 counts as one", async () => {
  const member = (blank: React.ReactNode) => (
    <ol>
      <PartyListMember number={blank}>
        <PartyListName level={blank}>Leo Firenze</PartyListName>
      </PartyListMember>
    </ol>
  )
  const screen = await renderXiv(member(0))
  const row = screen.getByRole("listitem")
  for (const text of ["0", "Lv0", "Leo Firenze"])
    await expect.element(row.getByText(text, { exact: true })).toBeVisible()
  for (const blank of [undefined, null, false, "", ["", null]]) {
    await screen.rerender(member(blank))
    await expect.element(row).toHaveTextContent("Leo Firenze")
    expect(
      row.element().querySelector("[data-slot=party-list-number]")
    ).toBeNull()
  }
})

test("your own row's number is gold, also on a number placed by hand", async () => {
  const screen = await renderXiv(
    <>
      <ol>
        <PartyListMember number={1} self>
          <PartyListName>Square Enix</PartyListName>
        </PartyListMember>
        <PartyListMember number={2}>
          <PartyListName>Warrior Light</PartyListName>
        </PartyListMember>
      </ol>
      <PartyListNumber self>3</PartyListNumber>
    </>
  )
  const [own, other, placed] = ["1", "2", "3"].map(
    (digit) =>
      getComputedStyle(screen.getByText(digit, { exact: true }).element()).color
  )
  expect(own).not.toBe(other)
  expect(placed).toBe(own)
})

/* How strongly an element is drawn, its parents' opacity included. */
function strength(element: Element | null): number {
  if (!element) return 1
  return (
    Number(getComputedStyle(element).opacity) * strength(element.parentElement)
  )
}

test("the leader's job icon says so, and a member out of range is dimmed and told apart", async () => {
  const screen = await renderXiv(
    <ol>
      <PartyListMember leader>
        <PartyListJob />
        <PartyListName>Square Enix</PartyListName>
      </PartyListMember>
      <PartyListMember outOfRange>
        <PartyListJob>DRG</PartyListJob>
        <PartyListName>Kain Highwind</PartyListName>
      </PartyListMember>
      <PartyListMember outOfRange leader>
        <PartyListJob />
        <PartyListName>Leo Firenze</PartyListName>
      </PartyListMember>
    </ol>
  )
  const [leader, away] = [0, 1].map((row) =>
    screen.getByRole("listitem").nth(row)
  )
  const mark = { name: "Party leader" }
  await expect.element(leader.getByRole("img", mark)).toBeVisible()
  await expect.element(away.getByRole("img", mark)).not.toBeInTheDocument()
  await expect.element(away.getByText("Out of range")).toBeInTheDocument()
  await expect.element(leader.getByText("Out of range")).not.toBeInTheDocument()
  expect(strength(leader.getByText("Square Enix").element())).toBe(1)
  expect(strength(away.getByText("Kain Highwind").element())).toBeLessThan(1)
  expect(strength(away.getByText("DRG").element())).toBeLessThan(1)
  /* The leader's mark stays lit, as in the game. */
  const far = screen.getByRole("listitem").nth(2).getByRole("img", mark)
  expect(strength(far.element())).toBe(1)
})

test("the job icon takes the member's role color, DPS without one, and draws both icon and children", async () => {
  const job = (name: string) => (
    <PartyListJob icon={<ShieldIcon aria-label={`${name} icon`} role="img" />}>
      <span>{name}</span>
    </PartyListJob>
  )
  const screen = await renderXiv(
    <ol>
      <PartyListMember role="tank">{job("PLD")}</PartyListMember>
      <PartyListMember role="healer">{job("WHM")}</PartyListMember>
      <PartyListMember role="dps">{job("DRG")}</PartyListMember>
      <PartyListMember>{job("BLM")}</PartyListMember>
    </ol>
  )
  const [tank, healer, dps, unset] = ["PLD", "WHM", "DRG", "BLM"].map(
    (name) => {
      const label = screen.getByText(name, { exact: true }).element()
      return getComputedStyle(label.parentElement!).backgroundImage
    }
  )
  expect(new Set([tank, healer, dps]).size).toBe(3)
  expect(unset).toBe(dps)
  await expect
    .element(screen.getByRole("img", { name: "PLD icon" }))
    .toBeVisible()
  await expect.element(screen.getByText("PLD")).toBeVisible()
})
