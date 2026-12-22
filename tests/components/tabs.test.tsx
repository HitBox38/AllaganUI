import * as React from "react"
import { expect, test, vi } from "vitest"
import { page, userEvent } from "vitest/browser"

import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/registry/allagan/ui/tabs"
import { renderXiv } from "@/tests/support/render"

type Props = Omit<React.ComponentProps<typeof Tabs>, "onValueChange"> & {
  variant?: "default" | "line"
  locked?: string
  onOpen?: (value: string | null) => void
}

const PAGES = ["Display", "Sharing", "Cross"]

const settings = ({ variant, locked, onOpen, ...props }: Props = {}) => (
  <Tabs onValueChange={(value) => onOpen?.(value)} {...props}>
    <TabsList aria-label="Hotbar settings" variant={variant}>
      {PAGES.map((name) => (
        <TabsTrigger key={name} value={name} disabled={name === locked}>
          {name}
        </TabsTrigger>
      ))}
    </TabsList>
    {PAGES.map((name) => (
      <TabsContent key={name} value={name}>
        {name} page
      </TabsContent>
    ))}
  </Tabs>
)

const tab = (name: string) => page.getByRole("tab", { name })
const panel = page.getByRole("tabpanel")

async function expectOpen(name: string) {
  await expect.element(tab(name)).toHaveAttribute("aria-selected", "true")
  await expect.element(panel).toHaveAccessibleName(name)
  await expect.element(panel).toHaveTextContent(`${name} page`)
}

test.each([
  ["angled", "default", "horizontal"],
  ["angled", "default", "vertical"],
  ["line", "line", "horizontal"],
  ["line", "line", "vertical"],
] as const)(
  "a click opens the page of %s tabs (%s, %s)",
  async (_, variant, orientation) => {
    const onOpen = vi.fn()
    await renderXiv(settings({ variant, orientation, onOpen }))
    await expectOpen("Display")
    await tab("Cross").click()
    await expectOpen("Cross")
    expect(onOpen.mock.calls).toEqual([["Cross"]])
  }
)

test.each([
  ["horizontal", "{ArrowRight}", "{ArrowLeft}", "{ArrowDown}"],
  ["vertical", "{ArrowDown}", "{ArrowUp}", "{ArrowRight}"],
] as const)(
  "%s tabs open with %s, %s, Home and End, not %s",
  async (orientation, next, previous, other) => {
    await renderXiv(settings({ orientation, defaultValue: "Display" }))
    await userEvent.tab()
    await expect.element(tab("Display")).toHaveFocus()
    for (const [key, name] of [
      [next, "Sharing"],
      [other, "Sharing"],
      [previous, "Display"],
      ["{End}", "Cross"],
      ["{Home}", "Display"],
    ]) {
      await userEvent.keyboard(key)
      await expect.element(tab(name)).toHaveFocus()
      await expectOpen(name)
    }
  }
)

test("a disabled tab takes focus from the arrow keys but doesn't open", async () => {
  const onOpen = vi.fn()
  await renderXiv(settings({ locked: "Sharing", onOpen }))
  await expect.element(tab("Sharing")).toBeDisabled()
  await tab("Sharing").click({ force: true })
  await userEvent.tab()
  await userEvent.keyboard("{ArrowRight}")
  await expect.element(tab("Sharing")).toHaveFocus()
  await userEvent.keyboard("{Enter} ")
  await expectOpen("Display")
  expect(onOpen).not.toHaveBeenCalled()
  await userEvent.keyboard("{ArrowRight}")
  await expectOpen("Cross")
})

test("disabled on the root stops every tab and keeps the open page", async () => {
  const onOpen = vi.fn()
  const props = { defaultValue: "Sharing", onOpen }
  const screen = await renderXiv(settings({ ...props, disabled: true }))
  for (const name of PAGES) await expect.element(tab(name)).toBeDisabled()
  await tab("Cross").click({ force: true })
  await userEvent.tab()
  await userEvent.keyboard("{End}{Enter}")
  await expect.element(tab("Cross")).toHaveFocus()
  await expectOpen("Sharing")
  expect(onOpen).not.toHaveBeenCalled()

  await screen.rerender(settings(props))
  await tab("Cross").click()
  await expectOpen("Cross")
})

