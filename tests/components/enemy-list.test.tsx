import { expect, test } from "vitest"

import {
  EnemyList,
  EnemyListCast,
  EnemyListEnmity,
  EnemyListHp,
  EnemyListItem,
  EnemyListName,
  type EnmityRank,
} from "@/registry/allagan/ui/enemy-list"
import { filled } from "@/tests/support/gauge"
import { renderXiv } from "@/tests/support/render"

test("enemies are a list, each row with its gem, letter, name, HP and cast", async () => {
  const screen = await renderXiv(
    <EnemyList aria-label="Enemies">
      <EnemyListItem rank={1}>
        <EnemyListEnmity />
        <EnemyListName marker="A">Staff of Eldering</EnemyListName>
        <EnemyListHp value={60} />
        <EnemyListCast value={30}>Searing Chain</EnemyListCast>
      </EnemyListItem>
      <EnemyListItem>
        <EnemyListName marker="B">Striking Dummy</EnemyListName>
      </EnemyListItem>
    </EnemyList>
  )
  const rows = screen
    .getByRole("list", { name: "Enemies" })
    .getByRole("listitem")
  await expect.element(rows).toHaveLength(2)
  for (const row of [0, 1])
    await expect.element(rows.nth(row)).not.toHaveAttribute("aria-current")
  const first = rows.nth(0)
  for (const text of ["A", "Staff of Eldering", "Searing Chain"])
    await expect.element(first.getByText(text, { exact: true })).toBeVisible()
  await expect
    .element(first.getByRole("img", { name: "Top enmity" }))
    .toBeVisible()
  await expect
    .element(first.getByRole("meter", { name: "HP", exact: true }))
    .toHaveAttribute("aria-valuenow", "60")
  await expect
    .element(first.getByRole("meter", { name: "Searing Chain", exact: true }))
    .toHaveAttribute("aria-valuenow", "30")
})

test.each([
  [1, "Top enmity"],
  [2, "High enmity"],
  [3, "Medium enmity"],
  [4, "Low enmity"],
  [undefined, "Low enmity"],
  [0, "Low enmity"],
  [9, "Low enmity"],
  [2.5, "Low enmity"],
  [NaN, "Low enmity"],
])("rank %s has the gem %s", async (rank, name) => {
  const screen = await renderXiv(
    <EnemyList>
      <EnemyListItem rank={rank as EnmityRank}>
        <EnemyListEnmity />
      </EnemyListItem>
    </EnemyList>
  )
  await expect.element(screen.getByRole("img")).toHaveAccessibleName(name)
})

test("only the top gem is square, and each rank has its own color", async () => {
  const screen = await renderXiv(
    <EnemyList>
      {([1, 2, 3, 4] as const).map((rank) => (
        <EnemyListItem key={rank} rank={rank}>
          <EnemyListEnmity />
        </EnemyListItem>
      ))}
    </EnemyList>
  )
  const gems = screen
    .getByRole("img")
    .elements()
    .map((gem) => {
      const { borderRadius, width, backgroundImage } = getComputedStyle(gem)
      return {
        round: parseFloat(borderRadius) >= parseFloat(width) / 2,
        backgroundImage,
      }
    })
  expect(gems.map(({ round }) => round)).toEqual([false, true, true, true])
  expect(new Set(gems.map(({ backgroundImage }) => backgroundImage)).size).toBe(
    4
  )
})

test("the targeted row is the current one and says so, and moving the target moves both", async () => {
  const list = (target: number, targetedLabel?: string) => (
    <EnemyList>
      {["Scylla", "Behemoth"].map((name, index) => (
        <EnemyListItem
          key={name}
          targeted={index === target}
          targetedLabel={targetedLabel}
        >
          <EnemyListName>{name}</EnemyListName>
        </EnemyListItem>
      ))}
    </EnemyList>
  )
  const screen = await renderXiv(list(0))
  const [scylla, behemoth] = [0, 1].map((row) =>
    screen.getByRole("listitem").nth(row)
  )
  /* The plate behind the targeted row is its only decoration. */
  const plate = (row: typeof scylla) =>
    row.element().querySelector("[aria-hidden]")
  await expect.element(scylla).toHaveAttribute("aria-current", "true")
  await expect.element(scylla).toHaveTextContent("Scylla, Current target")
  expect(plate(scylla)).toBeVisible()
  await expect.element(behemoth).not.toHaveAttribute("aria-current")
  await expect.element(behemoth).toHaveTextContent("Behemoth")
  expect(plate(behemoth)).toBeNull()

  await screen.rerender(list(1, "Cible actuelle"))
  await expect.element(scylla).not.toHaveAttribute("aria-current")
  await expect.element(scylla).toHaveTextContent("Scylla")
  await expect.element(behemoth).toHaveAttribute("aria-current", "true")
  await expect.element(behemoth).toHaveTextContent("Behemoth, Cible actuelle")
})

