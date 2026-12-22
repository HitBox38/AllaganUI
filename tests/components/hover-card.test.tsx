import * as React from "react"
import { afterEach, beforeEach, expect, test, vi } from "vitest"
import { page, userEvent, type Locator } from "vitest/browser"

import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/registry/allagan/ui/hover-card"
import { renderXiv } from "@/tests/support/render"

type Props = {
  root?: Partial<React.ComponentProps<typeof HoverCard>>
  trigger?: Partial<React.ComponentProps<typeof HoverCardTrigger>>
  content?: Partial<React.ComponentProps<typeof HoverCardContent>>
}

function Item({ root, trigger, content }: Props) {
  return (
    <div style={{ padding: 200 }}>
      <HoverCard {...root}>
        <HoverCardTrigger href="#roll" {...trigger}>
          Orchestrion Roll
        </HoverCardTrigger>
        <HoverCardContent data-testid="card" {...content}>
          <p>Use to add to your orchestrion list.</p>
          <a href="#shop">Shop Selling Price</a>
        </HoverCardContent>
      </HoverCard>
    </div>
  )
}

const trigger = page.getByRole("link", { name: "Orchestrion Roll" })
const card = page.getByTestId("card")
const heading = page.getByText("Inventory")

/* The pointer stays where the last test left it, so each one starts with it somewhere harmless.
   The press also gives the page focus, which Tab needs to count as a key press in it. */
beforeEach(async () => {
  await renderXiv(<h1>Inventory</h1>)
  await heading.click()
})
afterEach(() => {
  vi.useRealTimers()
})

test.each([
  ["0.3 seconds", undefined, 300],
  ["a delay of your own", 1000, 1000],
])("resting on the item for %s shows its card", async (_, delay, wait) => {
  let entered = 0
  let opened = 0
  await renderXiv(
    <Item
      root={{ delay, onOpenChange: () => (opened = performance.now()) }}
      trigger={{ onPointerEnter: () => (entered = performance.now()) }}
    />
  )
  vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "performance"] })
  /* Right after one card closes the next shows without its delay, so time moves on first. */
  vi.advanceTimersByTime(3_600_000)
  await trigger.hover()
  vi.advanceTimersByTime(5000)
  /* Vitest also moves a faked clock while it waits, so the wait is read from the clock itself. */
  expect(opened - entered).toBe(wait)
  await expect.element(card).toBeVisible()
})

test("the pointer can move into the card, and leaving both closes it", async () => {
  const onOpenChange = vi.fn()
  await renderXiv(
    <Item root={{ delay: 0, onOpenChange: (open) => onOpenChange(open) }} />
  )
  await trigger.hover()
  await expect.element(card).toBeVisible()
  await card.getByRole("link").hover()
  await expect.element(card).toBeVisible()
  await heading.hover()
  await expect.element(card).not.toBeInTheDocument()
  expect(onOpenChange.mock.calls).toEqual([[true], [false]])
})

test("keyboard focus shows it too, Tab goes into it, Escape closes it", async () => {
  await renderXiv(<Item root={{ delay: 0 }} />)
  await userEvent.tab()
  await expect.element(trigger).toHaveFocus()
  await expect.element(card).toBeVisible()
  await userEvent.tab()
  await expect.element(card.getByRole("link")).toHaveFocus()
  await userEvent.keyboard("{Escape}")
  await expect.element(card).not.toBeInTheDocument()
  await expect.element(trigger).toHaveFocus()
})

test("the item stays a working link, and disabled leaves only that", async () => {
  const onOpenChange = vi.fn()
  await renderXiv(<Item root={{ disabled: true, delay: 0, onOpenChange }} />)
  await expect.element(trigger).toHaveAttribute("href", "#roll")
  await trigger.click()
  expect(location.hash).toBe("#roll")
  await userEvent.tab()
  await expect.element(card).not.toBeInTheDocument()
  expect(onOpenChange).not.toHaveBeenCalled()
})

test("the card hangs from the item's left edge, or opens where you put it", async () => {
  const box = (part: Locator) => part.element().getBoundingClientRect()
  const screen = await renderXiv(<Item root={{ open: true }} />)
  await expect.element(card).toBeVisible()
  expect(box(card).top - box(trigger).bottom).toBeCloseTo(6, 0)
  expect(box(card).left).toBeCloseTo(box(trigger).left, 0)

  await screen.rerender(
    <Item
      root={{ open: true }}
      content={{ side: "right", align: "start", sideOffset: 7, alignOffset: 5 }}
    />
  )
  await expect
    .poll(() => Math.round(box(card).left - box(trigger).right))
    .toBe(7)
  expect(box(card).top - box(trigger).top).toBeCloseTo(5, 0)
})

test("a controlled card can stay when the pointer leaves, and still close on Escape", async () => {
  function Pinned() {
    const [open, setOpen] = React.useState(true)
    return (
      <Item
        root={{
          open,
          onOpenChange: (next, details) =>
            details.reason === "trigger-hover"
              ? details.cancel()
              : setOpen(next),
        }}
      />
    )
  }
  await renderXiv(<Pinned />)
  await expect.element(card).toBeVisible()
  await trigger.hover()
  await heading.hover()
  await expect.element(card).toBeVisible()
  await userEvent.keyboard("{Escape}")
  await expect.element(card).not.toBeInTheDocument()
})

test("className as a string or a function, ref and other props reach the card", async () => {
  const ref = React.createRef<HTMLDivElement>()
  const screen = await renderXiv(
    <Item root={{ open: true }} content={{ ref, className: "mine w-96" }} />
  )
  await expect.element(card).toHaveClass("mine", "w-96")
  await expect.element(card).toHaveStyle({ width: "384px" })
  expect(ref.current).toBe(card.element())
  await screen.rerender(
    <Item
      root={{ open: true }}
      content={{ className: ({ open }) => (open ? "is-open" : "is-shut") }}
    />
  )
  await expect.element(card).toHaveClass("is-open")
  /* It is still drawn as the panel. */
  await expect.element(card).not.toHaveStyle({ backgroundImage: "none" })
})
