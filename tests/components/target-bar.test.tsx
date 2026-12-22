import { expect, test } from "vitest"

import {
  TargetBar,
  TargetBarArrow,
  TargetBarHeader,
  TargetBarHp,
  TargetBarLevel,
  TargetBarMarker,
  TargetBarName,
  TargetBarPercent,
  TargetBarTarget,
} from "@/registry/allagan/ui/target-bar"
import { filled } from "@/tests/support/gauge"
import { renderXiv } from "@/tests/support/render"

test("each target is a group named by its name, and so is its HP bar", async () => {
  const screen = await renderXiv(
    <TargetBar aria-label="Target">
      <TargetBarTarget>
        <TargetBarHeader>
          <TargetBarLevel>6</TargetBarLevel>
          <TargetBarMarker>A</TargetBarMarker>
          <TargetBarName>Black Eft</TargetBarName>
        </TargetBarHeader>
        <TargetBarHp value={77} />
      </TargetBarTarget>
      <TargetBarArrow />
      <TargetBarTarget
        tone="player"
        variant="target-of-target"
        aria-label="Target of target"
      >
        <TargetBarName>Square Enix</TargetBarName>
        <TargetBarHp value={41.7} />
      </TargetBarTarget>
    </TargetBar>
  )
  const bar = screen.getByRole("group", { name: "Target", exact: true })
  const target = bar.getByRole("group", { name: "Black Eft", exact: true })
  for (const text of ["Lv 6", "A", "Black Eft"])
    await expect.element(target.getByText(text, { exact: true })).toBeVisible()
  await expect
    .element(target.getByRole("meter", { name: "Black Eft HP", exact: true }))
    .toHaveAttribute("aria-valuetext", "77.0%")

  const next = bar.getByRole("group", {
    name: "Target of target Square Enix",
    exact: true,
  })
  await expect
    .element(next.getByRole("meter", { name: "Square Enix HP", exact: true }))
    .toHaveAttribute("aria-valuetext", "41.7%")
})

test("a target can be named by an element or an id of its own", async () => {
  const screen = await renderXiv(
    <>
      <p id="focus">Focus target</p>
      <TargetBarTarget aria-labelledby="focus">
        <TargetBarName>Scylla</TargetBarName>
      </TargetBarTarget>
      <TargetBarTarget id="mine" aria-label="Focus">
        <TargetBarName>Behemoth</TargetBarName>
      </TargetBarTarget>
    </>
  )
  await expect
    .element(screen.getByRole("group", { name: "Focus target", exact: true }))
    .toHaveTextContent("Scylla")
  await expect
    .element(screen.getByRole("group", { name: "Focus Behemoth", exact: true }))
    .toHaveAttribute("id", "mine")
})

test.each([
  ["defeated", 0, 100, 0, "0.0%"],
  ["hurt", 41.7, 100, 42, "41.7%"],
  ["a maximum of its own", 1, 3, 33, "33.3%"],
  ["full", 100, 100, 100, "100.0%"],
  ["past full", 140, 100, 100, "100.0%"],
  ["below zero", -10, 100, 0, "0.0%"],
])("HP %s: %d of %d reads %s%%", async (_, value, max, percent, text) => {
  const screen = await renderXiv(<TargetBarHp value={value} max={max} />)
  const meter = screen.getByRole("meter", { name: "HP" })
  await expect.poll(() => filled(meter.element())).toBe(percent)
  await expect.element(meter).toHaveAttribute("aria-valuetext", text)
})

test("the HP bar takes a name, a format and words of your own", async () => {
  const screen = await renderXiv(
    <TargetBarTarget>
      <TargetBarName>Scylla</TargetBarName>
      <TargetBarHp value={1500} max={3000} aria-label="Barrier" format={{}} />
      <TargetBarHp
        value={1500}
        max={3000}
        id="hp"
        getValueLabel={(value, { max }) => `${value} of ${max}`}
      />
    </TargetBarTarget>
  )
  await expect
    .element(screen.getByRole("meter", { name: "Barrier", exact: true }))
    .toHaveAttribute("aria-valuetext", "1,500")
  const hp = screen.getByRole("meter", { name: "Scylla HP" })
  await expect.element(hp).toHaveAttribute("aria-valuetext", "1500 of 3000")
  await expect.element(hp).toHaveAttribute("id", "hp")
})

