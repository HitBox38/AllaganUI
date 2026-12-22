import { expect, test } from "vitest"

import {
  DutyList,
  DutyListIcon,
  DutyListObjective,
  DutyListQuest,
  DutyListTitle,
} from "@/registry/allagan/ui/duty-list"
import { renderXiv } from "@/tests/support/render"

const marker = (container: HTMLElement) =>
  container.querySelector("[data-slot=duty-list-icon]")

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
  ["msq", "Main scenario quest"],
  ["side", "Side quest"],
  ["feature", "Feature quest"],
  ["report", "Ready to turn in"],
] as const)(
  "a %s quest has its marker, read out as %s",
  async (kind, spoken) => {
    const { container } = await renderXiv(
      <DutyListTitle kind={kind}>Close to Home</DutyListTitle>
    )
    expect(container).toHaveTextContent(`Close to Home, ${spoken}`)
    expect(marker(container)).toHaveAttribute("data-kind", kind)
    expect(marker(container)).toHaveAttribute("aria-hidden", "true")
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
  expect(marker(container)).toHaveAttribute("data-kind", "side")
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

test("a finished objective says so and swaps its arrow for a check", async () => {
  const step = (complete?: boolean) => (
    <DutyListObjective complete={complete}>
      Visit the Conjurers&apos; Guild.
    </DutyListObjective>
  )
  const { container, rerender } = await renderXiv(step())
  const drawn = () => container.querySelector("path")!.getAttribute("d")
  const arrow = drawn()
  expect(container.textContent).toBe("Visit the Conjurers' Guild.")
  await rerender(step(true))
  expect(container.textContent).toBe("Visit the Conjurers' Guild.(complete)")
  expect(drawn()).not.toBe(arrow)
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
