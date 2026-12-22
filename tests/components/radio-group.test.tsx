import * as React from "react"
import { expect, test, vi } from "vitest"
import { userEvent } from "vitest/browser"

import { RadioGroup, RadioGroupItem } from "@/registry/allagan/ui/radio-group"
import { renderXiv } from "@/tests/support/render"

function LootRules({
  locked,
  ...props
}: React.ComponentProps<typeof RadioGroup> & { locked?: string }) {
  return (
    <RadioGroup aria-label="Loot Rules" {...props}>
      {["None", "Greed Only", "Lootmaster"].map((rule) => (
        <label key={rule}>
          <RadioGroupItem value={rule} disabled={rule === locked} /> {rule}
        </label>
      ))}
    </RadioGroup>
  )
}

async function renderRules(props: React.ComponentProps<typeof LootRules>) {
  const screen = await renderXiv(<LootRules {...props} />)
  return {
    screen,
    radio: (name: string) => screen.getByRole("radio", { name }),
    chosen: () =>
      screen
        .getByRole("radio", { checked: true })
        .elements()
        .map((radio) => radio.closest("label")?.textContent?.trim()),
  }
}

test("a click on a radio or its label chooses it alone", async () => {
  const onValueChange = vi.fn()
  const { screen, radio, chosen } = await renderRules({
    onValueChange: (value) => onValueChange(value),
  })
  await expect
    .element(screen.getByRole("radiogroup", { name: "Loot Rules" }))
    .toBeVisible()
  expect(chosen()).toEqual([])

  await radio("None").click()
  await expect.poll(chosen).toEqual(["None"])
  await screen.getByText("Lootmaster").click()
  await expect.poll(chosen).toEqual(["Lootmaster"])
  expect(onValueChange.mock.calls).toEqual([["None"], ["Lootmaster"]])
})

test("Tab reaches the chosen radio and arrows move the choice, round the ends and past a disabled one", async () => {
  const { radio, chosen } = await renderRules({
    defaultValue: "Lootmaster",
    locked: "Greed Only",
  })
  await userEvent.tab()
  await expect.element(radio("Lootmaster")).toHaveFocus()
  for (const [key, rule] of [
    ["{ArrowDown}", "None"],
    ["{ArrowRight}", "Lootmaster"],
    ["{ArrowUp}", "None"],
    ["{ArrowLeft}", "Lootmaster"],
  ]) {
    await userEvent.keyboard(key)
    await expect.element(radio(rule)).toHaveFocus()
    await expect.poll(chosen).toEqual([rule])
  }
})

test("with nothing chosen, Tab reaches the first radio and Space chooses it", async () => {
  const { radio, chosen } = await renderRules({})
  await userEvent.tab()
  await expect.element(radio("None")).toHaveFocus()
  expect(chosen()).toEqual([])
  await userEvent.keyboard(" ")
  await expect.poll(chosen).toEqual(["None"])
})

test("a controlled group shows its value, whatever is clicked", async () => {
  const { screen, radio, chosen } = await renderRules({ value: "None" })
  await radio("Lootmaster").click()
  await expect.element(radio("Lootmaster")).toHaveFocus()
  expect(chosen()).toEqual(["None"])
  await screen.rerender(<LootRules value="Greed Only" />)
  await expect.poll(chosen).toEqual(["Greed Only"])
})

test("a disabled group can't be changed or focused", async () => {
  const onValueChange = vi.fn()
  const { radio, chosen } = await renderRules({
    defaultValue: "None",
    disabled: true,
    onValueChange,
  })
  await expect.element(radio("None")).toBeDisabled()
  await radio("Lootmaster").click({ force: true })
  await userEvent.tab()
  await expect.element(document.body).toHaveFocus()
  expect(chosen()).toEqual(["None"])
  expect(onValueChange).not.toHaveBeenCalled()
})

test("a read-only group moves focus but not the choice", async () => {
  const { radio, chosen } = await renderRules({
    defaultValue: "None",
    readOnly: true,
  })
  await radio("Lootmaster").click()
  await userEvent.tab()
  await userEvent.tab()
  await userEvent.keyboard("{ArrowDown}")
  expect(chosen()).toEqual(["None"])
})

