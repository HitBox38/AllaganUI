import * as React from "react"
import { expect, test } from "vitest"

import { Spinner } from "@/registry/allagan/ui/spinner"
import { renderXiv } from "@/tests/support/render"

test("it is a status that reads Loading, or your own label", async () => {
  const screen = await renderXiv(<Spinner />)
  const status = screen.getByRole("status")
  await expect.element(status).toHaveAccessibleName("Loading")
  await screen.rerender(<Spinner aria-label="Preparing data" />)
  await expect.element(status).toHaveAccessibleName("Preparing data")
})

test.each<[string, React.ComponentProps<typeof Spinner>, number[]]>([
  ["16px by default", {}, [16, 16]],
  ["width and height", { width: 40, height: 40 }, [40, 40]],
  ["a size class", { className: "size-8" }, [32, 32]],
])("%s sets its size", async (_, props, size) => {
  const screen = await renderXiv(<Spinner {...props} />)
  const { clientWidth, clientHeight } = screen.getByRole("status").element()
  expect([clientWidth, clientHeight]).toEqual(size)
})

/* The mask cuts a hole in the disc; what is left around it is the band. */
test.each([
  [3, "75%"],
  ["6", "50%"],
  [12, "0%"],
  [40, "0%"],
  [undefined, "calc(100% - max(2px, 40%))"],
  [0, "calc(100% - max(2px, 40%))"],
  [-3, "calc(100% - max(2px, 40%))"],
  [NaN, "calc(100% - max(2px, 40%))"],
  ["thick", "calc(100% - max(2px, 40%))"],
])("a strokeWidth of %s leaves a hole of %s", async (strokeWidth, hole) => {
  const screen = await renderXiv(<Spinner strokeWidth={strokeWidth} />)
  const { maskImage } = getComputedStyle(screen.getByRole("status").element())
  expect(maskImage).toContain(`rgba(0, 0, 0, 0) ${hole}, rgb(0, 0, 0)`)
})

test("a style of your own is added to the ring's", async () => {
  const ref = React.createRef<SVGSVGElement>()
  const screen = await renderXiv(<Spinner ref={ref} style={{ order: 2 }} />)
  const spinner = screen.getByRole("status")
  await expect.element(spinner).toHaveStyle({ order: "2" })
  expect(getComputedStyle(ref.current!).backgroundImage).toContain("conic")
})
