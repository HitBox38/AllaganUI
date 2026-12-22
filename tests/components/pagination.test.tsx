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

afterEach(async () => {
  await page.viewport(1280, 900)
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
        <PaginationNext href="#next" text="Next" />
      </PaginationItem>
    </PaginationContent>
  </Pagination>
)

test("plain links are followed, and isActive marks the current one", async () => {
  await renderXiv(<Plain />)
  await expectCurrent(link("2"))
  await expect.element(link("1")).not.toHaveAttribute("aria-current")
  for (const [name, hash] of [
    ["1", "#one"],
    ["Go to next page", "#next"],
    ["Go to previous page", "#previous"],
  ]) {
    await link(name).click()
    await expect.poll(followed).toBe(hash)
  }
})

test("the arrows point outwards, past their text, which a narrow screen leaves out", async () => {
  await renderXiv(<Plain />)
  const box = (element: Element) => element.getBoundingClientRect()
  for (const [part, text, side] of [
    [previous, "Previous", "left"],
    [next, "Next", "right"],
  ] as const) {
    const words = part.getByText(text)
    await expect.element(words).toBeVisible()
    const arrow = part.element().querySelector("svg")!
    const outside = box(arrow)[side] - box(words.element())[side]
    expect(Math.sign(outside)).toBe(side === "left" ? -1 : 1)
    /* The triangle is drawn pointing left: a negative scale turns it round. */
    expect(Math.sign(arrow.getScreenCTM()!.a)).toBe(side === "left" ? 1 : -1)
  }
  await page.viewport(500, 900)
  await expect.element(page.getByText("Previous")).not.toBeVisible()
  await expect.element(page.getByText("Next")).not.toBeVisible()
})

test.each([
  ["bare", undefined, false],
  ["isActive", true, true],
  ["isActive={false}", false, false],
])("a %s part is the current page: %s, %s", async (_, isActive, current) => {
  await renderXiv(
    <Pagination pageCount={3} defaultPage={2}>
      <PaginationLink href="#one" isActive={isActive}>
        Plain page
      </PaginationLink>
      <PaginationNext
        href="#next"
        aria-label="Plain next"
        isActive={isActive}
      />
      <PaginationNext aria-label="Next" isActive={isActive} />
    </Pagination>
  )
  for (const part of [
    link("Plain page"),
    link("Plain next"),
    page.getByRole("button", { name: "Next" }),
  ])
    expect(part.element().getAttribute("aria-current")).toBe(
      current ? "page" : null
    )
})

test("pages and arrows are icon sized unless told", async () => {
  await renderXiv(
    <Pagination pageCount={9} defaultPage={5}>
      <PaginationLink page={1} />
      <PaginationLink page={2} size="icon" />
      <PaginationLink page={3} size="lg" />
      <PaginationNext aria-label="Bare" />
      <PaginationNext aria-label="Icon" size="icon" />
      <PaginationNext aria-label="Large" size="lg" />
    </Pagination>
  )
  const size = (name: string) => {
    const button = page.getByRole("button", { name }).element()
    const { minWidth, height } = getComputedStyle(button)
    return [minWidth, height]
  }
  for (const [bare, icon, large] of [
    ["1", "2", "3"],
    ["Bare", "Icon", "Large"],
  ]) {
    expect(size(bare)).toEqual(size(icon))
    expect(size(bare)).not.toEqual(size(large))
  }
})

test("a disabled root stills plain links too", async () => {
  const onClick = vi.fn()
  const screen = await renderXiv(<Plain onClick={onClick} />)
  link("1").element().focus()
  await screen.rerender(<Plain disabled onClick={onClick} />)
  /* The focused one keeps its focus, but Tab passes by the rest. */
  await expect.element(link("1")).toHaveFocus()
  await userEvent.tab()
  await expect.element(document.body).toHaveFocus()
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
  const warnings: unknown[][] = []
  vi.mocked(console.warn).mockImplementation((text, ...rest) => {
    /* Without the id React gives the pagination. */
    warnings.push([String(text).replace(/(?<=pagination)#[^:]+/, ""), ...rest])
  })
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
  const warning = (part: string) => [
    `[ui-sdk] pagination: the "${part}" part's focus is "native", but a <span> doesn't take focus on its own. Render a native control, or use "roving" or "tab-stop" with a tabindex.`,
  ]
  /* StrictMode mounts each part twice. */
  await expect
    .poll(() => warnings)
    .toEqual(["link", "next", "link", "next"].map(warning))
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
      <PaginationLink>Placeholder</PaginationLink>
    </Pagination>
  )
  await expect.element(link("Linked")).toHaveAttribute("href", "#one")
  await expect.element(link("Linked")).not.toHaveAttribute("type")
  await expect
    .element(page.getByRole("button", { name: "Placeholder" }))
    .not.toBeInTheDocument()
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
  /* A Space pressed elsewhere and released here doesn't. */
  link("Linked").element().focus()
  await userEvent.keyboard("[Space>]")
  page.getByRole("button", { name: "Pressed" }).element().focus()
  await userEvent.keyboard("[/Space]")
  expect(onClick).toHaveBeenCalledTimes(2)
})

test.each(["onKeyDown", "onKeyUp"])(
  "an %s of your own can keep Space from pressing a page",
  async (handler) => {
    const onClick = vi.fn()
    const onKey = (event: React.KeyboardEvent) => event.preventDefault()
    await renderXiv(
      <Pagination>
        <PaginationLink onClick={onClick} {...{ [handler]: onKey }}>
          Kept
        </PaginationLink>
        <PaginationLink onClick={onClick}>Pressed</PaginationLink>
      </Pagination>
    )
    for (const [name, presses] of [
      ["Kept", 0],
      ["Pressed", 1],
    ] as const) {
      const button = page.getByRole("button", { name })
      button.element().focus()
      await userEvent.keyboard(" ")
      expect(onClick).toHaveBeenCalledTimes(presses)
    }
  }
)

test("a part takes the role of what it does, unless you give it another", async () => {
  const none = () => {}
  await renderXiv(
    <>
      <Pagination>
        <PaginationLink href="#a" render={<span role="button" />}>
          Follow
        </PaginationLink>
        <PaginationLink href="#a" render={<span role="menuitem" />}>
          Item
        </PaginationLink>
        <PaginationLink onClick={none} render={<span role="link" />}>
          Press
        </PaginationLink>
        <PaginationLink onClick={none} render={<span role="menuitem" />}>
          Span item
        </PaginationLink>
        <PaginationLink onClick={none} render={<button role="menuitem" />}>
          Button item
        </PaginationLink>
      </Pagination>
      <Pagination disabled getHref={(to) => `#page-${to}`}>
        <PaginationLink page={1} render={<button />}>
          Closed
        </PaginationLink>
      </Pagination>
    </>
  )
  for (const [text, role] of [
    ["Follow", "link"],
    ["Item", "menuitem"],
    ["Press", "button"],
    ["Span item", "menuitem"],
    ["Button item", "menuitem"],
    ["Closed", "button"],
  ] as const)
    await expect.element(page.getByText(text, { exact: true })).toHaveRole(role)
})

/* A router's link goes to its own address, whatever href it is given. */
const RouterLink = (props: React.ComponentProps<"a">) => (
  <a title="Router" {...props} href="#router" />
)

test("a router link of your own is left to itself, until the root is disabled", async () => {
  const ui = (disabled: boolean) => (
    <Pagination
      pageCount={3}
      disabled={disabled}
      getHref={(to) => `#page-${to}`}
    >
      <PaginationLink page={2} render={<RouterLink />} />
      <PaginationLink href="#plain" render={<RouterLink />}>
        Plain
      </PaginationLink>
    </Pagination>
  )
  const screen = await renderXiv(ui(false))
  for (const name of ["2", "Plain"]) {
    await expect.element(link(name)).toHaveAttribute("title", "Router")
    await link(name).click()
    await expect.poll(followed).toBe("#router")
    window.history.replaceState(null, "", window.location.pathname)
  }
  await screen.rerender(ui(true))
  for (const name of ["2", "Plain"]) {
    await expect.element(link(name)).toHaveAttribute("aria-disabled", "true")
    await expect.element(link(name)).not.toHaveAttribute("href")
    await link(name).click({ force: true })
    expect(followed()).toBe("")
  }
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
  const mark = ({ current }: { current: boolean }) => `here-${current}`
  const end = ({ disabled }: { disabled: boolean }) => `end-${disabled}`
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
      <PaginationPrevious className={end}>{step}</PaginationPrevious>
      <PaginationNext>{step}</PaginationNext>
      <PaginationNext href="#next" aria-label="Plain next" className={end}>
        {step}
      </PaginationNext>
    </Pagination>
  )
  await expect.element(page.getByRole("navigation")).toHaveClass("on-1")
  await expect.element(page.getByText("Page 1, here")).toHaveClass("here-true")
  await expect.element(page.getByText("Page 0")).toHaveClass("here-false")
  await expect.element(previous).toHaveTextContent("To 1, closed")
  await expect.element(next).toHaveTextContent("To 2")
  await expect.element(link("Plain next")).toHaveTextContent("To 0")
  await expect.element(previous).toHaveClass("end-true")
  await expect.element(link("Plain next")).toHaveClass("end-false")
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
  expect(entries.slice(1, -1)).toEqual(["1", "…", "9", "10", "11", "…", "20"])
  await expect
    .element(screen.getByText("…").first())
    .toHaveAttribute("aria-hidden", "true")
})