test("in a column 18px apart, a press just past a radio is its own, never its neighbour's", async () => {
  const screen = await renderXiv(
    <RadioGroup aria-label="Layout">
      <RadioGroupItem value="6x2" aria-label="6x2" />
      <RadioGroupItem value="4x3" aria-label="4x3" />
    </RadioGroup>
  )
  const { left, right, top, bottom } = screen
    .getByRole("radio", { name: "6x2" })
    .element()
    .getBoundingClientRect()
  const middle = (left + right) / 2
  const hit = (x: number, y: number) =>
    document
      .elementFromPoint(x, y)
      ?.closest("[role=radio]")
      ?.getAttribute("aria-label")
  expect(hit(right + 7, top + 6)).toBe("6x2")
  expect(hit(middle, bottom + 2)).toBe("6x2")
  expect(hit(middle, bottom + 4)).toBe("4x3")
})

const orb = (radio: Element) =>
  radio.querySelector("[data-slot=radio-indicator]")

test.each<[string, React.ComponentProps<typeof RadioGroupItem>["children"]]>([
  ["nothing", undefined],
  ["false", false],
  ["an empty string", ""],
  ["an empty list", [null, ""]],
  ["an empty fragment", <></>],
  ["a function that returns nothing", () => null],
  ["a function that returns an empty fragment", () => <></>],
])("a radio given %s as content keeps its gold orb", async (_, content) => {
  const screen = await renderXiv(
    <RadioGroup aria-label="Layout" defaultValue="6x2">
      <RadioGroupItem value="6x2" aria-label="6x2">
        {content}
      </RadioGroupItem>
      <RadioGroupItem value="4x3" aria-label="4x3">
        {content}
      </RadioGroupItem>
    </RadioGroup>
  )
  const radio = (name: string) => screen.getByRole("radio", { name }).element()
  expect(orb(radio("6x2"))).toBeVisible()
  expect(orb(radio("4x3"))).toBeNull()
})

test("content of its own, plain or from the state, replaces the orb", async () => {
  const screen = await renderXiv(
    <RadioGroup aria-label="Layout" defaultValue="zero">
      <RadioGroupItem value="zero" aria-label="Zero">
        {0}
      </RadioGroupItem>
      <RadioGroupItem value="drawing" aria-label="Drawing">
        <svg />
      </RadioGroupItem>
      <RadioGroupItem value="state" aria-label="State">
        {({ checked }) => (checked ? "on" : "off")}
      </RadioGroupItem>
    </RadioGroup>
  )
  const zero = screen.getByRole("radio", { name: "Zero" })
  await expect.element(zero).toHaveTextContent("0")
  expect(orb(zero.element())).toBeNull()

  const state = screen.getByRole("radio", { name: "State" })
  await expect.element(state).toHaveTextContent("off")
  await state.click()
  await expect.element(state).toHaveTextContent("on")

  const drawing = screen.getByRole("radio", { name: "Drawing" })
  await drawing.click()
  await expect.element(drawing).toBeChecked()
  expect(drawing.element().querySelector("svg")).not.toBeNull()
  expect(orb(drawing.element())).toBeNull()
})

test("className as a string or a function, ref and other props reach both parts", async () => {
  const group = React.createRef<HTMLDivElement>()
  const item = React.createRef<HTMLButtonElement>()
  const screen = await renderXiv(
    <>
      <RadioGroup ref={group} aria-label="A" className="gap-0">
        <RadioGroupItem
          ref={item}
          value="a"
          aria-label="A1"
          className="mine"
          title="Tip"
        />
      </RadioGroup>
      <RadioGroup
        aria-label="B"
        disabled
        className={({ disabled }) => (disabled ? "is-off" : "is-on")}
      >
        <RadioGroupItem
          value="b"
          aria-label="B1"
          className={({ disabled }) => (disabled ? "is-off" : "is-on")}
        />
      </RadioGroup>
    </>
  )
  const groupA = screen.getByRole("radiogroup", { name: "A" })
  await expect.element(groupA).toHaveStyle({ rowGap: "0px" })
  expect(group.current).toBe(groupA.element())
  const itemA = screen.getByRole("radio", { name: "A1" })
  await expect.element(itemA).toHaveClass("mine")
  await expect.element(itemA).toHaveAttribute("title", "Tip")
  expect(item.current).toBe(itemA.element())
  await expect
    .element(screen.getByRole("radiogroup", { name: "B" }))
    .toHaveClass("is-off")
  await expect
    .element(screen.getByRole("radio", { name: "B1" }))
    .toHaveClass("is-off")
})
