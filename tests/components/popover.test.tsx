import * as React from "react"
import { expect, test, vi } from "vitest"
import { page, userEvent, type Locator } from "vitest/browser"

import { Button } from "@/registry/allagan/ui/button"
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/registry/allagan/ui/popover"
import { renderXiv } from "@/tests/support/render"

type Props = {
  root?: Partial<React.ComponentProps<typeof Popover>>
  content?: Partial<React.ComponentProps<typeof PopoverContent>>
  disabled?: boolean
  onApply?: () => void
}

function Filters({ root, content, disabled, onApply }: Props) {
  return (
    <div style={{ padding: 150 }}>
      <Popover {...root}>
        <PopoverTrigger disabled={disabled} render={<Button />}>
          Filter
        </PopoverTrigger>
        <PopoverContent {...content}>
          <PopoverHeader>
            <PopoverTitle>Filter Conditions</PopoverTitle>
            <PopoverDescription>Applies to this list only.</PopoverDescription>
          </PopoverHeader>
          <label>
            <input type="checkbox" /> Hide Completed Recipes
          </label>
          <PopoverClose render={<Button />} onClick={onApply}>
            Apply
          </PopoverClose>
        </PopoverContent>
      </Popover>
      <p>Crafting Log</p>
    </div>
  )
}

const trigger = page.getByRole("button", { name: "Filter" })
const panel = page.getByRole("dialog", { name: "Filter Conditions" })

test.each(["{Enter}", " "])(
  "the key '%s' opens a panel named and described by its parts",
  async (key) => {
    await renderXiv(<Filters />)
    await expect.element(panel).not.toBeInTheDocument()
    await userEvent.tab()
    await expect.element(trigger).toHaveFocus()
    await expect.element(trigger).toHaveAttribute("aria-expanded", "false")
    await userEvent.keyboard(key)
    await expect.element(panel).toBeVisible()
    await expect.element(trigger).toHaveAttribute("aria-expanded", "true")
    await expect
      .element(panel)
      .toHaveAccessibleDescription("Applies to this list only.")
    await expect.element(panel.getByRole("checkbox")).toHaveFocus()
  }
)

test.each([
  ["Escape", () => userEvent.keyboard("{Escape}")],
  ["the trigger", () => trigger.click()],
  [
    "a PopoverClose",
    () => panel.getByRole("button", { name: "Apply" }).click(),
  ],
  ["a press outside", () => page.getByText("Crafting Log").click()],
])("%s closes it and gives focus back to the trigger", async (_, close) => {
  const onOpenChange = vi.fn()
  await renderXiv(
    <Filters
      root={{ onOpenChange: (open) => onOpenChange(open) }}
      content={{ side: "top" }}
    />
  )
  await trigger.click()
  await expect.element(panel).toBeVisible()
  await close()
  await expect.element(panel).not.toBeInTheDocument()
  await expect.element(trigger).toHaveFocus()
  expect(onOpenChange.mock.calls).toEqual([[true], [false]])
})

test("the controls inside work without closing it, and Apply runs its own handler", async () => {
  const onApply = vi.fn()
  await renderXiv(<Filters onApply={() => onApply()} />)
  await trigger.click()
  await panel.getByRole("checkbox").click()
  await expect.element(panel.getByRole("checkbox")).toBeChecked()
  await expect.element(panel).toBeVisible()
  await panel.getByRole("button", { name: "Apply" }).click()
  await expect.element(panel).not.toBeInTheDocument()
  expect(onApply).toHaveBeenCalledTimes(1)
})

test("the panel hangs from the trigger's left edge, or opens where you put it", async () => {
  const box = (part: Locator) => part.element().getBoundingClientRect()
  const screen = await renderXiv(<Filters root={{ defaultOpen: true }} />)
  await expect.element(panel).toBeVisible()
  expect(box(panel).top - box(trigger).bottom).toBeCloseTo(4, 0)
  expect(box(panel).left).toBeCloseTo(box(trigger).left, 0)

  await screen.rerender(
    <Filters
      content={{
        side: "right",
        align: "start",
        sideOffset: 20,
        alignOffset: 5,
      }}
    />
  )
  await expect
    .poll(() => Math.round(box(panel).left - box(trigger).right))
    .toBe(20)
  expect(box(panel).top - box(trigger).top).toBeCloseTo(5, 0)
})

test("a disabled trigger doesn't open it", async () => {
  await renderXiv(<Filters disabled />)
  await expect.element(trigger).toBeDisabled()
  await trigger.click({ force: true })
  await expect.element(panel).not.toBeInTheDocument()
})

test("a controlled popover follows its prop and only asks to close", async () => {
  const onOpenChange = vi.fn()
  const ui = (open: boolean) => (
    <Filters root={{ open, onOpenChange: (next) => onOpenChange(next) }} />
  )
  const screen = await renderXiv(ui(true))
  await expect.element(panel).toBeVisible()
  await userEvent.keyboard("{Escape}")
  await expect.poll(() => onOpenChange.mock.calls).toEqual([[false]])
  await expect.element(panel).toBeVisible()
  await screen.rerender(ui(false))
  await expect.element(panel).not.toBeInTheDocument()
})

test("className as a string or a function, ref and other props reach the panel", async () => {
  const ref = React.createRef<HTMLDivElement>()
  const screen = await renderXiv(
    <Filters
      root={{ defaultOpen: true }}
      content={{ ref, className: "mine", title: "Tip" }}
    />
  )
  await expect.element(panel).toHaveClass("mine")
  await expect.element(panel).toHaveAttribute("title", "Tip")
  expect(ref.current).toBe(panel.element())
  await screen.rerender(
    <Filters
      content={{ className: ({ open }) => (open ? "is-open" : "is-shut") }}
    />
  )
  await expect.element(panel).toHaveClass("is-open")
  /* It is still drawn as the window. */
  await expect.element(panel).not.toHaveStyle({ backgroundImage: "none" })
})
