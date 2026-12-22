import * as React from "react"
import { expect, test, vi } from "vitest"
import { userEvent } from "vitest/browser"

import { Checkbox } from "@/registry/allagan/ui/checkbox"
import { renderXiv } from "@/tests/support/render"

test("a click and Space tick and untick it", async () => {
  const onCheckedChange = vi.fn()
  const screen = await renderXiv(
    <Checkbox
      aria-label="Display HP"
      onCheckedChange={(checked) => onCheckedChange(checked)}
    />
  )
  const box = screen.getByRole("checkbox", { name: "Display HP" })
  await expect.element(box).not.toBeChecked()

  await box.click()
  await expect.element(box).toBeChecked()
  await userEvent.keyboard(" ")
  await expect.element(box).not.toBeChecked()
  expect(onCheckedChange.mock.calls).toEqual([[true], [false]])
})

test("its label ticks it", async () => {
  const screen = await renderXiv(
    <label>
      <Checkbox /> Display MP
    </label>
  )
  await screen.getByText("Display MP").click()
  await expect
    .element(screen.getByRole("checkbox", { name: "Display MP" }))
    .toBeChecked()
})

test("a controlled box shows its prop, whatever is clicked", async () => {
  const box = (checked: boolean) => (
    <Checkbox aria-label="Display TP" checked={checked} />
  )
  const screen = await renderXiv(box(false))
  const checkbox = screen.getByRole("checkbox")
  await checkbox.click()
  await expect.element(checkbox).not.toBeChecked()
  await screen.rerender(box(true))
  await expect.element(checkbox).toBeChecked()
})

test("a disabled box can't be ticked or focused", async () => {
  const onCheckedChange = vi.fn()
  const screen = await renderXiv(
    <Checkbox aria-label="Locked" disabled onCheckedChange={onCheckedChange} />
  )
  const box = screen.getByRole("checkbox")
  await expect.element(box).toBeDisabled()
  await box.click({ force: true })
  await userEvent.tab()
  await expect.element(box).not.toHaveFocus()
  await expect.element(box).not.toBeChecked()
  expect(onCheckedChange).not.toHaveBeenCalled()
})

const fill = (box: Element) => box.querySelector("[data-checkbox-fill]")

type Content = React.ComponentProps<typeof Checkbox>["children"]

test.each<[string, Content]>([
  ["nothing", undefined],
  ["false", false],
  ["an empty string", ""],
  ["an empty fragment", <></>],
  ["a function that returns nothing", () => null],
  ["a function that returns an empty fragment", () => <></>],
])(
  "a ticked box given %s as content keeps its gold fill",
  async (_, content) => {
    const screen = await renderXiv(
      <Checkbox aria-label="Marked" defaultChecked>
        {content}
      </Checkbox>
    )
    expect(fill(screen.getByRole("checkbox").element())).toBeVisible()
  }
)

test("content of its own, plain or from the state, replaces the fill", async () => {
  const screen = await renderXiv(
    <>
      <Checkbox aria-label="Zero" defaultChecked>
        {0}
      </Checkbox>
      <Checkbox aria-label="Drawing" defaultChecked>
        <svg />
      </Checkbox>
      <Checkbox aria-label="State">
        {({ checked }) => (checked ? "on" : "off")}
      </Checkbox>
    </>
  )
  const zero = screen.getByRole("checkbox", { name: "Zero" })
  await expect.element(zero).toHaveTextContent("0")
  expect(fill(zero.element())).toBeNull()
  const drawing = screen.getByRole("checkbox", { name: "Drawing" }).element()
  expect(drawing.querySelector("svg")).not.toBeNull()
  expect(fill(drawing)).toBeNull()

  const state = screen.getByRole("checkbox", { name: "State" })
  await expect.element(state).toHaveTextContent("off")
  await state.click()
  await expect.element(state).toHaveTextContent("on")
})

test("className as a string or a function, ref and other props reach the box", async () => {
  const ref = React.createRef<HTMLButtonElement>()
  const screen = await renderXiv(
    <>
      <Checkbox ref={ref} aria-label="A" className="mine" title="Tip" />
      <Checkbox
        aria-label="B"
        defaultChecked
        className={({ checked }) => (checked ? "is-on" : "is-off")}
      />
    </>
  )
  const box = screen.getByRole("checkbox", { name: "A" })
  await expect.element(box).toHaveClass("mine")
  await expect.element(box).toHaveAttribute("title", "Tip")
  expect(ref.current).toBe(box.element())
  await expect
    .element(screen.getByRole("checkbox", { name: "B" }))
    .toHaveClass("is-on")
})
