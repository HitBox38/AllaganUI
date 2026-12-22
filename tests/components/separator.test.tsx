import * as React from "react"
import { expect, test } from "vitest"

import { Separator } from "@/registry/allagan/ui/separator"
import { renderXiv } from "@/tests/support/render"

const inBox = (separator: React.ReactNode) => (
  <div
    style={{ display: "flex", alignItems: "center", width: 200, height: 50 }}
  >
    {separator}
  </div>
)

test("a line runs across unless it is vertical, and says which way", async () => {
  const screen = await renderXiv(inBox(<Separator />))
  const line = screen.getByRole("separator")
  const size = () => {
    const { offsetWidth, offsetHeight } = line.element() as HTMLElement
    return [offsetWidth, offsetHeight]
  }
  await expect.element(line).toHaveAttribute("aria-orientation", "horizontal")
  expect(size()).toEqual([200, 2])

  await screen.rerender(inBox(<Separator orientation="vertical" />))
  await expect.element(line).toHaveAttribute("aria-orientation", "vertical")
  expect(size()).toEqual([2, 50])
})

test("a decorative line is drawn but not announced", async () => {
  const screen = await renderXiv(inBox(<Separator decorative title="Rule" />))
  await expect.element(screen.getByTitle("Rule")).toBeVisible()
  await expect.element(screen.getByRole("separator")).not.toBeInTheDocument()
})

test("className as a string or a function, and ref, reach the line", async () => {
  const ref = React.createRef<HTMLDivElement>()
  const screen = await renderXiv(
    <>
      <Separator ref={ref} className="mine" />
      <Separator
        orientation="vertical"
        className={({ orientation }) => `is-${orientation}`}
      />
    </>
  )
  const lines = screen.getByRole("separator")
  await expect.element(lines.nth(0)).toHaveClass("mine", "shrink-0")
  expect(ref.current).toBe(lines.nth(0).element())
  await expect.element(lines.nth(1)).toHaveClass("is-vertical", "shrink-0")
})
