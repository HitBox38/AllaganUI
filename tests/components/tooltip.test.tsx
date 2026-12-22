import * as React from "react"
import { afterEach, beforeEach, expect, test, vi } from "vitest"
import { page, userEvent, type Locator } from "vitest/browser"

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/registry/allagan/ui/tooltip"
import { renderXiv } from "@/tests/support/render"

type Props = {
  root?: Partial<React.ComponentProps<typeof Tooltip>>
  trigger?: Partial<React.ComponentProps<typeof TooltipTrigger>>
  content?: Partial<React.ComponentProps<typeof TooltipContent>>
}

function GearSets({ root, trigger, content }: Props) {
  return (
    <div style={{ padding: 150 }}>
      <Tooltip {...root}>
        <TooltipTrigger {...trigger}>
          {trigger?.children ?? <svg aria-hidden="true" />}
        </TooltipTrigger>
        <TooltipContent {...content}>
          {(content?.children as React.ReactNode) ?? "Gear Set List"}
        </TooltipContent>
      </Tooltip>
    </div>
  )
}

const slot = page.getByRole("button")
const tooltip = page.getByRole("tooltip")
const heading = page.getByText("Character")

/* The pointer stays where the last test left it, so each one starts with it somewhere harmless.
   The press also gives the page focus, which Tab needs to count as a key press in it. */
beforeEach(async () => {
  await renderXiv(<h1>Character</h1>)
  await heading.click()
})
afterEach(() => {
  vi.useRealTimers()
})

test("it names a button that has only an icon, even before it shows", async () => {
  await renderXiv(<GearSets />)
  await expect.element(slot).toHaveAccessibleName("Gear Set List")
  await expect.element(tooltip).not.toBeInTheDocument()
})

test("it describes a button that has a name", async () => {
  await renderXiv(
    <GearSets
      trigger={{ "aria-label": "Limit Break" }}
      content={{ children: "Spend energy." }}
    />
  )
  await expect.element(slot).toHaveAccessibleName("Limit Break")
  await expect.element(slot).toHaveAccessibleDescription("Spend energy.")
})

test("it shows under the pointer, and hides when the pointer leaves", async () => {
  const onOpenChange = vi.fn()
  await renderXiv(
    <GearSets root={{ onOpenChange: (open) => onOpenChange(open) }} />
  )
  await slot.hover()
  await expect.element(tooltip).toBeVisible()
  await heading.hover()
  await expect.element(tooltip).not.toBeInTheDocument()
  expect(onOpenChange.mock.calls).toEqual([[true], [false]])
})

test.each([
  ["at once", undefined, 0],
  ["after a delay of your own", 500, 500],
])("it shows %s", async (_, delay, wait) => {
  let entered = 0
  let opened = 0
  await renderXiv(
    <GearSets
      root={{ delay, onOpenChange: () => (opened = performance.now()) }}
      trigger={{ onPointerEnter: () => (entered = performance.now()) }}
    />
  )
  vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "performance"] })
  /* Right after one tooltip closes the next shows without its delay, so time moves on first. */
  vi.advanceTimersByTime(3_600_000)
  await slot.hover()
  vi.advanceTimersByTime(5000)
  /* Vitest also moves a faked clock while it waits, so the wait is read from the clock itself. */
  expect(opened - entered).toBe(wait)
  await expect.element(tooltip).toBeVisible()
})

test("keyboard focus shows it, Escape hides it and leaves focus where it was", async () => {
  await renderXiv(<GearSets />)
  await userEvent.tab()
  await expect.element(slot).toHaveFocus()
  await expect.element(tooltip).toBeVisible()
  await userEvent.keyboard("{Escape}")
  await expect.element(tooltip).not.toBeInTheDocument()
  await expect.element(slot).toHaveFocus()
})

test("pressing the button uses it and hides the tooltip", async () => {
  const onClick = vi.fn()
  await renderXiv(<GearSets trigger={{ onClick: () => onClick() }} />)
  await slot.hover()
  await expect.element(tooltip).toBeVisible()
  await slot.click()
  await expect.element(tooltip).not.toBeInTheDocument()
  expect(onClick).toHaveBeenCalledTimes(1)
})

test("disabled keeps it closed, and the button still works", async () => {
  const onClick = vi.fn()
  await renderXiv(
    <GearSets
      root={{ disabled: true }}
      trigger={{ onClick: () => onClick() }}
    />
  )
  await slot.click()
  await userEvent.keyboard("{Enter}")
  await expect.element(tooltip).not.toBeInTheDocument()
  expect(onClick).toHaveBeenCalledTimes(2)
})

test("it floats just above the middle of the button, or where you put it", async () => {
  const box = (part: Locator) => part.element().getBoundingClientRect()
  const middle = (part: Locator) => box(part).left + box(part).width / 2
  const screen = await renderXiv(<GearSets root={{ open: true }} />)
  await expect.element(tooltip).toBeVisible()
  expect(box(slot).top - box(tooltip).bottom).toBeCloseTo(6, 0)
  expect(Math.abs(middle(tooltip) - middle(slot))).toBeLessThan(1)

  await screen.rerender(
    <GearSets
      root={{ open: true }}
      content={{ side: "bottom", align: "start", sideOffset: 12 }}
    />
  )
  await expect
    .poll(() => Math.round(box(tooltip).top - box(slot).bottom))
    .toBe(12)
  expect(box(tooltip).left).toBeCloseTo(box(slot).left, 0)
})

test("a label keeps its content on one line, a panel stacks it", async () => {
  const ui = (variant?: "panel") => (
    <GearSets
      root={{ open: true }}
      content={{
        variant,
        children: (
          <>
            <span>Limit Break</span> <span>Lv. 1</span>
          </>
        ),
      }}
    />
  )
  const top = (text: string) =>
    tooltip.getByText(text).element().getBoundingClientRect().top
  const screen = await renderXiv(ui())
  await expect.element(tooltip).toHaveAttribute("data-variant", "label")
  expect(top("Lv. 1")).toBe(top("Limit Break"))
  await screen.rerender(ui("panel"))
  await expect.element(tooltip).toHaveAttribute("data-variant", "panel")
  expect(top("Lv. 1")).toBeGreaterThan(top("Limit Break"))
})

test("className as a string or a function, ref and other props reach the tooltip", async () => {
  const ref = React.createRef<HTMLDivElement>()
  const screen = await renderXiv(
    <GearSets
      root={{ open: true }}
      content={{ ref, className: "mine", title: "Tip" }}
    />
  )
  await expect.element(tooltip).toHaveClass("mine")
  await expect.element(tooltip).toHaveAttribute("title", "Tip")
  expect(ref.current).toBe(tooltip.element())
  await screen.rerender(
    <GearSets
      root={{ open: true }}
      content={{ className: ({ open }) => (open ? "is-open" : "is-shut") }}
    />
  )
  await expect.element(tooltip).toHaveClass("is-open")
  /* It is still drawn as the label. */
  await expect.element(tooltip).toHaveStyle({ color: "rgb(255, 255, 255)" })
})
