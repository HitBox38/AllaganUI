import { expect, test } from "vitest"

import {
  ParameterBar,
  ParameterBars,
  ParameterBarsExp,
  ParameterBarsTag,
} from "@/registry/allagan/ui/parameter-bars"
import { filled } from "@/tests/support/gauge"
import { renderXiv } from "@/tests/support/render"

test("HP and MP stand in a named group, each a meter with its figure", async () => {
  const screen = await renderXiv(
    <ParameterBars aria-label="Lancer">
      <ParameterBarsTag>ALL</ParameterBarsTag>
      <ParameterBar value={72} max={144} />
      <ParameterBar kind="mp" value={10000} max={10000} />
    </ParameterBars>
  )
  const group = screen.getByRole("group", { name: "Lancer" })
  await expect.element(group.getByText("ALL")).toBeVisible()
  const hp = group.getByRole("meter", { name: "HP" })
  await expect.element(hp).toHaveAttribute("aria-valuetext", "72 of 144 HP")
  await expect.element(hp.getByText("72", { exact: true })).toBeVisible()
  expect(filled(hp.element())).toBe(50)
  const mp = group.getByRole("meter", { name: "MP" })
  await expect
    .element(mp)
    .toHaveAttribute("aria-valuetext", "10,000 of 10,000 MP")
  /* The game draws the figure without a comma. */
  await expect.element(mp.getByText("10000", { exact: true })).toBeVisible()
  expect(hp.element().getBoundingClientRect().right).toBeLessThan(
    mp.element().getBoundingClientRect().left
  )
})

test.each([
  ["gp", "GP", "952 of 952 GP"],
  ["cp", "CP", "952 of 952 CP"],
] as const)("a %s bar is named and read in %s", async (kind, name, spoken) => {
  const screen = await renderXiv(
    <ParameterBar kind={kind} value={952} max={952} />
  )
  await expect
    .element(screen.getByRole("meter", { name }))
    .toHaveAttribute("aria-valuetext", spoken)
})

test.each<[string, number, number | undefined, number, string, string]>([
  ["none left", 0, 144, 0, "0", "0 of 144 HP"],
  ["more than the maximum", 200, 144, 100, "144", "144 of 144 HP"],
  ["below zero", -5, 144, 0, "0", "0 of 144 HP"],
  ["a fraction", 71.6, 143.6, 50, "72", "72 of 144 HP"],
  ["not a number", NaN, 144, 0, "0", "0 of 144 HP"],
  ["no maximum", 40, undefined, 40, "40", "40 HP"],
  ["a maximum of zero", 40, 0, 40, "40", "40 HP"],
  ["an endless maximum", 40, Infinity, 40, "40", "40 HP"],
])("%s: %d of %s", async (_, value, max, percent, figure, spoken) => {
  const screen = await renderXiv(<ParameterBar value={value} max={max} />)
  const meter = screen.getByRole("meter", { name: "HP" })
  await expect.element(meter).toHaveAttribute("aria-valuetext", spoken)
  await expect.element(meter.getByText(figure, { exact: true })).toBeVisible()
  await expect.poll(() => filled(meter.element())).toBe(percent)
})

test("known bug: a maximum under one half counts as zero", async () => {
  /* A maximum is meant to be a whole number above zero, or none at all, but it is
     rounded after the check for zero, so the bar reads 0 of 0 whatever its value. */
  const screen = await renderXiv(
    <>
      <ParameterBar value={5} max={0.4} />
      <ParameterBarsExp value={5} max={0.4} />
    </>
  )
  await expect
    .element(screen.getByRole("meter", { name: "HP" }))
    .toHaveAttribute("aria-valuetext", "0 of 0 HP")
  await expect.element(screen.getByText("EXP 0/0")).toBeVisible()
})

test("format or getValueLabel says the value another way, and the figure stays", async () => {
  const screen = await renderXiv(
    <>
      <ParameterBar value={36} max={144} format={{ style: "percent" }} />
      <ParameterBar
        kind="mp"
        value={36}
        max={144}
        format={{ style: "percent" }}
        getValueLabel={(value) => `${value} left`}
      />
      <ParameterBarsExp value={36} max={144} format={{ style: "percent" }} />
    </>
  )
  const hp = screen.getByRole("meter", { name: "HP" })
  await expect.element(hp).toHaveAttribute("aria-valuetext", "25%")
  await expect.element(hp.getByText("36")).toBeVisible()
  await expect
    .element(screen.getByRole("meter", { name: "MP" }))
    .toHaveAttribute("aria-valuetext", "36 left")
  await expect
    .element(screen.getByRole("meter", { name: "EXP" }))
    .toHaveAttribute("aria-valuetext", "25%")
})

test.each<[string, number, number | undefined, number, string, string]>([
  ["part way", 485, 1940, 25, "485", "1,940"],
  ["past the end", 5000, 1940, 100, "1,940", "1,940"],
  ["below zero", -5, 1940, 0, "0", "1,940"],
  ["not a number", NaN, 1940, 0, "0", "1,940"],
  ["no maximum", 5, undefined, 5, "5", "100"],
  ["a maximum of zero", 5, 0, 5, "5", "100"],
])("EXP, %s: %d of %s", async (_, value, max, percent, earned, needed) => {
  const screen = await renderXiv(<ParameterBarsExp value={value} max={max} />)
  const meter = screen.getByRole("meter", { name: "EXP" })
  await expect
    .element(meter)
    .toHaveAttribute("aria-valuetext", `${earned} of ${needed}`)
  await expect
    .element(screen.getByText(`EXP ${earned}/${needed}`, { exact: true }))
    .toBeVisible()
  await expect.poll(() => filled(meter.element())).toBe(percent)
})

