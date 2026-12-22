import { expect, test, vi } from "vitest"
import { userEvent } from "vitest/browser"

import {
  CharacterAttribute,
  CharacterClass,
  CharacterEquipmentSlot,
  CharacterGearButton,
  CharacterGearSet,
  CharacterGearSetCaption,
  CharacterGearSets,
  CharacterGearSetsButton,
  CharacterModel,
  CharacterParameter,
  CharacterWindow,
} from "@/registry/allagan/ui/character-window"
import { renderXiv } from "@/tests/support/render"

test("the window is headed by the character's name and has a cross only when it can close", async () => {
  const onClose = vi.fn()
  const screen = await renderXiv(
    <CharacterWindow name="Final Fantasy" onClose={onClose} />
  )
  await expect
    .element(screen.getByRole("heading", { name: "Final Fantasy" }))
    .toBeVisible()
  await screen.getByRole("button", { name: "Close" }).click()
  expect(onClose).toHaveBeenCalledTimes(1)
  await screen.rerender(<CharacterWindow name="Final Fantasy" />)
  await expect.element(screen.getByRole("button")).not.toBeInTheDocument()
})

test("a parameter is a named group with its current value over its maximum", async () => {
  const screen = await renderXiv(
    <CharacterParameter label="MP" tone="mp" value={0} max="10000" />
  )
  const group = screen.getByRole("group", { name: "MP" })
  const top = (text: string) =>
    group.getByText(text, { exact: true }).element().getBoundingClientRect().top
  expect(top("0")).toBeLessThan(top("10000"))
})

test("only a boosted attribute's name changes colour", async () => {
  const screen = await renderXiv(
    <>
      <CharacterAttribute label="Strength" value={20} />
      <CharacterAttribute label="Intelligence" value={35} highlight />
    </>
  )
  const color = (text: string) =>
    getComputedStyle(screen.getByText(text).element()).color
  expect(color("Strength")).toBe(color("20"))
  expect(color("35")).toBe(color("20"))
  expect(color("Intelligence")).not.toBe(color("Strength"))
})

/* The bar has no role: it is the only part of a slot sized by a style. */
const bar = (container: Element) =>
  container.querySelector<HTMLElement>("[style*=height]")

test.each([
  [undefined, 100],
  [1, 100],
  [0.456, 46],
  [0, 0],
  [1.5, 100],
  [-1, 0],
  [NaN, 0],
])(
  "a condition of %s is read out and fills the bar to %d%%",
  async (condition, percent) => {
    const screen = await renderXiv(
      <CharacterEquipmentSlot aria-label="Head" condition={condition}>
        Helm
      </CharacterEquipmentSlot>
    )
    await expect
      .element(screen.getByRole("button", { name: "Head" }))
      .toHaveAccessibleDescription(`Condition ${percent}%`)
    const fill = bar(screen.container)!
    const drawn =
      fill.getBoundingClientRect().height /
      fill.parentElement!.getBoundingClientRect().height
    expect(drawn * 100).toBeCloseTo(percent, 0)
  }
)

test("a slot without a condition has no bar, and keeps its place in the column", async () => {
  const slot = (condition: number | null) => (
    <CharacterEquipmentSlot aria-label="Soul Crystal" condition={condition}>
      Crystal
    </CharacterEquipmentSlot>
  )
  const screen = await renderXiv(slot(1))
  const button = screen.getByRole("button", { name: "Soul Crystal" })
  const { left } = button.element().getBoundingClientRect()
  await screen.rerender(slot(null))
  await expect.element(button).not.toHaveAccessibleDescription()
  expect(bar(screen.container)).toBeNull()
  expect(button.element().getBoundingClientRect().left).toBe(left)
})

test.each([
  ["nothing", undefined],
  ["false", false],
  ["a list of nothing", [null, ""]],
])(
  "a slot holding %s is empty: no art, dye dot or condition",
  async (_, gear) => {
    const screen = await renderXiv(
      <>
        <p id="hint">Opens the Armoury Chest</p>
        <CharacterEquipmentSlot aria-label="Ring" aria-describedby="hint">
          {gear}
        </CharacterEquipmentSlot>
      </>
    )
    const slot = screen.getByRole("button", { name: "Ring" })
    await expect.element(slot).toHaveAttribute("data-empty")
    await expect.element(slot).toBeEmptyDOMElement()
    await expect
      .element(slot)
      .toHaveAccessibleDescription("Opens the Armoury Chest")
  }
)

test("a filled slot adds its condition to its own description, and the dot is optional", async () => {
  const slot = (dot?: boolean) => (
    <>
      <p id="hint">Opens the Armoury Chest</p>
      <CharacterEquipmentSlot
        aria-label="Ring"
        aria-describedby="hint"
        dot={dot}
      >
        {0}
      </CharacterEquipmentSlot>
    </>
  )
  const screen = await renderXiv(slot())
  const button = screen.getByRole("button", { name: "Ring" })
  await expect.element(button).toHaveTextContent("0")
  await expect.element(button).not.toHaveAttribute("data-empty")
  await expect
    .element(button)
    .toHaveAccessibleDescription("Opens the Armoury Chest Condition 100%")
  expect(button.element().childElementCount).toBe(2)
  await screen.rerender(slot(false))
  expect(button.element().childElementCount).toBe(1)
})

