import { expect, test } from "vitest"

import {
  CastBar,
  CastBarInterrupted,
  CastBarName,
  CastBarTime,
} from "@/registry/allagan/ui/cast-bar"
import { filled } from "@/tests/support/gauge"
import { renderXiv } from "@/tests/support/render"

test("the bar is a meter named by the action being cast", async () => {
  const screen = await renderXiv(
    <CastBar value={40}>
      <CastBarName>Megaflare</CastBarName>
    </CastBar>
  )
  const meter = screen.getByRole("meter", { name: "Megaflare" })
  await expect.element(meter).toHaveAttribute("aria-valuenow", "40")
})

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

test("only a full bar that wasn't stopped counts as complete", async () => {
  const bar = (value: number, interrupted = false) => (
    <CastBar aria-label="Fire" value={value} interrupted={interrupted} />
  )
  const screen = await renderXiv(bar(99))
  const meter = screen.getByRole("meter")
  await expect.element(meter).not.toHaveAttribute("data-complete")
  await screen.rerender(bar(100))
  await expect.element(meter).toHaveAttribute("data-complete")
  await screen.rerender(bar(100, true))
  await expect.element(meter).not.toHaveAttribute("data-complete")
  await expect.element(meter).toHaveAttribute("data-interrupted")
})

test("an enemy's interruptible cast has a ring around it, the player's never", async () => {
  const screen = await renderXiv(
    <>
      <CastBar aria-label="Enemy" value={10} interruptible />
      <CastBar aria-label="Safe" value={10} />
      <CastBar aria-label="Player" value={10} variant="player" interruptible />
    </>
  )
  /* The ring is the bar's only decoration outside the track. */
  const rings = (name: string) =>
    screen
      .getByRole("meter", { name })
      .element()
      .querySelectorAll(":scope > span[aria-hidden]").length
  expect([rings("Enemy"), rings("Safe"), rings("Player")]).toEqual([1, 0, 0])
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
