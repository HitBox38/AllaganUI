import * as React from "react"
import { beforeEach, expect, test } from "vitest"
import { page, userEvent } from "vitest/browser"

import { ScrollArea, ScrollBar } from "@/registry/allagan/ui/scroll-area"
import { renderXiv } from "@/tests/support/render"

/* A list box 100px square; each of its rows is 50px tall. */
const list = ({
  rows = 10,
  children,
  ...props
}: { rows?: number } & Omit<
  React.ComponentProps<typeof ScrollArea>,
  "children"
> & { children?: React.ReactNode } = {}) => (
  <ScrollArea data-testid="area" style={{ width: 100, height: 100 }} {...props}>
    {Array.from({ length: rows }, (_, index) => (
      <p key={index} style={{ height: 50 }}>
        Hotbar {index + 1}
      </p>
    ))}
    {children}
  </ScrollArea>
)

const area = page.getByTestId("area")
const part = (name: string) =>
  area.element().querySelector<HTMLElement>(`[data-slot=scroll-area-${name}]`)!
const viewport = () => part("viewport")
const bar = (orientation = "vertical") =>
  part(`scrollbar][data-orientation=${orientation}`)

/* A pointer left over the list by the last test would show a hover scrollbar. */
beforeEach(() =>
  userEvent.hover(document.documentElement, { position: { x: 600, y: 600 } })
)

async function expectShown(scrollbar: () => HTMLElement) {
  await expect.element(scrollbar()).toBeVisible()
  await expect.element(scrollbar()).toHaveStyle({ opacity: "1" })
}

test("the scrollbar shows without a touch when the list overflows, not when it fits", async () => {
  const screen = await renderXiv(list({ rows: 10 }))
  await expectShown(bar)
  await screen.rerender(list({ rows: 1 }))
  await expect.element(bar()).not.toBeVisible()
  await screen.rerender(list({ rows: 10 }))
  await expectShown(bar)
})

test("type hover shows the scrollbar only under the pointer", async () => {
  await renderXiv(list({ type: "hover", scrollHideDelay: 0 }))
  await expect.element(bar()).toHaveStyle({ opacity: "0" })
  await area.hover()
  await expectShown(bar)
  await userEvent.hover(document.documentElement, {
    position: { x: 600, y: 600 },
  })
  await expect.element(bar()).toHaveStyle({ opacity: "0" })
})

test("a list of plain text takes focus, and End and Home scroll it", async () => {
  await renderXiv(list())
  await userEvent.tab()
  await expect.element(viewport()).toHaveFocus()
  await userEvent.keyboard("{End}")
  await expect.poll(() => viewport().scrollTop).toBe(400)
  await userEvent.keyboard("{Home}")
  await expect.poll(() => viewport().scrollTop).toBe(0)
})

test("a list with buttons is no tab stop of its own", async () => {
  await renderXiv(list({ children: <button>Reset</button> }))
  await userEvent.tab()
  await expect
    .element(page.getByRole("button", { name: "Reset" }))
    .toHaveFocus()
})

test("the thumb shows how far the list is scrolled, and drags it", async () => {
  await renderXiv(list())
  const top = () => part("thumb").getBoundingClientRect().top
  await expect.element(part("thumb")).toBeVisible()
  const start = top()
  viewport().scrollTop = 200
  await expect.poll(top).toBeGreaterThan(start + 20)
  await userEvent.dragAndDrop(part("thumb"), bar(), {
    targetPosition: { x: 5, y: 99 },
  })
  await expect.poll(() => viewport().scrollTop).toBe(400)
})

test("a horizontal ScrollBar beside the rows stays at the bottom edge and meets the other at the corner", async () => {
  await renderXiv(
    list({
      children: (
        <>
          <div style={{ width: 500 }}>Wide</div>
          <ScrollBar orientation="horizontal" />
        </>
      ),
    })
  )
  await expectShown(() => bar("horizontal"))
  viewport().scrollTo(200, 200)
  const thumb = bar("horizontal").querySelector(
    "[data-slot=scroll-area-thumb]"
  )!
  await expect
    .poll(() => thumb.getBoundingClientRect().left)
    .toBeGreaterThan(area.element().getBoundingClientRect().left + 20)
  const across = bar("horizontal").getBoundingClientRect()
  expect(across.bottom).toBe(area.element().getBoundingClientRect().bottom)
  const corner = part("corner").getBoundingClientRect()
  expect([across.right, corner.right]).toEqual([
    corner.left,
    bar().getBoundingClientRect().right,
  ])
})

test("stickToEnd starts at the last row and follows new ones", async () => {
  const screen = await renderXiv(list({ stickToEnd: true }))
  await expect.poll(() => viewport().scrollTop).toBe(400)
  await screen.rerender(list({ stickToEnd: true, rows: 12 }))
  await expect.poll(() => viewport().scrollTop).toBe(500)
})

type BarChildren = React.ComponentProps<typeof ScrollBar>["children"]

async function renderBar(children: BarChildren) {
  await renderXiv(
    list({
      children: <ScrollBar orientation="horizontal">{children}</ScrollBar>,
    })
  )
  return bar("horizontal")
}

test.each<[string, BarChildren]>([
  ["nothing", undefined],
  ["an empty string", ""],
  ["a list of blanks", ["", null, false]],
  ["a function that gives nothing", () => null],
])("a ScrollBar given %s keeps its thumb", async (_, children) => {
  const scrollbar = await renderBar(children)
  expect(
    scrollbar.querySelector("[data-slot=scroll-area-thumb]")
  ).not.toBeNull()
})

test.each<[string, BarChildren, string]>([
  ["0", 0, "0"],
  ["a mark of your own", <b key="mark">=</b>, "="],
  ["a function of its state", ({ orientation }) => orientation, "horizontal"],
])("a ScrollBar given %s draws it instead", async (_, children, text) => {
  const scrollbar = await renderBar(children)
  expect(scrollbar.textContent).toBe(text)
  expect(scrollbar.querySelector("[data-slot=scroll-area-thumb]")).toBeNull()
})

test("content can be a function of the state", async () => {
  await renderXiv(
    <ScrollArea data-testid="area" style={{ height: 100 }}>
      {({ atEnd }) => (
        <p style={{ height: 200 }}>{atEnd ? "The end" : "More below"}</p>
      )}
    </ScrollArea>
  )
  await expect.element(page.getByText("More below")).toBeInTheDocument()
  viewport().scrollTop = 100
  await expect.element(page.getByText("The end")).toBeInTheDocument()
})

test("className as a string or a function, and ref reach the area and its bar", async () => {
  const ref = React.createRef<HTMLDivElement>()
  await renderXiv(
    list({
      ref,
      className: ({ overflowY }) => (overflowY ? "is-long" : "is-short"),
      children: <ScrollBar orientation="horizontal" className="mine" />,
    })
  )
  await expect.element(area).toHaveClass("is-long")
  expect(ref.current).toBe(area.element())
  await expect.element(bar("horizontal")).toHaveClass("mine")
})
