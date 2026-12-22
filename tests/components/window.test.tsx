import * as React from "react"
import { expect, test, vi } from "vitest"
import { userEvent } from "vitest/browser"

import {
  Window,
  WindowClose,
  WindowContent,
  WindowDescription,
  WindowFooter,
  WindowHeader,
  WindowMeta,
  WindowTitle,
} from "@/registry/allagan/ui/window"
import { renderXiv } from "@/tests/support/render"
import { THEMES } from "@/tests/support/theme"

function ActionChange({
  onClose,
  ...props
}: React.ComponentProps<typeof Window> & { onClose?: () => void }) {
  return (
    <Window aria-labelledby="title" {...props}>
      <WindowHeader>
        <WindowTitle id="title">Action Change Settings</WindowTitle>
        <WindowMeta>LEVEL 100</WindowMeta>
        <WindowClose onClick={() => onClose?.()} />
      </WindowHeader>
      <WindowContent>
        <WindowDescription>Adjust settings below.</WindowDescription>
      </WindowContent>
      <WindowFooter>
        <button>Confirm</button>
      </WindowFooter>
    </Window>
  )
}

test("a window holds a heading that can name it, its readout, text and buttons", async () => {
  const screen = await renderXiv(<ActionChange />)
  const region = screen.getByRole("region", { name: "Action Change Settings" })
  await expect
    .element(region.getByRole("heading", { level: 2 }))
    .toHaveTextContent("Action Change Settings")
  await expect.element(region.getByText("LEVEL 100")).toBeVisible()
  await expect.element(region.getByText("Adjust settings below.")).toBeVisible()
  await expect
    .element(region.getByRole("button", { name: "Confirm" }))
    .toBeVisible()
})

test("hidden takes it off the screen", async () => {
  const screen = await renderXiv(<ActionChange hidden />)
  const title = screen.getByText("Action Change Settings")
  await expect.element(title).not.toBeVisible()
  await screen.rerender(<ActionChange />)
  await expect.element(title).toBeVisible()
})

test("a click, Enter and Space each press the close cross once", async () => {
  const onClose = vi.fn()
  const screen = await renderXiv(<ActionChange onClose={onClose} />)
  await screen.getByRole("button", { name: "Close" }).click()
  await expect.poll(() => onClose.mock.calls.length).toBe(1)
  await userEvent.keyboard("{Enter}")
  await expect.poll(() => onClose.mock.calls.length).toBe(2)
  await userEvent.keyboard(" ")
  await expect.poll(() => onClose.mock.calls.length).toBe(3)
})

test("a disabled cross can't be pressed or focused", async () => {
  const onClick = vi.fn()
  const screen = await renderXiv(<WindowClose disabled onClick={onClick} />)
  const close = screen.getByRole("button", { name: "Close" })
  await expect.element(close).toBeDisabled()
  await close.click({ force: true })
  await userEvent.tab()
  await expect.element(close).not.toHaveFocus()
  expect(onClick).not.toHaveBeenCalled()
})

test("the cross doesn't submit the form its window sits in", async () => {
  const onSubmit = vi.fn((event: React.FormEvent) => event.preventDefault())
  const screen = await renderXiv(
    <form onSubmit={onSubmit}>
      <WindowClose />
      <button>Confirm</button>
    </form>
  )
  await screen.getByRole("button", { name: "Close" }).click()
  expect(onSubmit).not.toHaveBeenCalled()
  await screen.getByRole("button", { name: "Confirm" }).click()
  await expect.poll(() => onSubmit.mock.calls.length).toBe(1)
})

const cross = (button: Element) =>
  button.querySelector("[data-slot=window-close-icon]")

const blanks: [string, React.ReactNode][] = [
  ["nothing", undefined],
  ["false", false],
  ["an empty string", ""],
  ["a list of blanks", ["", null, false]],
  ["nested empty fragments", <React.Fragment key="a">{<></>}</React.Fragment>],
]

test.each(blanks)(
  "given %s, plain or from the state, the button keeps its cross",
  async (_, blank) => {
    const screen = await renderXiv(
      <>
        <WindowClose aria-label="Plain">{blank}</WindowClose>
        <WindowClose aria-label="State">{() => blank}</WindowClose>
      </>
    )
    for (const name of ["Plain", "State"])
      expect(
        cross(screen.getByRole("button", { name }).element())
      ).toBeVisible()
  }
)

test("content of its own, plain or from the state, replaces the cross", async () => {
  const screen = await renderXiv(
    <>
      <WindowClose aria-label="Zero">{0}</WindowClose>
      <WindowClose aria-label="State" disabled>
        {({ disabled }) => <>{disabled ? "Locked" : "Open"}</>}
      </WindowClose>
      <WindowClose aria-label="Icon">
        <i title="Mark" />
      </WindowClose>
    </>
  )
  await expect.element(screen.getByTitle("Mark")).toBeInTheDocument()
  expect(
    cross(screen.getByRole("button", { name: "Icon" }).element())
  ).toBeNull()
  for (const [name, text] of [
    ["Zero", "0"],
    ["State", "Locked"],
  ]) {
    const button = screen.getByRole("button", { name })
    await expect.element(button).toHaveTextContent(text)
    expect(cross(button.element())).toBeNull()
  }
})

test("each cross on a page is painted with a metal of its own", async () => {
  const screen = await renderXiv(
    <>
      <WindowClose />
      <WindowClose />
    </>
  )
  const buttons = screen.getByRole("button", { name: "Close" }).elements()
  expect(buttons).toHaveLength(2)
  for (const button of buttons) {
    const metal = button.querySelector("linearGradient")!
    expect(document.getElementById(metal.id)).toBe(metal)
    expect(button.innerHTML).toContain(`url(#${metal.id})`)
  }
})

test.each(THEMES.map(({ value }) => value))(
  "in %s the cross is drawn one way, forked or thin",
  async (theme) => {
    const screen = await renderXiv(<WindowClose />, { theme })
    const parts = [
      ...screen.container.querySelectorAll("svg :is(circle, path)"),
    ]
    const drawn = parts.filter((part) =>
      part.checkVisibility({ opacityProperty: true })
    )
    expect(drawn.length).toBeGreaterThan(0)
    expect(drawn.length).toBeLessThan(parts.length)
    /* Only the forked cross has round ends. */
    const forked = drawn.some((part) => part.matches("circle"))
    expect(forked).toBe(!theme.startsWith("clear"))
  }
)

test("className as a string or a function, ref and other props reach the parts", async () => {
  const windowRef = React.createRef<HTMLElement>()
  const closeRef = React.createRef<HTMLButtonElement>()
  const screen = await renderXiv(
    <>
      <Window ref={windowRef} aria-label="Party" className="mine" title="Tip">
        <WindowClose
          ref={closeRef}
          aria-label="Leave"
          disabled
          className={({ disabled }) => (disabled ? "is-off" : "is-on")}
        />
      </Window>
      <WindowClose className="mine" />
    </>
  )
  const region = screen.getByRole("region", { name: "Party" })
  await expect.element(region).toHaveClass("mine")
  await expect.element(region).toHaveAttribute("title", "Tip")
  expect(windowRef.current).toBe(region.element())

  const leave = screen.getByRole("button", { name: "Leave" })
  await expect.element(leave).toHaveClass("is-off")
  /* The hook the source gives selectors, as UI SDK sets data-slot itself. */
  await expect.element(leave).toHaveAttribute("data-window-close")
  expect(closeRef.current).toBe(leave.element())
  await expect
    .element(screen.getByRole("button", { name: "Close" }))
    .toHaveClass("mine")
})
