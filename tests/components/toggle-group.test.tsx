import * as React from "react"
import { expect, test, vi } from "vitest"
import { page, userEvent } from "vitest/browser"

import {
  ToggleGroup,
  ToggleGroupItem,
} from "@/registry/allagan/ui/toggle-group"
import { renderXiv } from "@/tests/support/render"

type Props = Omit<React.ComponentProps<typeof ToggleGroup>, "onValueChange"> & {
  locked?: string
  onPress?: (value: unknown[]) => void
}

const MODES = ["List", "Tree", "Icons"]

const modes = ({ locked, onPress, ...props }: Props = {}) => (
  <ToggleGroup
    aria-label="Display mode"
    onValueChange={(value) => onPress?.(value)}
    {...props}
  >
    {MODES.map((name) => (
      <ToggleGroupItem key={name} value={name} disabled={name === locked}>
        {name}
      </ToggleGroupItem>
    ))}
  </ToggleGroup>
)

const group = page.getByRole("group", { name: "Display mode" })
const item = (name: string) => group.getByRole("button", { name })

async function expectPressed(...names: string[]) {
  for (const name of MODES)
    await expect
      .element(item(name))
      .toHaveAttribute("aria-pressed", String(names.includes(name)))
}

test("one item is pressed at a time, and a second press lets it go", async () => {
  const onPress = vi.fn()
  await renderXiv(modes({ defaultValue: ["List"], onPress }))
  await expectPressed("List")
  await item("Tree").click()
  await expectPressed("Tree")
  await item("Tree").click()
  await expectPressed()
  expect(onPress.mock.calls).toEqual([[["Tree"]], [[]]])
})

test("with multiple, items press and let go on their own", async () => {
  const onPress = vi.fn()
  await renderXiv(modes({ defaultValue: ["Icons"], multiple: true, onPress }))
  await item("List").click()
  await expectPressed("List", "Icons")
  await item("Icons").click()
  await expectPressed("List")
  expect(onPress.mock.calls).toEqual([[["List", "Icons"]], [["List"]]])
})

test.each([
  ["horizontal", "{ArrowRight}", "{ArrowLeft}", "{ArrowDown}"],
  ["vertical", "{ArrowDown}", "{ArrowUp}", "{ArrowRight}"],
] as const)(
  "a %s group is one tab stop: %s and %s move in it, not %s",
  async (orientation, next, previous, other) => {
    await renderXiv(
      <>
        {modes({ orientation, defaultValue: ["Tree"] })}
        <button>After</button>
      </>
    )
    await userEvent.tab()
    await expect.element(item("Tree")).toHaveFocus()
    for (const [key, name] of [
      [next, "Icons"],
      [other, "Icons"],
      [previous, "Tree"],
      ["{Home}", "List"],
      ["{End}", "Icons"],
    ]) {
      await userEvent.keyboard(key)
      await expect.element(item(name)).toHaveFocus()
    }
    /* Moving presses nothing; Enter and Space do. */
    await expectPressed("Tree")
    await userEvent.keyboard("{Enter}")
    await expectPressed("Icons")
    await userEvent.keyboard(" ")
    await expectPressed()
    await userEvent.tab()
    await expect
      .element(page.getByRole("button", { name: "After" }))
      .toHaveFocus()
  }
)

test("a vertical group stacks its items, a horizontal one sets them in a row", async () => {
  const screen = await renderXiv(modes())
  const step = () => {
    const [a, b] = ["List", "Tree"].map((name) =>
      item(name).element().getBoundingClientRect()
    )
    return { right: b.left >= a.right, down: b.top >= a.bottom }
  }
  expect(step()).toEqual({ right: true, down: false })
  for (const variant of ["default", "outline"] as const) {
    await screen.rerender(modes({ orientation: "vertical", variant }))
    await expect.poll(step).toEqual({ right: false, down: true })
  }
})

test("a disabled item can be reached but not pressed", async () => {
  const onPress = vi.fn()
  await renderXiv(modes({ locked: "Tree", onPress }))
  await expect.element(item("Tree")).toBeDisabled()
  await item("Tree").click({ force: true })
  await item("List").click()
  await userEvent.keyboard("{ArrowRight}")
  await expect.element(item("Tree")).toHaveFocus()
  await userEvent.keyboard("{Enter} ")
  await expectPressed("List")
  expect(onPress.mock.calls).toEqual([[["List"]]])
})

test("a disabled group keeps what is pressed, and its tab stop", async () => {
  const onPress = vi.fn()
  await renderXiv(modes({ defaultValue: ["List"], disabled: true, onPress }))
  for (const name of MODES) await expect.element(item(name)).toBeDisabled()
  await item("Tree").click({ force: true })
  await userEvent.tab()
  await userEvent.keyboard("{End}")
  await expect.element(item("Icons")).toHaveFocus()
  await userEvent.keyboard("{Enter}")
  await expectPressed("List")
  expect(onPress).not.toHaveBeenCalled()
})

