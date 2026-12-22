import { expect, test } from "vitest"

import {
  CastBar,
  CastBarInterrupted,
  CastBarName,
  CastBarTime,
} from "@/registry/allagan/ui/cast-bar"
import { filled } from "@/tests/support/gauge"
import { renderXiv } from "@/tests/support/render"

test.each(["enemy", "player"] as const)(
  "the %s's bar is a meter named by the action being cast",
  async (variant) => {
    const screen = await renderXiv(
      <CastBar value={40} variant={variant}>
        <CastBarName>Megaflare</CastBarName>
      </CastBar>
    )
    const meter = screen.getByRole("meter", { name: "Megaflare" })
    await expect.element(meter).toHaveAttribute("aria-valuenow", "40")
    await expect.element(meter.getByText("Megaflare")).toBeVisible()
  }
)

test.each([
  ["nothing cast yet", 0, 100, 0],
  ["part way", 40, 100, 40],
  ["a max of its own", 1, 4, 25],
  ["done", 100, 100, 100],
  ["past the end", 150, 100, 100],
  ["below zero", -20, 100, 0],
  ["not a number", NaN, 100, 0],
])("%s: %d of %d fills %d%%", async (_, value, max, percent) => {
  const screen = await renderXiv(
    <CastBar aria-label="Fire" value={value} max={max} />
  )
  const meter = screen.getByRole("meter")
  await expect.poll(() => filled(meter.element())).toBe(percent)
})

test.each([
  [99, undefined, false],
  [100, undefined, true],
  [3, 4, false],
  [4, 4, true],
  [5, 4, true],
  [NaN, 4, false],
])(
  "a cast at %d of %s is complete: %s, and never once it was stopped",
  async (value, max, complete) => {
    const bar = (interrupted?: boolean) => (
      <CastBar
        aria-label="Fire"
        value={value}
        max={max}
        interrupted={interrupted}
      />
    )
    const screen = await renderXiv(bar())
    const meter = screen.getByRole("meter").element()
    const marks = () => ({
      complete: meter.hasAttribute("data-complete"),
      interrupted: meter.hasAttribute("data-interrupted"),
    })
    expect(marks()).toEqual({ complete, interrupted: false })
    await screen.rerender(bar(true))
    expect(marks()).toEqual({ complete: false, interrupted: true })
  }
)

test("an enemy's interruptible cast has a ring around it until it is stopped, the player's never", async () => {
  const screen = await renderXiv(
    <>
      <CastBar aria-label="Enemy" value={10} interruptible />
      <CastBar aria-label="Safe" value={10} />
      <CastBar aria-label="Stopped" value={10} interruptible interrupted />
      <CastBar aria-label="Player" value={10} variant="player" interruptible />
    </>
  )
  /* The ring is the bar's only decoration. */
  const ringed = (name: string) =>
    [
      ...screen
        .getByRole("meter", { name })
        .element()
        .querySelectorAll("[aria-hidden]"),
    ].some((ring) => getComputedStyle(ring).display !== "none")
  expect(["Enemy", "Safe", "Stopped", "Player"].filter(ringed)).toEqual([
    "Enemy",
  ])
})

test.each([
  [2.5, "2.50"],
  [0, "0.00"],
  [12.345, "12.35"],
  [-1, "0.00"],
  [NaN, "0.00"],
  [Infinity, "0.00"],
])("%d seconds left reads %s", async (seconds, text) => {
  const { container } = await renderXiv(<CastBarTime seconds={seconds} />)
  expect(container.textContent).toBe(text)
})

test("a stopped cast is announced, in the game's words or your own", async () => {
  const screen = await renderXiv(<CastBarInterrupted />)
  const status = screen.getByRole("status")
  await expect.element(status).toHaveTextContent("Interrupted!")
  await screen.rerender(<CastBarInterrupted>{""}</CastBarInterrupted>)
  await expect.element(status).toHaveTextContent("Interrupted!")
  await screen.rerender(<CastBarInterrupted>Silenced!</CastBarInterrupted>)
  await expect.element(status).toHaveTextContent("Silenced!")
})

test("className on the bar and its name can be a function of the cast", async () => {
  const at = ({ percent }: { percent: number }) => `at-${percent}`
  const screen = await renderXiv(
    <>
      <CastBar value={1} max={4} className={at}>
        <CastBarName className={at}>Fire</CastBarName>
      </CastBar>
      <CastBar value={1} className="bar">
        <CastBarName className="name">Ice</CastBarName>
      </CastBar>
    </>
  )
  const bar = (name: string) => screen.getByRole("meter", { name })
  await expect.element(bar("Fire")).toHaveClass("at-25")
  await expect.element(screen.getByText("Fire")).toHaveClass("at-25")
  await expect.element(bar("Ice")).toHaveClass("bar")
  await expect.element(screen.getByText("Ice")).toHaveClass("name")
})

test("on the player's bar the name and the time share a line over the bar", async () => {
  const screen = await renderXiv(
    <CastBar value={40} variant="player" trackClassName="track">
      <CastBarName>Fire</CastBarName>
      <CastBarTime seconds={1.5} data-testid="time" />
    </CastBar>
  )
  const box = (element: Element) => element.getBoundingClientRect()
  const name = box(screen.getByText("Fire").element())
  const time = box(screen.getByTestId("time").element())
  const track = box(screen.container.querySelector(".track")!)
  expect(name.right).toBeLessThan(time.left)
  expect(time.top).toBeLessThan(name.bottom)
  expect(name.top).toBeLessThan(track.top)
})
