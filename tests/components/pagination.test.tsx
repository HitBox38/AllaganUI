import * as React from "react"
import { afterEach, expect, test, vi } from "vitest"
import { page, userEvent, type Locator } from "vitest/browser"

import {
  Pagination,
  PaginationContent,
  PaginationCount,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/registry/allagan/ui/pagination"
import { renderXiv } from "@/tests/support/render"

type RootProps = Partial<React.ComponentProps<typeof Pagination>>

/* The arrows and every page number, driven by the root. */
function Listings({
  onPage,
  ...props
}: RootProps & { onPage?: (page: number, reason: string) => void }) {
  return (
    <Pagination
      pageCount={3}
      onPageChange={(next, { reason }) => onPage?.(next, reason)}
      {...props}
    >
      <PaginationContent>
        {({ items }) => (
          <>
            <PaginationItem>
              <PaginationPrevious />
            </PaginationItem>
            {items.map((item) => (
              <PaginationItem key={item}>
                {typeof item === "number" ? (
                  <PaginationLink page={item} />
                ) : (
                  <PaginationEllipsis />
                )}
              </PaginationItem>
            ))}
            <PaginationItem>
              <PaginationNext />
            </PaginationItem>
          </>
        )}
      </PaginationContent>
    </Pagination>
  )
}

const previous = page.getByLabelText("Go to previous page")
const next = page.getByLabelText("Go to next page")
const number = (value: number) =>
  page.getByRole("button", { name: String(value), exact: true })
const link = (name: string) => page.getByRole("link", { name, exact: true })
const expectCurrent = (part: Locator) =>
  expect.element(part).toHaveAttribute("aria-current", "page")

/* Links in these tests go to a hash, which says what was followed. */
const followed = () => window.location.hash

afterEach(() => {
  vi.unstubAllGlobals()
  window.history.replaceState(null, "", window.location.pathname)
})

test("the arrows and numbers turn the page and say how", async () => {
  const onPage = vi.fn()
  await renderXiv(<Listings onPage={onPage} />)
  await expect
    .element(page.getByRole("navigation", { name: "Pagination" }))
    .toBeVisible()
  await expectCurrent(number(1))
  await next.click()
  await expectCurrent(number(2))
  await expect.element(number(1)).not.toHaveAttribute("aria-current")
  await number(3).click()
  await expectCurrent(number(3))
  await previous.click()
  await expectCurrent(number(2))
  expect(onPage.mock.calls).toEqual([
    [2, "next-press"],
    [3, "item-press"],
    [2, "previous-press"],
  ])
})

test("Tab reaches every part, and Enter and Space turn one page each", async () => {
  const onPage = vi.fn()
  await renderXiv(<Listings pageCount={9} defaultPage={5} onPage={onPage} />)
  await userEvent.tab()
  await expect.element(previous).toHaveFocus()
  await userEvent.keyboard("{Enter}")
  await expectCurrent(number(4))
  await userEvent.keyboard(" ")
  await expectCurrent(number(3))
  await userEvent.tab()
  await expect.element(number(1)).toHaveFocus()
  await userEvent.keyboard(" ")
  await expectCurrent(number(1))
  expect(onPage.mock.calls.map(([to]) => to)).toEqual([4, 3, 1])
})

test("at its end an arrow goes nowhere but keeps focus", async () => {
  const onPage = vi.fn()
  await renderXiv(<Listings defaultPage={2} onPage={onPage} />)
  await next.click()
  await expect.element(next).toHaveAttribute("aria-disabled", "true")
  await expect.element(previous).not.toHaveAttribute("aria-disabled")
  await userEvent.keyboard("{Enter} ")
  await next.click({ force: true })
  await expect.element(next).toHaveFocus()
  await expectCurrent(number(3))
  expect(onPage).toHaveBeenCalledTimes(1)
})

test("a controlled pagination shows its prop and only asks", async () => {
  const onPage = vi.fn()
  const screen = await renderXiv(<Listings page={1} onPage={onPage} />)
  await next.click()
  await expect.poll(() => onPage.mock.calls).toEqual([[2, "next-press"]])
  await expectCurrent(number(1))
  await screen.rerender(<Listings page={3} onPage={onPage} />)
  await expectCurrent(number(3))
})

test("a disabled root stills every page and arrow, which stay focusable", async () => {
  const onPage = vi.fn()
  await renderXiv(<Listings defaultPage={2} disabled onPage={onPage} />)
  for (const part of [previous, number(1), number(2), number(3), next]) {
    await userEvent.tab()
    await expect.element(part).toHaveFocus()
    await expect.element(part).toHaveAttribute("aria-disabled", "true")
    await userEvent.keyboard("{Enter} ")
    await part.click({ force: true })
  }
  await expectCurrent(number(2))
  expect(onPage).not.toHaveBeenCalled()
})

test("with getHref the parts are links that turn the page and are followed", async () => {
  await renderXiv(<Listings getHref={(to) => `#page-${to}`} />)
  await expect.element(link("3")).toHaveAttribute("href", "#page-3")
  await expect.element(previous).not.toHaveAttribute("href")
  await expect.element(previous).toHaveRole("link")
  await link("Go to next page").click()
  await expectCurrent(link("2"))
  expect(followed()).toBe("#page-2")
  await expect.element(previous).toHaveAttribute("href", "#page-1")
  link("3").element().focus()
  await userEvent.keyboard("{Enter}")
  await expectCurrent(link("3"))
  expect(followed()).toBe("#page-3")
  await expect.element(next).not.toHaveAttribute("href")
})

/* Without pages, as in shadcn: each part has an href and isActive marks the current one. */
const Plain = ({ onClick, ...props }: RootProps & { onClick?: () => void }) => (
  <Pagination {...props}>
    <PaginationContent>
      <PaginationItem>
        <PaginationPrevious href="#previous" text="Previous" />
      </PaginationItem>
      <PaginationItem>
        <PaginationLink href="#one" onClick={() => onClick?.()}>
          1
        </PaginationLink>
      </PaginationItem>
      <PaginationItem>
        <PaginationLink href="#two" isActive>
          2
        </PaginationLink>
      </PaginationItem>
      <PaginationItem>
        <PaginationNext href="#next" />
      </PaginationItem>
    </PaginationContent>
  </Pagination>
)

test("plain links are followed, and isActive marks the current one", async () => {
  await renderXiv(<Plain />)
  await expectCurrent(link("2"))
  await expect.element(link("1")).not.toHaveAttribute("aria-current")
  await expect.element(page.getByText("Previous")).toBeVisible()
  for (const [name, hash] of [
    ["1", "#one"],
    ["Go to next page", "#next"],
    ["Go to previous page", "#previous"],
  ]) {
    await link(name).click()
    await expect.poll(followed).toBe(hash)
  }
})

test("a disabled root stills plain links too", async () => {
  const onClick = vi.fn()
  await renderXiv(<Plain disabled onClick={onClick} />)
  for (const name of ["Go to previous page", "1", "2", "Go to next page"]) {
    const part = link(name)
    await expect.element(part).toHaveAttribute("aria-disabled", "true")
    await expect.element(part).not.toHaveAttribute("href")
    await part.click({ force: true })
    part.element().focus()
    await userEvent.keyboard("{Enter}")
  }
  await expectCurrent(link("2"))
  expect(followed()).toBe("")
  expect(onClick).not.toHaveBeenCalled()
})

/*
 * The source gives a host that isn't a button or link a button's role, tab stop and keys, but UI SDK
 * still warns in development that a span "doesn't take focus on its own".
 */
test("known bug: a page rendered on a span works as a button, with a warning", async () => {
  const warnings: unknown[] = []
  vi.mocked(console.warn).mockImplementation((text) => warnings.push(text))
  /* Else the warning is thrown. The setup file turns it on for every test file. */
  vi.stubGlobal("__UI_SDK_STRICT__", false)
  const onPage = vi.fn()
  await renderXiv(
    <Pagination pageCount={5} onPageChange={(to) => onPage(to)}>
      <PaginationLink page={2} render={<span />} />
      <PaginationNext render={<span />} />
    </Pagination>
  )
  await userEvent.tab()
  await expect.element(number(2)).toHaveFocus()
  await userEvent.keyboard("{Enter}")
  await expectCurrent(number(2))
  await userEvent.tab()
  await expect.element(next).toHaveFocus()
  await expect.element(next).toHaveRole("button")
  await userEvent.keyboard(" ")
  await expect.poll(() => onPage.mock.calls).toEqual([[2], [3]])
  await expect
    .poll(() => warnings.join())
    .toContain("a <span> doesn't take focus on its own")
})

test("a disabled page rendered on a span is a button that can't be pressed", async () => {
  const onClick = vi.fn()
  const onKey = vi.fn()
  await renderXiv(
    <Pagination pageCount={5} disabled>
      <PaginationLink
        page={3}
        render={<span onClick={onClick} onKeyDown={({ key }) => onKey(key)} />}
      />
    </Pagination>
  )
  await userEvent.tab()
  await expect.element(number(3)).toHaveFocus()
  await number(3).click({ force: true })
  await userEvent.keyboard("{Enter} x")
  expect(onClick).not.toHaveBeenCalled()
  /* Only the keys that would press it are taken away. */
  expect(onKey.mock.calls).toEqual([["x"]])
})

/*
 * The source says a disabled part stays focusable, "so focus never drops to the page when a step
 * reaches its end", and stays a button. An arrow on an anchor of your own loses its href and gets
 * neither a role nor a tab stop.
 */
test("known bug: at its end an arrow rendered on your own link drops focus", async () => {
  await renderXiv(
    <Pagination pageCount={2}>
      <PaginationNext render={<a href="#more" />} />
    </Pagination>
  )
  await expect.element(next).toHaveRole("link")
  await userEvent.tab()
  await expect.element(next).toHaveFocus()
  await userEvent.keyboard("{Enter}")
  await expect.element(next).toHaveAttribute("aria-disabled", "true")
  await expect.element(next).not.toHaveAttribute("href")
  await expect.element(next).not.toHaveAttribute("role")
  await expect.element(document.body).toHaveFocus()
})

test("a plain link keeps its href whatever it is rendered on, and without one is a button", async () => {
  const onClick = vi.fn()
  await renderXiv(
    <Pagination>
      <PaginationLink href="#one" render={<button type="button" />}>
        Linked
      </PaginationLink>
      <PaginationLink onClick={() => onClick()}>Pressed</PaginationLink>
    </Pagination>
  )
  await expect.element(link("Linked")).toHaveAttribute("href", "#one")
  await expect.element(link("Linked")).not.toHaveAttribute("type")
  await userEvent.tab()
  await userEvent.tab()
  await expect
    .element(page.getByRole("button", { name: "Pressed" }))
    .toHaveFocus()
  /* A held Enter presses once, and Space on its release. */
  await userEvent.keyboard("{Enter>3/}")
  expect(onClick).toHaveBeenCalledTimes(1)
  await userEvent.keyboard("[Space>]")
  expect(onClick).toHaveBeenCalledTimes(1)
  await userEvent.keyboard("[/Space]")
  expect(onClick).toHaveBeenCalledTimes(2)
})

test("pages and arrows don't submit the form they sit in", async () => {
  const onSubmit = vi.fn((event: React.FormEvent) => event.preventDefault())
  await renderXiv(
    <form onSubmit={onSubmit}>
      <Listings />
      <Pagination pageCount={3}>
        <PaginationLink page={2} render={<button type="submit" />}>
          Search
        </PaginationLink>
        <PaginationLink onClick={() => {}} render={<button />}>
          More
        </PaginationLink>
      </Pagination>
    </form>
  )
  await next.click()
  await number(3).click()
  await expectCurrent(number(3))
  await page.getByRole("button", { name: "More" }).click()
  expect(onSubmit).not.toHaveBeenCalled()
  /* Only a type of your own does. */
  await page.getByRole("button", { name: "Search" }).click()
  await expect.poll(() => onSubmit.mock.calls.length).toBe(1)
})

test.each<[string, React.ReactNode]>([
  ["nothing", undefined],
  ["false", false],
  ["an empty string", ""],
  ["a list of blanks", ["", null]],
])(
  "given %s, plain or from the state, a page shows its number and an arrow its triangle",
  async (_, blank) => {
    await renderXiv(
      <Pagination pageCount={9} defaultPage={5}>
        <PaginationLink page={7}>{blank}</PaginationLink>
        <PaginationLink page={8}>{() => blank}</PaginationLink>
        <PaginationPrevious>{blank}</PaginationPrevious>
        <PaginationNext>{() => blank}</PaginationNext>
      </Pagination>
    )
    await expect.element(number(7)).toBeVisible()
    await expect.element(number(8)).toBeVisible()
    for (const arrow of [previous, next])
      expect(arrow.element().querySelector("svg")).toBeVisible()
  }
)

test("content and className can come from the state, on SDK pages and plain links", async () => {
  const words = ({ page, current }: { page: number; current: boolean }) =>
    `Page ${page}${current ? ", here" : ""}`
  const mark = ({ current }: { current: boolean }) =>
    current ? "is-here" : "is-elsewhere"
  const step = ({ page, disabled }: { page: number; disabled: boolean }) =>
    `To ${page}${disabled ? ", closed" : ""}`
  await renderXiv(
    <Pagination pageCount={2} className={({ page }) => `on-${page}`}>
      <PaginationLink page={1} className={mark}>
        {words}
      </PaginationLink>
      <PaginationLink href="#two" className={mark}>
        {words}
      </PaginationLink>
      <PaginationPrevious>{step}</PaginationPrevious>
      <PaginationNext>{step}</PaginationNext>
      <PaginationNext href="#next" aria-label="Plain next">
        {step}
      </PaginationNext>
    </Pagination>
  )
  await expect
    .element(page.getByRole("navigation"))
    .toHaveClass("on-1", "w-full")
  await expect
    .element(page.getByText("Page 1, here"))
    .toHaveClass("is-here", "tabular-nums")
  await expect.element(page.getByText("Page 0")).toHaveClass("is-elsewhere")
  await expect.element(previous).toHaveTextContent("To 1, closed")
  await expect.element(next).toHaveTextContent("To 2")
  await expect.element(link("Plain next")).toHaveTextContent("To 0")
})

test("gaps are hidden from screen readers and the count is read out", async () => {
  const screen = await renderXiv(
    <>
      <Listings pageCount={20} defaultPage={10} />
      <PaginationCount>91-100</PaginationCount>
    </>
  )
  await expect.element(screen.getByRole("status")).toHaveTextContent("91-100")
  const entries = screen
    .getByRole("list")
    .getByRole("listitem")
    .elements()
    .map((entry) => entry.textContent)
  expect(entries).toEqual(["", "1", "…", "9", "10", "11", "…", "20", ""])
  await expect
    .element(screen.getByText("…").first())
    .toHaveAttribute("aria-hidden", "true")
})
