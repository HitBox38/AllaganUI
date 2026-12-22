import { afterEach, expect, test } from "vitest"
import { cdp } from "vitest/browser"

import { LimitBreak, LimitBreakLabel } from "@/registry/allagan/ui/limit-break"
import { renderXiv } from "@/tests/support/render"

/* The harness asks for reduced motion and no forced colours; a test can ask for either. */
const prefer = ({ motion = "reduce", colours = "none" } = {}) =>
  cdp().send("Emulation.setEmulatedMedia", {
    features: [
      { name: "prefers-reduced-motion", value: motion },
      { name: "forced-colors", value: colours },
    ],
  })

afterEach(() => prefer())

type Props = React.ComponentProps<typeof LimitBreak>

/* How full each bar is drawn, in percent. */
function bars(meter: Element) {
  return [...meter.querySelectorAll("[data-slot=limit-break-bar]")].map(
    (bar) => {
      const fill = bar.querySelector<HTMLElement>("[style*=width]")!
      return Math.round(
        (fill.offsetWidth / fill.parentElement!.clientWidth) * 100
      )
    }
  )
}

test("the gauge is a meter named by its label", async () => {
  const screen = await renderXiv(
    <LimitBreak value={1.5} bars={3}>
      <LimitBreakLabel>Limit Break</LimitBreakLabel>
    </LimitBreak>
  )
  const meter = screen.getByRole("meter", { name: "Limit Break" })
  await expect.element(meter).toHaveAttribute("aria-valuenow", "1.5")
  await expect.element(meter).toHaveAttribute("aria-valuemin", "0")
  await expect.element(meter).toHaveAttribute("aria-valuemax", "3")
})

test.each<[string, Props["value"], number | undefined, number[], string]>([
  ["empty", 0, 3, [0, 0, 0], "0 full, next bar 0%, 3 total"],
  [
    "one bar unless told",
    0.5,
    undefined,
    [50],
    "0 full, next bar 50%, 1 total",
  ],
  ["part way", 1.5, 3, [100, 50, 0], "1 full, next bar 50%, 3 total"],
  [
    "a fraction floats miss",
    2.3,
    3,
    [100, 100, 30],
    "2 full, next bar 30%, 3 total",
  ],
  ["full", 2, 2, [100, 100], "2 full, 2 total"],
  ["more than full", 5, 3, [100, 100, 100], "3 full, 3 total"],
  ["below zero", -1, 2, [0, 0], "0 full, next bar 0%, 2 total"],
  ["not a number", NaN, 1, [0], "0 full, next bar 0%, 1 total"],
  ["too many bars", 1, 7, [100, 0, 0], "1 full, next bar 0%, 3 total"],
  ["no bars", 1, 0, [100], "1 full, 1 total"],
  ["half a bar more", 1, 2.9, [100, 0], "1 full, next bar 0%, 2 total"],
  ["a bar count that isn't one", 1, NaN, [100], "1 full, 1 total"],
])("%s: %d of %s", async (_, value, count, drawn, spoken) => {
  const screen = await renderXiv(
    <LimitBreak
      aria-label="Limit Break"
      value={value}
      bars={count as Props["bars"]}
    />
  )
  const meter = screen.getByRole("meter")
  await expect.element(meter).toHaveAttribute("aria-valuetext", spoken)
  await expect.poll(() => bars(meter.element())).toEqual(drawn)
})

test("a bar turns gold, and the gauge ready, only when it is quite full", async () => {
  const gauge = (value: number) => (
    <LimitBreak aria-label="Limit Break" value={value} bars={2} />
  )
  const screen = await renderXiv(gauge(0.999))
  const meter = screen.getByRole("meter")
  const paint = () =>
    [...meter.element().querySelectorAll("[style*=width]")].map(
      (fill) => getComputedStyle(fill).background
    )
  await expect
    .element(meter)
    .toHaveAttribute("aria-valuetext", "0 full, next bar 99%, 2 total")
  await expect.element(meter).not.toHaveAttribute("data-ready")
  const [blue, next] = paint()
  expect(next).toBe(blue)
  await screen.rerender(gauge(1))
  await expect.element(meter).toHaveAttribute("data-ready")
  const [gold, rest] = paint()
  expect(gold).not.toBe(blue)
  expect(rest).toBe(blue)
})

test("where motion is allowed a glint crosses the full bars only", async () => {
  await prefer({ motion: "no-preference" })
  const screen = await renderXiv(
    <LimitBreak aria-label="Limit Break" value={1.5} bars={3} />
  )
  const glints = [
    ...screen
      .getByRole("meter")
      .element()
      .querySelectorAll("[data-slot=limit-break-bar]"),
  ].map((bar) =>
    bar
      .getAnimations({ subtree: true })
      .some((animation) => animation instanceof CSSAnimation)
  )
  expect(glints).toEqual([true, false, false])
})

test("getValueLabel says the charge your own way, already clamped", async () => {
  const screen = await renderXiv(
    <LimitBreak
      aria-label="Limit Break"
      value={9}
      bars={3}
      getValueLabel={(value) => `Level ${value}`}
    />
  )
  await expect
    .element(screen.getByRole("meter"))
    .toHaveAttribute("aria-valuetext", "Level 3")
})

test("content can be a function of the charge, and the bars stay", async () => {
  const screen = await renderXiv(
    <LimitBreak aria-label="Limit Break" value={1} bars={2}>
      {({ percent }) => <p>{percent}% charged</p>}
    </LimitBreak>
  )
  await expect.element(screen.getByText("50% charged")).toBeVisible()
  expect(bars(screen.getByRole("meter").element())).toEqual([100, 0])
})

test("className and style can be functions of the charge", async () => {
  const at = ({ percent }: { percent: number }) => `at-${percent}`
  const screen = await renderXiv(
    <>
      <LimitBreak
        value={1}
        bars={2}
        className={at}
        style={({ percent }) => ({ opacity: percent / 100 })}
      >
        <LimitBreakLabel className={at}>Limit Break</LimitBreakLabel>
      </LimitBreak>
      <LimitBreak value={1} className="gauge" style={{ order: 2 }}>
        <LimitBreakLabel className="label">Ready</LimitBreakLabel>
      </LimitBreak>
    </>
  )
  const half = screen.getByRole("meter", { name: "Limit Break" })
  await expect.element(half).toHaveClass("at-50")
  await expect.element(half).toHaveStyle({ opacity: "0.5" })
  await expect.element(screen.getByText("Limit Break")).toHaveClass("at-50")
  const ready = screen.getByRole("meter", { name: "Ready" })
  await expect.element(ready).toHaveClass("gauge")
  await expect.element(ready).toHaveStyle({ order: "2" })
  await expect.element(screen.getByText("Ready")).toHaveClass("label")
})

test("in forced colours, which drop the gold, only a full bar has an end mark", async () => {
  await prefer({ colours: "active" })
  const screen = await renderXiv(
    <LimitBreak aria-label="Limit Break" value={1.5} bars={3} />
  )
  const marks = [
    ...screen
      .getByRole("meter")
      .element()
      .querySelectorAll("[data-slot=limit-break-bar-full-mark]"),
  ].map((mark) => mark.checkVisibility())
  expect(marks).toEqual([true, false, false])
})
