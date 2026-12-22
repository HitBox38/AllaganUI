import { expect, test } from "vitest"

import {
  ExpBar,
  ExpBarJob,
  ExpBarLevel,
  ExpBarRested,
  ExpBarValue,
} from "@/registry/allagan/ui/exp-bar"
import { filled } from "@/tests/support/gauge"
import { renderXiv } from "@/tests/support/render"

test("the bar is named by its job and level, and says the EXP", async () => {
  const screen = await renderXiv(
    <ExpBar value={500} max={1940}>
      <ExpBarJob>LNC</ExpBarJob>
      <ExpBarLevel>6</ExpBarLevel>
      <ExpBarValue />
    </ExpBar>
  )
  const meter = screen.getByRole("meter", { name: "LNC Lv6 EXP", exact: true })
  await expect.element(meter).toHaveAttribute("aria-valuetext", "500 of 1,940")
  await expect.element(screen.getByText("EXP 500/1,940")).toBeVisible()
})

test("without a job or a level it is still named EXP, and a name of your own wins", async () => {
  const screen = await renderXiv(
    <>
      <p id="title">Miner</p>
      <ExpBar value={1} max={2} />
      <ExpBar value={1} max={2} aria-label="Lancer">
        <ExpBarJob>LNC</ExpBarJob>
      </ExpBar>
      <ExpBar value={1} max={2} aria-labelledby="title">
        <ExpBarJob>MIN</ExpBarJob>
      </ExpBar>
    </>
  )
  for (const name of ["EXP", "Lancer", "Miner"])
    await expect
      .element(screen.getByRole("meter", { name, exact: true }))
      .toBeInTheDocument()
})

test.each([
  ["a new level", 0, 1940, 0, "0", "1,940"],
  ["half way", 970, 1940, 50, "970", "1,940"],
  ["full", 1940, 1940, 100, "1,940", "1,940"],
  ["past the end", 5000, 1940, 100, "1,940", "1,940"],
  ["below zero", -5, 1940, 0, "0", "1,940"],
  ["part of a point", 9.9, 10.9, 90, "9", "10"],
  ["not a number", NaN, 1940, 0, "0", "1,940"],
  ["no maximum", 5, 0, 100, "1", "1"],
  ["an endless maximum", 0, Infinity, 0, "0", "1"],
])("%s: %d of %d", async (_, value, max, percent, earned, needed) => {
  const screen = await renderXiv(
    <ExpBar value={value} max={max}>
      <ExpBarValue />
    </ExpBar>
  )
  const meter = screen.getByRole("meter")
  await expect
    .element(meter)
    .toHaveAttribute("aria-valuetext", `${earned} of ${needed}`)
  await expect
    .element(screen.getByText(`EXP ${earned}/${needed}`, { exact: true }))
    .toBeVisible()
  await expect.poll(() => filled(meter.element())).toBe(percent)
})

test("at the level cap the bar is empty and reads EXP -/-", async () => {
  const screen = await renderXiv(
    <ExpBar capped>
      <ExpBarJob>AST</ExpBarJob>
      <ExpBarLevel>100</ExpBarLevel>
      <ExpBarValue />
    </ExpBar>
  )
  const meter = screen.getByRole("meter", { name: "AST Lv100 EXP" })
  await expect.element(meter).toHaveAttribute("aria-valuetext", "Level cap")
  await expect.element(screen.getByText("EXP -/-")).toBeVisible()
  expect(filled(meter.element())).toBe(0)
})

test("the moon says the character is resting, only while it is there", async () => {
  const bar = (moon: React.ReactNode, describedBy?: string) => (
    <>
      <p id="note">In a sanctuary.</p>
      <ExpBar value={1} max={2} aria-describedby={describedBy}>
        {moon}
      </ExpBar>
    </>
  )
  const screen = await renderXiv(bar(<ExpBarRested />))
  const meter = screen.getByRole("meter")
  await expect.element(meter).toHaveAccessibleDescription("Resting")
  await screen.rerender(bar(null))
  await expect.element(meter).not.toHaveAttribute("aria-describedby")
  await screen.rerender(bar(<ExpBarRested aria-label="Rested EXP" />, "note"))
  await expect
    .element(meter)
    .toHaveAccessibleDescription("In a sanctuary. Rested EXP")
})

test("ExpBarLevel draws nothing without a level, and level 0 counts", async () => {
  const bar = (level: React.ReactNode) => (
    <ExpBar value={1} max={2}>
      <ExpBarJob>LNC</ExpBarJob>
      <ExpBarLevel>{level}</ExpBarLevel>
    </ExpBar>
  )
  const screen = await renderXiv(bar(0))
  const named = (name: string) =>
    expect
      .element(screen.getByRole("meter", { name, exact: true }))
      .toBeInTheDocument()
  await named("LNC Lv0 EXP")
  for (const blank of [undefined, false, "", ["", null]]) {
    await screen.rerender(bar(blank))
    await named("LNC EXP")
    await expect.element(screen.getByText("Lv")).not.toBeInTheDocument()
  }
})

test("ExpBarValue takes words of your own, but not blank ones", async () => {
  const bar = (words: React.ReactNode) => (
    <ExpBar value={1} max={4}>
      <ExpBarValue>{words}</ExpBarValue>
    </ExpBar>
  )
  const screen = await renderXiv(bar("25%"))
  await expect.element(screen.getByText("25%")).toBeVisible()
  await expect.element(screen.getByText("EXP 1/4")).not.toBeInTheDocument()
  await screen.rerender(bar(""))
  await expect.element(screen.getByText("EXP 1/4")).toBeVisible()
})

test("className on the bar can be a function of its state", async () => {
  const screen = await renderXiv(
    <>
      <ExpBar
        aria-label="LNC"
        value={1}
        max={4}
        className={({ percent }) => `at-${percent}`}
      />
      <ExpBar aria-label="MIN" value={1} max={4} className="mine" />
    </>
  )
  const bar = (name: string) => screen.getByRole("meter", { name })
  await expect.element(bar("LNC")).toHaveClass("at-25")
  await expect.element(bar("MIN")).toHaveClass("mine")
})

test("a part outside a bar keeps an id of its own", async () => {
  const screen = await renderXiv(
    <>
      <ExpBarJob id="job">LNC</ExpBarJob>
      <ExpBarLevel id="level">6</ExpBarLevel>
      <ExpBarRested id="moon" />
    </>
  )
  await expect.element(screen.getByText("LNC")).toHaveAttribute("id", "job")
  await expect.element(screen.getByText("Lv6")).toHaveAttribute("id", "level")
  await expect.element(screen.getByRole("img")).toHaveAttribute("id", "moon")
})