test("a controlled group shows its prop, whatever is clicked", async () => {
  const onPress = vi.fn()
  const screen = await renderXiv(modes({ value: ["List"], onPress }))
  await item("Tree").click()
  await expect.poll(() => onPress.mock.calls).toEqual([[["Tree"]]])
  await expectPressed("List")
  await screen.rerender(modes({ value: ["Tree"], onPress }))
  await expectPressed("Tree")
})

test.each([
  ["default", undefined, 0],
  ["outline", undefined, 4],
  ["outline", 0, 0],
  ["default", 2, 8],
  ["default", 0.5, 2],
  ["outline", -1, 4],
  ["outline", NaN, 4],
  ["default", Infinity, 0],
] as const)(
  "%s, spacing %s: the items sit %dpx apart",
  async (variant, spacing, gap) => {
    await renderXiv(modes({ variant, spacing }))
    const { right } = item("List").element().getBoundingClientRect()
    const { left } = item("Tree").element().getBoundingClientRect()
    expect(left - right).toBeCloseTo(gap, 1)
  }
)

test("items take the group's variant and size, or their own", async () => {
  await renderXiv(
    <>
      <ToggleGroup aria-label="Display mode" variant="outline" size="sm">
        <ToggleGroupItem value="a">List</ToggleGroupItem>
        <ToggleGroupItem value="b" variant="default" size="lg">
          Tree
        </ToggleGroupItem>
      </ToggleGroup>
      <ToggleGroup variant={null} size={null}>
        <ToggleGroupItem value="c">Neither</ToggleGroupItem>
      </ToggleGroup>
      <ToggleGroupItem>Alone</ToggleGroupItem>
    </>
  )
  const look = (name: string) => {
    const button = page.getByRole("button", { name }).element() as HTMLElement
    return {
      variant: button.dataset.variant,
      size: button.dataset.size,
      text: getComputedStyle(button).fontSize,
      /* The corner mark of the Party Finder's tiles. */
      mark: button.querySelector("[data-slot=toggle-group-item-mark]") !== null,
    }
  }
  expect(look("List")).toEqual({
    variant: "outline",
    size: "sm",
    text: "12px",
    mark: true,
  })
  expect(look("Tree")).toEqual({
    variant: "default",
    size: "lg",
    text: "14px",
    mark: false,
  })
  const plain = {
    variant: "default",
    size: "default",
    text: "13px",
    mark: false,
  }
  expect(look("Neither")).toEqual(plain)
  expect(look("Alone")).toEqual(plain)
})

test("the group and its items can be functions of their state", async () => {
  await renderXiv(
    <ToggleGroup
      aria-label="Display mode"
      variant="outline"
      defaultValue={["a"]}
      className={({ value }) => `chosen-${value}`}
      style={({ value }) => ({ opacity: value.length ? 1 : 0.5 })}
    >
      {({ value }) => (
        <>
          <ToggleGroupItem
            value="a"
            className={({ pressed }) => (pressed ? "is-on" : "is-off")}
          >
            {({ pressed }) => (pressed ? "Shown" : "Hidden")}
          </ToggleGroupItem>
          <ToggleGroupItem value="b">Chosen: {value}</ToggleGroupItem>
        </>
      )}
    </ToggleGroup>
  )
  await expect.element(item("Chosen: a")).toBeVisible()
  await expect.element(item("Shown")).toHaveClass("is-on", "inline-flex")
  await expect.element(group).toHaveClass("chosen-a", "flex")
  await expect.element(group).toHaveStyle({ opacity: "1", columnGap: "4px" })
  await item("Shown").click()
  await expect.element(item("Hidden")).toHaveClass("is-off", "inline-flex")
  await expect.element(group).toHaveStyle({ opacity: "0.5", columnGap: "4px" })
})

test("className, style, ref and other props reach the group and its items", async () => {
  const groupRef = React.createRef<HTMLDivElement>()
  const itemRef = React.createRef<HTMLButtonElement>()
  await renderXiv(
    <ToggleGroup
      ref={groupRef}
      aria-label="Display mode"
      spacing={1}
      className="mine"
      style={{ opacity: 0.5 }}
    >
      <ToggleGroupItem ref={itemRef} value="a" className="mine" title="Tip">
        List
      </ToggleGroupItem>
    </ToggleGroup>
  )
  await expect.element(group).toHaveClass("mine", "flex")
  await expect.element(group).toHaveStyle({ opacity: "0.5", columnGap: "4px" })
  await expect.element(item("List")).toHaveClass("mine", "inline-flex")
  await expect.element(item("List")).toHaveAttribute("title", "Tip")
  expect(groupRef.current).toBe(group.element())
  expect(itemRef.current).toBe(item("List").element())
})
