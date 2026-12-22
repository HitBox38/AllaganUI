import * as React from "react"
import { afterEach, expect, test, vi } from "vitest"

import {
  Gauge,
  GAUGE_TONES,
  GaugeLabel,
  GaugeValue,
  type GaugeTone,
} from "@/registry/allagan/ui/gauge"
import { filled } from "@/tests/support/gauge"
import { renderXiv } from "@/tests/support/render"

afterEach(() => {
  vi.useRealTimers()
})

test("the bar is a meter named by its label, and shows its value", async () => {
  const screen = await renderXiv(
    <Gauge value={3} max={4}>
      <GaugeLabel>HP</GaugeLabel>
      <GaugeValue />
    </Gauge>
  )
  const meter = screen.getByRole("meter", { name: "HP" })
  await expect.element(meter).toHaveAttribute("aria-valuenow", "3")
  await expect.element(meter).toHaveAttribute("aria-valuemax", "4")
  await expect.element(screen.getByText("75%")).toBeVisible()
})

test.each([
  ["empty", 0, 0, 100, 0],
  ["part way", 72, 0, 100, 72],
  ["a range of its own", 30, 20, 40, 50],
  ["full", 100, 0, 100, 100],
  ["past the end", 150, 0, 100, 100],
  ["below the start", -20, 0, 100, 0],
  ["not a number", NaN, 0, 100, 0],
])("%s: %d from %d to %d fills %d%%", async (_, value, min, max, percent) => {
  const screen = await renderXiv(
    <Gauge aria-label="HP" value={value} min={min} max={max} />
  )
  const meter = screen.getByRole("meter")
  await expect.poll(() => filled(meter.element())).toBe(percent)
})

/* How the bar's trail is drawn: a loss's state and where it ends, or a gain's start and length. */
function trailOf(meter: Element) {
  const trail = meter.querySelector<HTMLElement>("[data-gauge-trail]")
  if (!trail) return "none"
  if (trail.dataset.gaugeTrail === "gain") {
    const { marginInlineStart, width } = (
      trail.firstElementChild as HTMLElement
    ).style
    return `gain from ${marginInlineStart} for ${width}`
  }
  const bar = trail.querySelector<HTMLElement>("[style]")!
  const end = 100 + parseFloat(bar.style.getPropertyValue("--trail-shift"))
  return `${trail.dataset.state ?? "unseen"} to ${end}%`
}

/* A gauge on a clock the test moves. expect.poll would move it too, so these tests don't wait. */
async function clockedGauge(
  start: number,
  props: Partial<React.ComponentProps<typeof Gauge>> = {}
) {
  vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] })
  const ui = () => <Gauge aria-label="HP" {...props} value={value} />
  let value = start
  const screen = await renderXiv(ui())
  const meter = screen.getByRole("meter").element()
  const pass = async (ms: number) => {
    vi.advanceTimersByTime(ms)
    await screen.rerender(ui())
  }
  /* The bar notes a new reading on the next tick, which passes before anything else happens. */
  const wait = async (ms: number) => {
    await pass(0)
    await pass(ms)
  }
  return {
    meter,
    wait,
    trail: () => trailOf(meter),
    set: async (next: number, change: typeof props = {}) => {
      await pass(0)
      value = next
      props = { ...props, ...change }
      await screen.rerender(ui())
    },
  }
}

test("a hit shortens the fill at once; what was lost stays, then drains away", async () => {
  const gauge = await clockedGauge(80)
  expect(gauge.trail()).toBe("unseen to 80%")

  await gauge.set(30)
  expect(filled(gauge.meter)).toBe(30)
  expect(gauge.trail()).toBe("hold to 80%")
  await gauge.wait(349)
  expect(gauge.trail()).toBe("hold to 80%")
  await gauge.wait(1)
  expect(gauge.trail()).toBe("drain to 30%")
  await gauge.wait(299)
  expect(gauge.trail()).toBe("drain to 30%")
  await gauge.wait(1)
  expect(gauge.trail()).toBe("unseen to 30%")
})

