import * as React from "react"
import { expect, test } from "vitest"
import { userEvent } from "vitest/browser"

import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/registry/allagan/ui/table"
import { renderXiv } from "@/tests/support/render"

const list = (props: React.ComponentProps<typeof Table> = {}) => (
  <Table {...props}>
    <TableCaption>Party Members</TableCaption>
    <TableHeader>
      <TableRow>
        <TableHead>Name</TableHead>
        <TableHead>Home World</TableHead>
      </TableRow>
    </TableHeader>
    <TableBody>
      <TableRow>
        <TableCell>Kain Highwind</TableCell>
        <TableCell>Cactuar</TableCell>
      </TableRow>
      <TableRow>
        <TableCell>Rydia Mist</TableCell>
        <TableCell>Jenova</TableCell>
      </TableRow>
    </TableBody>
    <TableFooter>
      <TableRow>
        <TableCell>Total</TableCell>
        <TableCell>2</TableCell>
      </TableRow>
    </TableFooter>
  </Table>
)

test("it is a real table, named by its caption, with a head, a body and a foot", async () => {
  const screen = await renderXiv(list())
  const table = screen.getByRole("table", { name: "Party Members" })
  expect(table.getByText("Home World").element().tagName).toBe("TH")
  await expect
    .element(table.getByRole("cell", { name: "Cactuar" }))
    .toBeVisible()
  const { tHead, tBodies, tFoot } = table.element() as HTMLTableElement
  for (const [part, name] of [
    [tHead, "Name Home World"],
    [tBodies[0], "Kain Highwind Cactuar"],
    [tBodies[0], "Rydia Mist Jenova"],
    [tFoot, "Total 2"],
  ] as const)
    expect(part).toContainElement(table.getByRole("row", { name }).element())
})

test("every other row is shaded only when the table is striped", async () => {
  const screen = await renderXiv(list())
  const shaded = () =>
    ["Kain Highwind Cactuar", "Rydia Mist Jenova"].map((name) => {
      const row = screen.getByRole("row", { name }).element()
      return getComputedStyle(row).backgroundColor !== "rgba(0, 0, 0, 0)"
    })
  expect(shaded()).toEqual([false, false])
  await screen.rerender(list({ striped: true }))
  expect(shaded()).toEqual([false, true])
})

test("a selected row is the current one, unless a checkbox already says so", async () => {
  const screen = await renderXiv(
    <Table>
      <TableBody>
        <TableRow>
          <TableCell>Bard</TableCell>
        </TableRow>
        <TableRow selected>
          <TableCell>Dragoon</TableCell>
        </TableRow>
        <TableRow selected aria-current={false}>
          <TableCell>Monk</TableCell>
        </TableRow>
        <TableRow data-state="selected">
          <TableCell>Ninja</TableCell>
        </TableRow>
      </TableBody>
    </Table>
  )
  /* A hovered row is lit too. */
  await screen.getByRole("table").unhover()
  const rows = screen
    .getByRole("row")
    .elements()
    .map((row) => [
      row.textContent,
      row.getAttribute("aria-current") === "true" ? "current" : "",
      getComputedStyle(row).backgroundImage === "none" ? "" : "lit",
    ])
  expect(rows).toEqual([
    ["Bard", "", ""],
    ["Dragoon", "current", "lit"],
    ["Monk", "", "lit"],
    ["Ninja", "", "lit"],
  ])
})

test("a table wider than its place scrolls with the keyboard", async () => {
  const screen = await renderXiv(
    <div style={{ width: 120 }}>{list({ className: "w-[600px]" })}</div>
  )
  await userEvent.tab()
  const scroller = document.activeElement!
  expect(scroller).not.toBe(document.body)
  expect(scroller).toContainElement(screen.getByRole("table").element())
  await userEvent.keyboard("{ArrowRight}")
  await expect.poll(() => scroller.scrollLeft).toBeGreaterThan(0)
})

test("hidden takes it away, and other props reach the table", async () => {
  const ref = React.createRef<HTMLTableElement>()
  const screen = await renderXiv(list({ ref, id: "party", hidden: true }))
  const table = ref.current!
  expect(table.id).toBe("party")
  await expect.element(table).not.toBeVisible()
  await screen.rerender(list({ ref, id: "party" }))
  await expect.element(table).toBeVisible()
})
