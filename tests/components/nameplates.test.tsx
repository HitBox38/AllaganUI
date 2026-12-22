import { expect, test } from "vitest"

import {
  Nameplate,
  NameplateHealth,
  NameplateIcon,
  NameplateLevel,
  NameplateMarker,
  NameplateName,
  NameplateRow,
  NameplateTitle,
  type NameplateKind,
} from "@/registry/allagan/ui/nameplates"
import { filled } from "@/tests/support/gauge"
import { renderXiv } from "@/tests/support/render"

test("a nameplate shows level, name, letter and title, over its HP", async () => {
  const screen = await renderXiv(
    <Nameplate kind="engaged">
      <NameplateRow>
        <NameplateIcon />
        <NameplateLevel>3</NameplateLevel>
        <NameplateName>Lost Lamb</NameplateName>
        <NameplateMarker>A</NameplateMarker>
      </NameplateRow>
      <NameplateTitle>Damp Toe</NameplateTitle>
      <NameplateHealth value={72} />
    </Nameplate>
  )
  for (const text of ["Lv3", "Lost Lamb", "A", "«Damp Toe»"])
    await expect.element(screen.getByText(text, { exact: true })).toBeVisible()
  await expect
    .element(screen.getByRole("meter", { name: "HP" }))
    .toHaveAttribute("aria-valuenow", "72")
})

test("each kind colors the name, and a missing or unknown one is an enemy", async () => {
  const kinds = ["player", "engaged", "claimed", "enemy", undefined, "toString"]
  const screen = await renderXiv(
    kinds.map((kind) => (
      <Nameplate key={String(kind)} kind={kind as NameplateKind}>
        <NameplateName>{`Kind ${kind}`}</NameplateName>
      </Nameplate>
    ))
  )
  const colors = kinds.map(
    (kind) => getComputedStyle(screen.getByText(`Kind ${kind}`).element()).color
  )
  const enemy = colors[3]
  expect(new Set(colors.slice(0, 4)).size).toBe(4)
  expect(colors.slice(4)).toEqual([enemy, enemy])
})

test("a style of your own keeps the kind's color, and can replace it", async () => {
  const plate = (style?: React.CSSProperties) => (
    <Nameplate kind="claimed" style={style}>
      <NameplateName>Behemoth</NameplateName>
    </Nameplate>
  )
  const screen = await renderXiv(plate())
  const color = () =>
    getComputedStyle(screen.getByText("Behemoth").element()).color
  const claimed = color()
  await screen.rerender(plate({ opacity: 0.5 }))
  expect(color()).toBe(claimed)
  await screen.rerender(
    plate({ "--np-fill": "rgb(1, 2, 3)" } as React.CSSProperties)
  )
  expect(color()).toBe("rgb(1, 2, 3)")
})

test("the sprout is announced as New Adventurer, the enemy mark only when named", async () => {
  const icons = (props: React.ComponentProps<typeof NameplateIcon>) => (
    <NameplateIcon {...props} />
  )
  const screen = await renderXiv(icons({}))
  const icon = screen.getByRole("img")
  await expect.element(icon).not.toBeInTheDocument()
  await screen.rerender(icons({ icon: "sprout" }))
  await expect.element(icon).toHaveAccessibleName("New Adventurer")
  await screen.rerender(icons({ icon: "sprout", "aria-label": "Novice" }))
  await expect.element(icon).toHaveAccessibleName("Novice")
  await screen.rerender(icons({ icon: "sprout", "aria-label": "" }))
  await expect.element(icon).not.toBeInTheDocument()
  await screen.rerender(icons({ "aria-label": "Aggressive" }))
  await expect.element(icon).toHaveAccessibleName("Aggressive")
})

test("two enemy marks each paint with a gradient of their own", async () => {
  const { container } = await renderXiv(
    <>
      <NameplateIcon />
      <NameplateIcon />
    </>
  )
  const marks = [...container.querySelectorAll("svg")]
  const ids = marks.map((mark) => mark.querySelector("radialGradient")!.id)
  expect(new Set(ids).size).toBe(2)
  expect(
    marks.map((mark) => mark.querySelector("path")!.getAttribute("fill"))
  ).toEqual(ids.map((id) => `url(#${id})`))
})

test("the sprout is drawn as something else than the enemy mark", async () => {
  const { container } = await renderXiv(
    <>
      <NameplateIcon icon="enemy" />
      <NameplateIcon />
      <NameplateIcon icon="sprout" />
    </>
  )
  const [enemy, unset, sprout] = Array.from(
    container.querySelectorAll("svg"),
    (mark) =>
      Array.from(mark.querySelectorAll("path"), (path) =>
        path.getAttribute("d")
      )
  )
  expect(unset).toEqual(enemy)
  expect(sprout).not.toEqual(enemy)
})

test.each([
  ["level", NameplateLevel, "Lv0"],
  ["title", NameplateTitle, "«0»"],
  ["letter", NameplateMarker, "0"],
])("an empty %s draws nothing, and 0 counts as one", async (_, Part, drawn) => {
  const screen = await renderXiv(<Part>{0}</Part>)
  expect(screen.container.textContent).toBe(drawn)
  for (const blank of [undefined, null, false, "", ["", null]]) {
    await screen.rerender(<Part>{blank}</Part>)
    expect(screen.container).toBeEmptyDOMElement()
  }
})

test.each([
  ["defeated", 0, 100, 0],
  ["hurt", 72, 100, 72],
  ["a maximum of its own", 1, 4, 25],
  ["full", 100, 100, 100],
  ["past full", 130, 100, 100],
  ["below zero", -5, 100, 0],
])("HP %s: %d of %d fills %d%%", async (_, value, max, percent) => {
  const screen = await renderXiv(
    <NameplateHealth
      value={value}
      max={max}
      aria-label="Lost Lamb HP"
      className="w-40"
    />
  )
  const meter = screen.getByRole("meter", { name: "Lost Lamb HP" })
  await expect.poll(() => filled(meter.element())).toBe(percent)
})

test("className on the HP bar can be a function of its state", async () => {
  const screen = await renderXiv(
    <NameplateHealth value={5} className={({ percent }) => `at-${percent}`} />
  )
  const meter = screen.getByRole("meter")
  await expect.element(meter).toHaveClass("at-5")
  await screen.rerender(<NameplateHealth value={5} className="mine" />)
  await expect.element(meter).toHaveClass("mine")
})