test("at the level cap the EXP bar is empty, whatever its value and format", async () => {
  const screen = await renderXiv(
    <ParameterBarsExp
      value={500}
      max={1940}
      capped
      format={{ style: "percent" }}
    />
  )
  const meter = screen.getByRole("meter", { name: "EXP" })
  await expect.element(meter).toHaveAttribute("aria-valuetext", "Level cap")
  await expect.element(screen.getByText("EXP -/-")).toBeVisible()
  expect(filled(meter.element())).toBe(0)
})

test("the EXP row shows the job, the level and the rested moon only when given", async () => {
  const row = (
    props: Partial<React.ComponentProps<typeof ParameterBarsExp>>
  ) => <ParameterBarsExp value={0} max={10} {...props} />
  const screen = await renderXiv(row({ job: "LNC", level: 6, rested: true }))
  const moon = screen.getByRole("img", { name: "Rested EXP bonus" })
  const text = (start: string) => screen.getByText(new RegExp(`^${start}`))
  for (const shown of ["LNC", "Lv6", "EXP 0/10"])
    await expect.element(text(shown)).toBeVisible()
  await expect.element(moon).toBeVisible()
  await screen.rerender(row({ level: 0 }))
  await expect.element(text("Lv0")).toBeVisible()
  await expect.element(text("LNC")).not.toBeInTheDocument()
  await expect.element(moon).not.toBeInTheDocument()
  await screen.rerender(row({ job: "MIN", level: "" }))
  await expect.element(text("MIN")).toBeVisible()
  await expect.element(screen.getByText(/Lv/)).not.toBeInTheDocument()
})

test("the tag draws the gold hilt, your own icon, or none", async () => {
  const tag = (icon?: React.ReactElement | null) => (
    <ParameterBarsTag icon={icon}>ALL</ParameterBarsTag>
  )
  const screen = await renderXiv(tag())
  const hilt = () =>
    screen.container.querySelector("[data-slot=parameter-bars-emblem]")
  expect(hilt()).toBeVisible()
  await screen.rerender(tag(<svg data-testid="mine" />))
  await expect.element(screen.getByTestId("mine")).toBeInTheDocument()
  expect(hilt()).toBeNull()
  await screen.rerender(tag(null))
  expect(screen.container.querySelector("svg")).toBeNull()
  await expect.element(screen.getByText("ALL")).toBeVisible()
})

test("each kind paints a fill and a trail of its own, HP's by default", async () => {
  const screen = await renderXiv(
    <>
      {([undefined, "hp", "mp", "gp", "cp"] as const).map((kind) => (
        <ParameterBar
          key={String(kind)}
          aria-label={String(kind)}
          kind={kind}
          value={5}
          max={10}
        />
      ))}
      <ParameterBarsExp value={5} max={10} />
    </>
  )
  const paint = (name: string, part: string) =>
    getComputedStyle(
      screen.getByRole("meter", { name }).element().querySelector(part)!
    ).backgroundImage
  for (const part of [
    "[data-slot=meter-indicator]",
    "[data-gauge-trail] [style]",
  ]) {
    const [hp, ...others] = ["hp", "mp", "gp", "cp"].map((kind) =>
      paint(kind, part)
    )
    expect(new Set([hp, ...others]).size).toBe(4)
    expect(paint("undefined", part)).toBe(hp)
  }
})

test("className and style can be functions of the value", async () => {
  const screen = await renderXiv(
    <>
      <ParameterBar
        value={1}
        max={4}
        className={({ percent }) => `at-${percent}`}
        style={({ percent }) => ({ opacity: percent / 100 })}
        trackClassName="my-track"
        indicatorClassName="my-fill"
      />
      <ParameterBar kind="mp" value={1} className="mine" style={{ order: 2 }} />
      <ParameterBarsExp value={1} className="row" data-testid="exp" />
    </>
  )
  const hp = screen.getByRole("meter", { name: "HP" })
  await expect.element(hp).toHaveClass("at-25")
  await expect.element(hp).toHaveStyle({ opacity: "0.25" })
  /* The style is added to the kind's colours, not put in their place. */
  const fill = hp.element().querySelector(".my-track .my-fill")!
  expect(getComputedStyle(fill).backgroundImage).toContain("linear-gradient")
  const mp = screen.getByRole("meter", { name: "MP" })
  await expect.element(mp).toHaveClass("mine")
  await expect.element(mp).toHaveStyle({ order: "2" })
  /* On the EXP row className is the row's, other props the meter's. */
  const exp = screen.getByRole("meter", { name: "EXP" })
  await expect.element(exp).toHaveAttribute("data-testid", "exp")
  expect(exp.element().closest(".row")).not.toBe(exp.element())
  expect(exp.element().closest(".row")).toBeVisible()
})