test("a second hit during the hold keeps the whole loss; any heal ends it", async () => {
  const gauge = await clockedGauge(80)
  await gauge.set(50)
  await gauge.wait(200)
  await gauge.set(30)
  expect(gauge.trail()).toBe("hold to 80%")
  await gauge.set(40)
  expect(filled(gauge.meter)).toBe(40)
  expect(gauge.trail()).toBe("unseen to 40%")
  await gauge.wait(1000)
  expect(gauge.trail()).toBe("unseen to 40%")
})

test("EXP lights up what was gained for 600ms, and leaves nothing on a drop", async () => {
  const gauge = await clockedGauge(20, { tone: "exp" })
  expect(gauge.trail()).toBe("none")
  await gauge.set(50)
  expect(filled(gauge.meter)).toBe(50)
  expect(gauge.trail()).toBe("gain from 20% for 30%")
  await gauge.wait(599)
  expect(gauge.trail()).toBe("gain from 20% for 30%")
  await gauge.wait(1)
  expect(gauge.trail()).toBe("none")
  await gauge.set(10)
  expect(gauge.trail()).toBe("none")
  /* After a level up, the next gain starts from the new reading at once. */
  await gauge.wait(0)
  await gauge.set(40)
  expect(gauge.trail()).toBe("gain from 10% for 30%")
})

test("a cast leaves no trail, unless trail asks for one", async () => {
  const cast = await clockedGauge(90, { tone: "cast" })
  await cast.set(0)
  expect(cast.trail()).toBe("none")
  await cast.set(60, { trail: "gain" })
  await cast.set(80)
  expect(cast.trail()).toBe("gain from 60% for 20%")
})

test("switching trails never replays an old reading", async () => {
  const gauge = await clockedGauge(80)
  await gauge.set(30)
  await gauge.set(60, { trail: "none" })
  expect(gauge.trail()).toBe("none")
  await gauge.set(20)
  await gauge.set(20, { trail: "loss" })
  expect(gauge.trail()).toBe("unseen to 20%")
})

test("the trail keeps to the bar's own range, and to its ends", async () => {
  const gauge = await clockedGauge(45, { min: 20, max: 40 })
  expect(gauge.trail()).toBe("unseen to 100%")
  await gauge.set(30)
  expect(gauge.trail()).toBe("hold to 100%")
  await gauge.set(10)
  await gauge.wait(350)
  expect(gauge.trail()).toBe("drain to 0%")
})

test.each([
  ["part of a range", 25, 20, 40, 25],
  ["no range", 40, 40, 40, 0],
  ["a range upside down", 40, 40, 20, 0],
  ["a range that isn't one", 40, NaN, NaN, 40],
  ["an endless range", 40, -Infinity, Infinity, 40],
  ["not a number", NaN, 20, 40, 0],
])("%s: the trail of %d from %d to %d ends at %d%%", async (...row) => {
  const [, value, min, max, percent] = row
  const gauge = await clockedGauge(value, { min, max })
  expect(gauge.trail()).toBe(`unseen to ${percent}%`)
})

test("each size is taller than the one before, in every variant; framed and default unless told", async () => {
  const sizes = ["xs", "sm", "default", "lg"] as const
  const variants = ["framed", "glow", "line"] as const
  const screen = await renderXiv(
    <>
      <Gauge aria-label="unset" value={50} trackClassName="track" />
      {variants.map((variant) =>
        sizes.map((size) => (
          <Gauge
            key={variant + size}
            aria-label={`${variant} ${size}`}
            value={50}
            variant={variant}
            size={size}
            trackClassName="track"
          />
        ))
      )}
    </>
  )
  const height = (name: string) =>
    screen
      .getByRole("meter", { name, exact: true })
      .element()
      .querySelector(".track")!
      .getBoundingClientRect().height
  for (const variant of variants) {
    const [xs, sm, normal, lg] = sizes.map((size) =>
      height(`${variant} ${size}`)
    )
    expect(xs).toBeLessThan(sm)
    expect(sm).toBeLessThan(normal)
    expect(normal).toBeLessThan(lg)
  }
  expect(height("unset")).toBe(height("framed default"))
  expect(height("unset")).not.toBe(height("glow default"))
})