test("the bar is on the slot's outer side", async () => {
  const screen = await renderXiv(
    <>
      <CharacterEquipmentSlot aria-label="Head">Helm</CharacterEquipmentSlot>
      <CharacterEquipmentSlot aria-label="Ring" side="right">
        Ring
      </CharacterEquipmentSlot>
    </>
  )
  const offset = (name: string) => {
    const slot = screen.getByRole("button", { name }).element()
    return (
      bar(slot.parentElement!)!.getBoundingClientRect().left -
      slot.getBoundingClientRect().left
    )
  }
  expect(offset("Head")).toBeLessThan(0)
  expect(offset("Ring")).toBeGreaterThan(0)
})

test("gear slots and buttons answer clicks and keys, unless disabled", async () => {
  const onClick = vi.fn()
  const buttons = (disabled: boolean) => (
    <>
      <CharacterEquipmentSlot
        aria-label="Head"
        disabled={disabled}
        onClick={() => onClick("slot")}
      />
      <CharacterGearButton
        aria-label="Portrait"
        disabled={disabled}
        onClick={() => onClick("portrait")}
      />
      <CharacterGearSetsButton
        aria-label="Save"
        disabled={disabled}
        onClick={() => onClick("save")}
      />
    </>
  )
  const screen = await renderXiv(buttons(true))
  const all = screen.getByRole("button")
  for (const button of all.all()) {
    await expect.element(button).toBeDisabled()
    await button.click({ force: true })
  }
  expect(onClick).not.toHaveBeenCalled()

  await screen.rerender(buttons(false))
  await all.nth(0).click()
  await userEvent.tab()
  await userEvent.keyboard("{Enter}")
  await userEvent.tab()
  await userEvent.keyboard(" ")
  expect(onClick.mock.calls).toEqual([["slot"], ["portrait"], ["save"]])
})

test("choosing a gear set by key or click is separate from wearing it", async () => {
  const onValueChange = vi.fn()
  const screen = await renderXiv(
    <CharacterGearSets
      aria-label="Gear sets"
      defaultValue="1"
      onValueChange={(value) => onValueChange(value)}
    >
      <CharacterGearSet value="1" number={1} itemLevel={15} equipped>
        Gladiator
      </CharacterGearSet>
      <CharacterGearSet value="2" number={2} itemLevel={0}>
        {({ selected }) => (selected ? "Conjurer, chosen" : "Conjurer")}
      </CharacterGearSet>
      <CharacterGearSet value="3" number={3} itemLevel="" disabled>
        Archer
      </CharacterGearSet>
      <CharacterGearSet value="4" number={4}>
        Pugilist
      </CharacterGearSet>
    </CharacterGearSets>
  )
  const list = screen.getByRole("listbox", { name: "Gear sets" })
  const row = (name: string) => list.getByRole("option", { name, exact: true })
  const worn = row("Equipped 1 Gladiator 15")
  await expect.element(worn).toHaveAttribute("aria-selected", "true")
  await expect.element(row("3 Archer")).toBeVisible()

  await userEvent.tab()
  await userEvent.keyboard("{ArrowDown}")
  await expect
    .element(row("2 Conjurer, chosen 0"))
    .toHaveAttribute("aria-selected", "true")
  await expect.element(worn).toHaveAttribute("aria-selected", "false")
  await userEvent.keyboard("{ArrowDown}")
  await expect.element(row("4 Pugilist")).toHaveFocus()
  await worn.click()
  expect(onValueChange.mock.calls).toEqual([["2"], ["4"], ["1"]])
})

test("the class header, the gear set caption and the model say what their numbers are", async () => {
  const screen = await renderXiv(
    <>
      <CharacterGearSetCaption>1: Gladiator</CharacterGearSetCaption>
      <CharacterClass
        level={15}
        icon={0}
        weapon={
          <CharacterEquipmentSlot aria-label="Main Hand">
            Sword
          </CharacterEquipmentSlot>
        }
      >
        Gladiator
      </CharacterClass>
      <CharacterModel itemLevel={0}>Preview</CharacterModel>
    </>
  )
  await expect.element(screen.getByText("Gear Set")).toBeVisible()
  await expect.element(screen.getByText("Level 15")).toBeVisible()
  await expect
    .element(screen.getByRole("button", { name: "Main Hand" }))
    .toBeVisible()
  await expect
    .element(screen.getByText("Gladiator", { exact: true }))
    .toBeVisible()
  await expect.element(screen.getByText("0", { exact: true })).toBeVisible()
  await expect
    .element(screen.getByRole("paragraph"))
    .toHaveTextContent("Average item level0")
  await screen.rerender(<CharacterModel itemLevel="">Preview</CharacterModel>)
  await expect.element(screen.getByText("Preview")).toBeVisible()
  await expect.element(screen.getByRole("paragraph")).not.toBeInTheDocument()
})