test("disabled tabs without a value open no page", async () => {
  await renderXiv(settings({ disabled: true }))
  await expect.element(tab("Display")).toBeVisible()
  await expect.element(tab("Display")).toHaveAttribute("aria-selected", "false")
  await expect.element(panel).not.toBeInTheDocument()
})

test("controlled tabs show their prop, whatever is clicked", async () => {
  const onOpen = vi.fn()
  const screen = await renderXiv(settings({ value: "Display", onOpen }))
  await tab("Sharing").click()
  await expect.poll(() => onOpen.mock.calls).toEqual([["Sharing"]])
  await expectOpen("Display")
  await screen.rerender(settings({ value: "Sharing", onOpen }))
  await expectOpen("Sharing")
})

test("neighbouring tabs overlap, and each takes the clicks on its own half", async () => {
  /* Whole pixels, so no edge is rounded. */
  await renderXiv(settings({ style: { width: 300 } }))
  const first = tab("Display").element().getBoundingClientRect()
  const second = tab("Sharing").element().getBoundingClientRect()
  expect(first.right - second.left).toBe(2)
  const edge = (first.right + second.left) / 2
  const tabAt = (x: number) =>
    document
      .elementFromPoint(x, first.top + first.height / 2)
      ?.closest("[role=tab]")
  expect(tabAt(edge - 1)).toBe(tab("Display").element())
  expect(tabAt(edge)).toBe(tab("Sharing").element())
})

test.each([
  [undefined, "below", "in a row"],
  ["vertical", "beside", "in a column"],
] as const)(
  "with the orientation %s the page stands %s its tabs, which stand %s",
  async (orientation, side, line) => {
    await renderXiv(settings({ orientation }))
    const tabs = page.getByRole("tablist").element().getBoundingClientRect()
    const open = panel.element().getBoundingClientRect()
    expect([open.top >= tabs.bottom, open.left >= tabs.right]).toEqual([
      side === "below",
      side === "beside",
    ])
    const first = tab("Display").element().getBoundingClientRect()
    const second = tab("Sharing").element().getBoundingClientRect()
    expect(second.top >= first.bottom).toBe(line === "in a column")
  }
)

test("angled tabs share the whole row, line tabs are as wide as their names", async () => {
  const free = () => {
    const row = page.getByRole("tablist").element().getBoundingClientRect()
    return row.right - tab("Cross").element().getBoundingClientRect().right
  }
  const screen = await renderXiv(settings())
  expect(free()).toBeLessThan(2)
  await screen.rerender(settings({ variant: "line" }))
  expect(free()).toBeGreaterThan(100)
})

test("a tab's content and className can be functions of its state", async () => {
  await renderXiv(
    <Tabs defaultValue="on">
      <TabsList>
        {["on", "off"].map((value) => (
          <TabsTrigger
            key={value}
            value={value}
            className={({ selected }) => (selected ? "is-open" : "is-closed")}
          >
            {({ selected }) => (selected ? "Open tab" : "Closed tab")}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  )
  await expect.element(tab("Open tab")).toHaveClass("is-open")
  await expect.element(tab("Closed tab")).toHaveClass("is-closed")
})

test("className, ref and other props reach the parts", async () => {
  const ref = React.createRef<HTMLDivElement>()
  const screen = await renderXiv(
    <Tabs ref={ref} className="root" title="Settings">
      <TabsList className="list">
        <TabsTrigger value="a">A</TabsTrigger>
      </TabsList>
      <TabsContent value="a" className="page" />
    </Tabs>
  )
  await expect.element(screen.getByTitle("Settings")).toHaveClass("root")
  expect(ref.current).toBe(screen.getByTitle("Settings").element())
  await expect.element(page.getByRole("tablist")).toHaveClass("list")
  await expect.element(panel).toHaveClass("page")
})