test("someone who prefers reduced motion sees no trail", async () => {
  const gauge = await clockedGauge(80)
  await gauge.set(30)
  expect(gauge.meter.querySelector("[data-state=hold]")).not.toBeVisible()
})

test("the value can be worded for the eye and for the ear", async () => {
  const screen = await renderXiv(
    <Gauge
      aria-label="HP"
      value={9500}
      max={12000}
      format={{ style: "decimal" }}
      getValueLabel={(value, { max }) => `${value} of ${max}`}
    >
      <GaugeValue />
    </Gauge>
  )
  await expect
    .element(screen.getByRole("meter"))
    .toHaveAttribute("aria-valuetext", "9500 of 12000")
  await expect.element(screen.getByText("9,500")).toBeVisible()
})

test("each tone paints its own fill, HP's by default", async () => {
  const tones = Object.keys(GAUGE_TONES) as GaugeTone[]
  const screen = await renderXiv(
    <>
      <Gauge aria-label="default" value={50} />
      {tones.map((tone) => (
        <React.Fragment key={tone}>
          <Gauge aria-label={tone} value={50} tone={tone} />
          <div
            data-testid={tone}
            style={{ backgroundImage: GAUGE_TONES[tone].fill }}
          />
        </React.Fragment>
      ))}
    </>
  )
  const paint = (element: Element) => getComputedStyle(element).backgroundImage
  const fill = (name: string) =>
    paint(
      screen
        .getByRole("meter", { name, exact: true })
        .element()
        .querySelector("[data-slot=meter-indicator]")!
    )
  const swatches = tones.map((tone) =>
    paint(screen.getByTestId(tone).element())
  )
  expect(new Set(swatches).size).toBe(tones.length)
  expect(tones.map(fill)).toEqual(swatches)
  expect(fill("default")).toBe(fill("hp"))
})

test("className, style, ref and other props reach the parts", async () => {
  const ref = React.createRef<HTMLDivElement>()
  const level = ({ percent }: { percent: number }) =>
    percent < 25 ? "is-low" : "is-fine"
  const screen = await renderXiv(
    <>
      <Gauge
        ref={ref}
        value={10}
        title="Tip"
        className={level}
        style={({ percent }) => ({ opacity: percent / 100 })}
        trackClassName="my-track"
        indicatorClassName="my-fill"
      >
        <GaugeLabel className={level}>HP</GaugeLabel>
        <GaugeValue className={level} />
      </Gauge>
      <Gauge aria-label="MP" value={50} className="mine" style={{ order: 2 }} />
    </>
  )
  const hp = screen.getByRole("meter", { name: "HP" })
  await expect.element(hp).toHaveClass("is-low")
  await expect.element(hp).toHaveStyle({ opacity: "0.1" })
  await expect.element(hp).toHaveAttribute("title", "Tip")
  expect(ref.current).toBe(hp.element())
  await expect.element(screen.getByText("HP")).toHaveClass("is-low")
  await expect.element(screen.getByText("10%")).toHaveClass("is-low")
  /* The style is added to the tone's colours, not put in their place. */
  const fill = hp.element().querySelector(".my-track .my-fill")!
  expect(getComputedStyle(fill).backgroundImage).toContain("linear-gradient")

  const mp = screen.getByRole("meter", { name: "MP" })
  await expect.element(mp).toHaveClass("mine")
  await expect.element(mp).toHaveStyle({ order: "2" })
})