test.each([
  ["empty", 0, 100, 0],
  ["part full", 60, 100, 60],
  ["a maximum of its own", 1, 4, 25],
  ["full", 100, 100, 100],
  ["past full", 130, 100, 100],
  ["below zero", -5, 100, 0],
])("HP and cast bars %s: %d of %d", async (_, value, max, percent) => {
  const screen = await renderXiv(
    <>
      <EnemyListHp value={value} max={max} className="w-52" />
      <EnemyListCast value={value} max={max} className="w-52" />
    </>
  )
  for (const name of ["HP", "Cast"]) {
    const meter = screen.getByRole("meter", { name })
    await expect.poll(() => filled(meter.element())).toBe(percent)
  }
})

test("a cast without an action's name is named Cast and draws no label", async () => {
  const cast = (action: React.ReactNode, label?: string) => (
    <EnemyListCast
      value={10}
      {...(label === undefined ? {} : { "aria-label": label })}
    >
      {action}
    </EnemyListCast>
  )
  const screen = await renderXiv(cast("Fire III"))
  const meter = screen.getByRole("meter")
  await expect.element(meter).toHaveAccessibleName("Fire III")
  for (const blank of [undefined, null, false, "", ["", null]]) {
    await screen.rerender(cast(blank))
    await expect.element(meter).toHaveAccessibleName("Cast")
    expect(meter.element().textContent).toBe("")
    /* No dark plate either, which the label brings with it. */
    expect(meter.element().querySelector("[data-slot=meter-label]")).toBeNull()
  }
  await screen.rerender(cast(undefined, "Unknown action"))
  await expect.element(meter).toHaveAccessibleName("Unknown action")
})

test("a drop in HP leaves a trail, a new cast doesn't", async () => {
  const bars = (value: number) => (
    <>
      <EnemyListHp value={value} />
      <EnemyListCast value={value} />
    </>
  )
  const screen = await renderXiv(bars(90))
  await screen.rerender(bars(10))
  const trail = (name: string) =>
    screen
      .getByRole("meter", { name })
      .element()
      .querySelector("[data-gauge-trail]")
  expect(trail("HP")).toHaveAttribute("data-state", "hold")
  expect(trail("Cast")).toBeNull()
})

test("without a letter no box is drawn, and 0 counts as one", async () => {
  const name = (marker: React.ReactNode) => (
    <EnemyListName marker={marker}>Scylla</EnemyListName>
  )
  const screen = await renderXiv(name(0))
  const box = () =>
    screen.container.querySelector("[data-slot=enemy-list-marker]")
  expect(box()).toHaveTextContent("0")
  for (const blank of [undefined, null, false, "", ["", null]]) {
    await screen.rerender(name(blank))
    expect(box()).toBeNull()
  }
  await expect.element(screen.getByText("Scylla")).toBeVisible()
})

test("className on a bar can be a function of its state", async () => {
  const screen = await renderXiv(
    <>
      <EnemyListHp value={5} className={({ percent }) => `at-${percent}`} />
      <EnemyListCast value={50} className={({ percent }) => `at-${percent}`} />
      <EnemyListHp aria-label="Adds" value={5} className="mine" />
    </>
  )
  const bar = (name: string) => screen.getByRole("meter", { name })
  await expect.element(bar("HP")).toHaveClass("at-5")
  await expect.element(bar("Cast")).toHaveClass("at-50")
  await expect.element(bar("Adds")).toHaveClass("mine")
})