test("className on the HP bar can be a function of its state", async () => {
  const screen = await renderXiv(
    <>
      <TargetBarHp aria-label="A" value={1} className="mine" />
      <TargetBarHp
        aria-label="B"
        value={5}
        className={({ percent }) => `at-${percent}`}
      />
    </>
  )
  await expect
    .element(screen.getByRole("meter", { name: "A" }))
    .toHaveClass("mine")
  await expect
    .element(screen.getByRole("meter", { name: "B" }))
    .toHaveClass("at-5")
})

test.each([
  [100, "100.0%"],
  [41.66, "41.7%"],
  [0, "0.0%"],
  [250, "100.0%"],
  [-3, "0.0%"],
  [NaN, "0.0%"],
  [Infinity, "0.0%"],
])("TargetBarPercent prints %d as %s", async (value, text) => {
  const { container } = await renderXiv(<TargetBarPercent value={value} />)
  expect(container.textContent).toBe(text)
})

test.each([
  ["level", TargetBarLevel, "Lv 0"],
  ["letter", TargetBarMarker, "0"],
])(
  "without a %s nothing is drawn, and 0 counts as one",
  async (_, Part, drawn) => {
    const screen = await renderXiv(<Part>{0}</Part>)
    expect(screen.container.textContent).toBe(drawn)
    for (const blank of [undefined, null, false, "", ["", null]]) {
      await screen.rerender(<Part>{blank}</Part>)
      expect(screen.container).toBeEmptyDOMElement()
    }
  }
)

test("the focus target and the target's target are drawn shorter than the target", async () => {
  const screen = await renderXiv(
    <>
      {([undefined, "target", "focus", "target-of-target"] as const).map(
        (variant) => (
          <TargetBarTarget key={String(variant)} variant={variant}>
            <TargetBarHp aria-label={String(variant)} value={50} />
          </TargetBarTarget>
        )
      )}
    </>
  )
  const width = (name: string) =>
    screen.getByRole("meter", { name, exact: true }).element().clientWidth
  expect(width("undefined")).toBe(width("target"))
  expect(width("focus")).toBeLessThan(width("target"))
  expect(width("target-of-target")).toBeLessThan(width("focus"))
})

test("a target's tone colors its texts, its letter's box and its HP", async () => {
  const target = (tone?: "enemy" | "player") => (
    <TargetBarTarget tone={tone}>
      <TargetBarLevel>50</TargetBarLevel>
      <TargetBarPercent value={50} />
      <TargetBarMarker>A</TargetBarMarker>
      <TargetBarName>Scylla</TargetBarName>
      <TargetBarHp value={50} />
    </TargetBarTarget>
  )
  const screen = await renderXiv(target())
  const hp = (part: string) =>
    getComputedStyle(screen.getByRole("meter").element().querySelector(part)!)
      .background
  const paint = () => [
    ...["Lv 50", "50.0%", "Scylla"].map(
      (text) => getComputedStyle(screen.getByText(text).element()).color
    ),
    getComputedStyle(screen.getByText("A", { exact: true }).element())
      .backgroundColor,
    hp("[data-slot=meter-indicator]"),
    /* What a hit leaves behind. */
    hp("[data-gauge-trail] [style]"),
  ]
  const unset = paint()
  await screen.rerender(target("enemy"))
  expect(paint()).toEqual(unset)
  await screen.rerender(target("player"))
  const player = paint()
  /* An enemy's lost HP flashes solid, a player's is a see-through ghost. */
  const solid = (paints: string[]) => !paints.at(-1)!.includes("rgba(160")
  expect([solid(unset), solid(player)]).toEqual([true, false])
  expect(player.filter((color, index) => color === unset[index])).toEqual([])
})
