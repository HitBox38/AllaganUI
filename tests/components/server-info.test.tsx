import { expect, test } from "vitest"

import {
  ServerInfo,
  ServerInfoClock,
  ServerInfoConnection,
  ServerInfoMail,
  ServerInfoWorld,
} from "@/registry/allagan/ui/server-info"
import { renderXiv } from "@/tests/support/render"

test("the bar shows the world, the mail, the connection and the time", async () => {
  const screen = await renderXiv(
    <ServerInfo>
      <ServerInfoWorld>Balmung</ServerInfoWorld>
      <ServerInfoMail count={1} />
      <ServerInfoConnection />
      <ServerInfoClock>9:46 p.m.</ServerInfoClock>
    </ServerInfo>
  )
  await expect.element(screen.getByText("Balmung")).toBeVisible()
  await expect.element(screen.getByText("1 unread letter")).toBeInTheDocument()
  await expect.element(screen.getByRole("img")).toBeVisible()
  await expect.element(screen.getByText("9:46 p.m.")).toBeVisible()
})

test.each([
  [0, "0", "0 unread letters"],
  [1, "1", "1 unread letter"],
  [20, "20", "20 unread letters"],
  [1.9, "1", "1 unread letter"],
  [-3, "0", "0 unread letters"],
  [NaN, "0", "0 unread letters"],
  [Infinity, "0", "0 unread letters"],
])("a count of %d shows %s and is read as %s", async (count, shown, read) => {
  const screen = await renderXiv(<ServerInfoMail count={count} />)
  const figure = screen.getByText(shown, { exact: true })
  await expect.element(figure).toBeVisible()
  /* Read once: the figure itself is left out. */
  await expect.element(figure).toHaveAttribute("aria-hidden", "true")
  await expect
    .element(screen.getByText(read, { exact: true }))
    .toBeInTheDocument()
})

/* The bars of the fan painted in full, from the widest arc to the dot. */
function litBars(fan: Element) {
  return Array.from(fan.querySelectorAll("path"), (bar) => {
    const { fill, stroke } = getComputedStyle(bar)
    const paint = fill === "none" ? stroke : fill
    return !/\/|rgba/.test(paint)
  })
}

test.each([
  [0, 0, [false, false, false]],
  [1, 1, [false, false, true]],
  [2, 2, [false, true, true]],
  [3, 3, [true, true, true]],
  [undefined, 3, [true, true, true]],
  [7, 3, [true, true, true]],
  [-1, 0, [false, false, false]],
  [1.9, 1, [false, false, true]],
  [NaN, 3, [true, true, true]],
])("a strength of %s lights %d bars and says so", async (given, bars, lit) => {
  const screen = await renderXiv(
    <ServerInfoConnection strength={given as 0 | 1 | 2 | 3} />
  )
  const fan = screen.getByRole("img", {
    name: `Connection, ${bars} of 3 bars`,
    exact: true,
  })
  await expect.element(fan).toBeVisible()
  expect(litBars(fan.element())).toEqual(lit)
})

test("the connection takes a name of your own", async () => {
  const screen = await renderXiv(
    <ServerInfoConnection strength={2} aria-label="Good connection" />
  )
  await expect
    .element(screen.getByRole("img"))
    .toHaveAccessibleName("Good connection")
})

test.each([
  [undefined, "LT", "Local time"],
  ["LT", "LT", "Local time"],
  ["ST", "ST", "Server time"],
  ["ET", "ET", "Eorzea time"],
  /* From an untyped caller: a plate of its own is better than none. */
  ["JST", "JST", "JST"],
])("a %s clock's plate reads %s, for %s", async (kind, plate, title) => {
  const screen = await renderXiv(
    <ServerInfoClock kind={kind as "LT"}>13:23</ServerInfoClock>
  )
  await expect
    .element(screen.getByTitle(title, { exact: true }))
    .toHaveTextContent(plate)
  await expect.element(screen.getByText("13:23")).toBeVisible()
})

test("the bar can be hidden", async () => {
  const bar = (hidden: boolean) => (
    <ServerInfo hidden={hidden}>
      <ServerInfoWorld>Balmung</ServerInfoWorld>
    </ServerInfo>
  )
  const screen = await renderXiv(bar(false))
  const world = screen.getByText("Balmung")
  await expect.element(world).toBeVisible()
  await screen.rerender(bar(true))
  await expect.element(world).not.toBeVisible()
})
