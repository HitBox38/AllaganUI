import * as React from "react"
import { expect, test } from "vitest"

import { GAUGE_TONES } from "@/registry/allagan/ui/gauge"
import {
  Progress,
  ProgressLabel,
  ProgressValue,
} from "@/registry/allagan/ui/progress"
import { filled } from "@/tests/support/gauge"
import { renderXiv } from "@/tests/support/render"

/* The bar's fill, a part without a role. */
const fillOf = (bar: Element) =>
  bar.querySelector<HTMLElement>("[data-slot=progress-indicator]")!

test("the bar is named by its label and shows its value after it", async () => {
  const screen = await renderXiv(
    <Progress value={3} max={4}>
      <ProgressLabel>Integrity</ProgressLabel>
      <ProgressValue />
    </Progress>
  )
  const bar = screen.getByRole("progressbar", { name: "Integrity" })
  await expect.element(bar).toHaveAttribute("aria-valuenow", "3")
  await expect.element(bar).toHaveAttribute("aria-valuemax", "4")
  await expect.element(screen.getByText("75%")).toBeVisible()
})

test.each([
  ["nothing done", 0, 100, 0],
  ["part way", 40, 100, 40],
  ["a max of its own", 3, 4, 75],
  ["done", 100, 100, 100],
  ["past the end", 150, 100, 100],
  ["below zero", -20, 100, 0],
  ["not a number", NaN, 100, 0],
])("%s: %d of %d fills %d%%", async (_, value, max, percent) => {
  const screen = await renderXiv(
    <Progress aria-label="Quality" value={value} max={max} />
  )
  const bar = screen.getByRole("progressbar")
  await expect.poll(() => filled(bar.element())).toBe(percent)
})

test("with no known value the whole bar shines and no value is read", async () => {
  const bar = (value: number | null) => (
    <Progress aria-label="Synthesis" value={value}>
      <ProgressValue>{(state) => state.percent ?? "Unknown"}</ProgressValue>
    </Progress>
  )
  const screen = await renderXiv(bar(null))
  const element = screen.getByRole("progressbar")
  await expect.element(element).not.toHaveAttribute("aria-valuenow")
  await expect.element(element).toHaveAttribute("data-indeterminate")
  await expect.element(screen.getByText("Unknown")).toBeVisible()
  expect(filled(element.element())).toBe(100)

  await screen.rerender(bar(25))
  await expect.element(element).toHaveAttribute("aria-valuenow", "25")
  await expect.element(element).not.toHaveAttribute("data-indeterminate")
  await expect.poll(() => filled(element.element())).toBe(25)
})

test("the value can be worded for the eye and for the ear", async () => {
  const screen = await renderXiv(
    <Progress
      aria-label="Integrity"
      value={3}
      max={4}
      getValueLabel={(value, { max }) => `${value} of ${max}`}
    >
      <ProgressValue>{(state) => `${state.value}/4`}</ProgressValue>
    </Progress>
  )
  await expect
    .element(screen.getByRole("progressbar"))
    .toHaveAttribute("aria-valuetext", "3 of 4")
  await expect.element(screen.getByText("3/4")).toBeVisible()
})

test("children from the state sit beside the bar, not in its place", async () => {
  const bar = (value: number) => (
    <Progress aria-label="Progress" value={value}>
      {({ status }) => (status === "complete" ? "Finished!" : "Working")}
    </Progress>
  )
  const screen = await renderXiv(bar(50))
  await expect.element(screen.getByText("Working")).toBeVisible()
  await screen.rerender(bar(100))
  await expect.element(screen.getByText("Finished!")).toBeVisible()
  await expect
    .poll(() => filled(screen.getByRole("progressbar").element()))
    .toBe(100)
})

test("a tone paints the fill as a Gauge's, and style of your own is kept", async () => {
  const screen = await renderXiv(
    <>
      <Progress aria-label="Plain" value={50} />
      <Progress
        aria-label="Toned"
        value={50}
        tone="hp"
        style={{ opacity: 0.5 }}
      />
      <Progress
        aria-label="Repainted"
        value={50}
        tone="hp"
        style={({ percent }) =>
          ({
            "--gauge-fill": GAUGE_TONES.mp.fill,
            opacity: percent! / 100,
          }) as React.CSSProperties
        }
      />
      <div data-testid="hp" style={{ backgroundImage: GAUGE_TONES.hp.fill }} />
      <div data-testid="mp" style={{ backgroundImage: GAUGE_TONES.mp.fill }} />
    </>
  )
  const bar = (name: string) =>
    screen.getByRole("progressbar", { name }).element()
  const paint = (element: Element) => getComputedStyle(element).backgroundImage
  const hp = paint(screen.getByTestId("hp").element())
  expect(paint(fillOf(bar("Plain")))).not.toBe(hp)
  expect(paint(fillOf(bar("Toned")))).toBe(hp)
  expect(paint(fillOf(bar("Repainted")))).toBe(
    paint(screen.getByTestId("mp").element())
  )
  await expect.element(bar("Toned")).toHaveStyle({ opacity: "0.5" })
  await expect.element(bar("Repainted")).toHaveStyle({ opacity: "0.5" })
})

test("className as a string or a function, ref and other props reach the parts", async () => {
  const ref = React.createRef<HTMLDivElement>()
  const done = ({ status }: { status: string }) => `is-${status}`
  const screen = await renderXiv(
    <Progress ref={ref} value={100} className="mine" title="Tip">
      <ProgressLabel className={done}>Quality</ProgressLabel>
      <ProgressValue className={done} />
    </Progress>
  )
  const bar = screen.getByRole("progressbar")
  await expect.element(bar).toHaveClass("mine", "grid")
  await expect.element(bar).toHaveAttribute("title", "Tip")
  expect(ref.current).toBe(bar.element())
  await expect
    .element(screen.getByText("Quality"))
    .toHaveClass("is-complete", "text-xiv-label")
  await expect
    .element(screen.getByText("100%"))
    .toHaveClass("is-complete", "tabular-nums")
})
