import { expect, test } from "vitest"

import {
  DutyList,
  DutyListIcon,
  DutyListObjective,
  DutyListQuest,
  DutyListTitle,
} from "@/registry/allagan/ui/duty-list"
import { renderXiv } from "@/tests/support/render"

/* Draws the container's icon, and tells the colour at a point of its own grid. */
async function drawing(container: Element) {
  const svg = container.querySelector("svg")!
  const { width, height } = svg.viewBox.baseVal
  const image = new Image()
  const source = new XMLSerializer().serializeToString(svg)
  image.src = `data:image/svg+xml,${encodeURIComponent(source)}`
  await image.decode()
  const canvas = new OffscreenCanvas(width * 10, height * 10)
  const context = canvas.getContext("2d")!
  context.drawImage(image, 0, 0, canvas.width, canvas.height)
  return (x: number, y: number) => {
    const [red, green, blue, alpha] = context.getImageData(
      x * 10,
      y * 10,
      1,
      1
    ).data
    if (alpha < 128) return "nothing"
    const most = Math.max(red, green, blue)
    return most === red ? "bronze" : most === green ? "green" : "blue"
  }
}

/* The colour of a quest marker's face, its shape (a drop has a tip where the disc has nothing), and the
   + badge at its lower left. */
async function marker(container: Element) {
  const at = await drawing(container)
  const shape = at(12, 21.5) === "nothing" ? "disc" : "drop"
  const badge = at(3.6, 16.8) === "nothing" ? "" : " with a badge"
  return `${at(8.5, 8)} ${shape}${badge}`
}

test("quests are items of a list named Duty List, or as you name it", async () => {
  const quests = (label?: string) => (
    <DutyList aria-label={label}>
      <DutyListQuest>Close to Home</DutyListQuest>
      <DutyListQuest>Way of the Conjurer</DutyListQuest>
    </DutyList>
  )
  const screen = await renderXiv(quests())
  const list = screen.getByRole("list", { name: "Duty List" })
  await expect.poll(() => list.getByRole("listitem").all()).toHaveLength(2)
  await screen.rerender(quests("Tracked quests"))
  await expect
    .element(screen.getByRole("list", { name: "Tracked quests" }))
    .toBeVisible()
})

test.each([
  ["msq", "Main scenario quest", "blue disc"],
  ["side", "Side quest", "bronze drop"],
  ["feature", "Feature quest", "blue drop with a badge"],
  ["report", "Ready to turn in", "green drop"],
] as const)(
  "a %s quest is read out as %s and marked with a %s",
  async (kind, spoken, drawn) => {
    const { container } = await renderXiv(
      <DutyListTitle kind={kind}>Close to Home</DutyListTitle>
    )
    expect(container).toHaveTextContent(`Close to Home, ${spoken}`)
    expect(await marker(container)).toBe(drawn)
    expect(container.querySelector("svg")).toHaveAttribute(
      "aria-hidden",
      "true"
    )
  }
)

test.each([
  ["no kind", undefined],
  ["an unknown kind", "guildleve"],
  ["a name every object has", "toString"],
])("%s is a side quest", async (_, kind) => {
  const { container } = await renderXiv(
    <DutyListTitle kind={kind as "side"}>Lost Kupo Nuts</DutyListTitle>
  )
  expect(container).toHaveTextContent("Lost Kupo Nuts, Side quest")
  expect(await marker(container)).toBe("bronze drop")
})

test("a marker on its own is a side quest's unless it is given a kind", async () => {
  const { container, rerender } = await renderXiv(<DutyListIcon />)
  expect(await marker(container)).toBe("bronze drop")
  await rerender(<DutyListIcon kind="report" />)
  expect(await marker(container)).toBe("green drop")
})

test("a gold title is lettered apart from the plain white one", async () => {
  const screen = await renderXiv(
    <>
      <DutyListTitle kindLabel="">Plain</DutyListTitle>
      <DutyListTitle kindLabel="" tone="white">
        White
      </DutyListTitle>
      <DutyListTitle kindLabel="" tone="gold">
        Gold
      </DutyListTitle>
    </>
  )
  const letters = (name: string) =>
    getComputedStyle(screen.getByText(name).element()).textShadow
  expect(letters("Plain")).toBe(letters("White"))
  expect(letters("Gold")).not.toBe(letters("White"))
})

test("the marker can be read out in your own words, or not at all", async () => {
  const title = (kindLabel: string) => (
    <DutyListTitle kind="msq" kindLabel={kindLabel}>
      Close to Home
    </DutyListTitle>
  )
  const { container, rerender } = await renderXiv(title("Épopée"))
  expect(container.textContent).toBe("Close to Home, Épopée")
  await rerender(title(""))
  expect(container.textContent).toBe("Close to Home")
})

test("a finished objective says so, dims, and swaps its arrow for a check", async () => {
  const step = (complete?: boolean) => (
    <DutyListObjective complete={complete}>
      Visit the Conjurers&apos; Guild.
    </DutyListObjective>
  )
  const { container, getByText, rerender } = await renderXiv(step())
  const text = getByText("Visit the Conjurers' Guild.")
  const color = () => getComputedStyle(text.element()).color
  const bright = color()
  /* The arrow's back is at the left; a check only reaches the top at the right. */
  const drawn = async () => {
    const at = await drawing(container)
    return at(13.4, 4.2) !== "nothing"
      ? "check"
      : at(4.8, 4.2) !== "nothing"
        ? "arrow"
        : "neither"
  }
  await expect.element(text).toBeVisible()
  await expect.element(getByText("(complete)")).not.toBeInTheDocument()
  expect(await drawn()).toBe("arrow")
  await rerender(step(true))
  await expect.element(text).toBeVisible()
  await expect.element(getByText("(complete)")).toBeInTheDocument()
  expect(await drawn()).toBe("check")
  expect(color()).not.toBe(bright)
})

test("each marker is painted with gradients of its own", async () => {
  /* Two markers sharing an id would lose their paint when the first one is hidden. */
  const { container } = await renderXiv(
    <>
      <DutyListIcon kind="msq" />
      <DutyListIcon kind="report" />
      <DutyListIcon kind="feature" />
    </>
  )
  const ids = [...container.querySelectorAll("[id]")].map(({ id }) => id)
  expect(new Set(ids).size).toBe(ids.length)
  for (const svg of container.querySelectorAll("svg")) {
    const paints = [...svg.outerHTML.matchAll(/url\(#(.+?)\)/g)]
    expect(paints.length).toBeGreaterThan(0)
    for (const [, id] of paints)
      expect(svg.querySelector(`[id="${id}"]`)).not.toBeNull()
  }
})
