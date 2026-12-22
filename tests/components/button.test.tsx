import * as React from "react"
import { expect, test, vi } from "vitest"
import { userEvent } from "vitest/browser"

import { Button } from "@/registry/allagan/ui/button"
import { renderXiv } from "@/tests/support/render"

test("a click, Enter and Space each press it once", async () => {
  const onClick = vi.fn()
  const screen = await renderXiv(
    <Button onClick={() => onClick()}>Commence</Button>
  )
  await screen.getByRole("button", { name: "Commence" }).click()
  await expect.poll(() => onClick.mock.calls.length).toBe(1)
  await userEvent.keyboard("{Enter}")
  await expect.poll(() => onClick.mock.calls.length).toBe(2)
  await userEvent.keyboard(" ")
  await expect.poll(() => onClick.mock.calls.length).toBe(3)
})

test("a pending button keeps its name and focus and ignores presses until the wait is over", async () => {
  const onClick = vi.fn()
  const button = (pending: boolean) => (
    <Button pending={pending} onClick={() => onClick()}>
      Register
    </Button>
  )
  const screen = await renderXiv(button(false))
  const register = screen.getByRole("button", { name: "Register" })
  await userEvent.tab()
  await expect.element(register).toHaveFocus()

  await screen.rerender(button(true))
  await expect.element(register).toHaveAttribute("aria-busy", "true")
  await expect.element(register).toHaveAttribute("aria-disabled", "true")
  await userEvent.keyboard("{Enter}")
  await userEvent.keyboard(" ")
  await register.click({ force: true })
  await expect.element(register).toHaveFocus()
  expect(onClick).not.toHaveBeenCalled()

  await screen.rerender(button(false))
  await expect.element(register).not.toHaveAttribute("aria-busy")
  await expect.element(register).not.toHaveAttribute("aria-disabled")
  await userEvent.keyboard("{Enter}")
  await expect.poll(() => onClick.mock.calls.length).toBe(1)
})

test("a ring stands over the button only while it is pending", async () => {
  const screen = await renderXiv(
    <>
      <Button>Join</Button>
      <Button pending>Leave</Button>
    </>
  )
  const ring = (name: string) =>
    getComputedStyle(screen.getByRole("button", { name }).element(), "::after")
      .content
  expect([ring("Join"), ring("Leave")]).toEqual(["none", '""'])
})

test("a form is sent by a submit button, but not by a plain one or one that is pending", async () => {
  const onSubmit = vi.fn()
  const form = (pending: boolean) => (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        onSubmit()
      }}
    >
      <input aria-label="Comment" />
      <Button>Reset</Button>
      <Button type="submit" pending={pending}>
        Recruit Members
      </Button>
    </form>
  )
  const screen = await renderXiv(form(true))
  const submit = screen.getByRole("button", { name: "Recruit Members" })
  await submit.click({ force: true })
  await screen.getByRole("textbox").click()
  await userEvent.keyboard("{Enter}")
  await screen.rerender(form(false))
  await screen.getByRole("button", { name: "Reset" }).click()
  expect(onSubmit).not.toHaveBeenCalled()

  await submit.click()
  await expect.poll(() => onSubmit.mock.calls.length).toBe(1)
})

test("a disabled button can't be pressed or focused, pending or not, unless it asks to stay focusable", async () => {
  const onClick = vi.fn()
  const screen = await renderXiv(
    <>
      <Button disabled onClick={onClick}>
        Withdraw
      </Button>
      <Button disabled pending onClick={onClick}>
        Wait
      </Button>
      <Button disabled pending focusableWhenDisabled onClick={onClick}>
        Explain
      </Button>
    </>
  )
  await userEvent.tab()
  await expect
    .element(screen.getByRole("button", { name: "Explain" }))
    .toHaveFocus()
  await userEvent.keyboard("{Enter}")
  for (const name of ["Withdraw", "Wait"]) {
    const button = screen.getByRole("button", { name })
    await expect.element(button).toBeDisabled()
    await button.click({ force: true })
  }
  expect(onClick).not.toHaveBeenCalled()
})

test.each([
  ["idle", {}, "idle on"],
  ["disabled", { disabled: true }, "idle off"],
  ["pending", { pending: true }, "waiting on"],
  ["pending and disabled", { pending: true, disabled: true }, "waiting off"],
])(
  "%s: className, style, children and render read the state you set",
  async (_, props, words) => {
    const describe = (state: { pending: boolean; disabled: boolean }) =>
      `${state.pending ? "waiting" : "idle"} ${state.disabled ? "off" : "on"}`
    const screen = await renderXiv(
      <>
        <Button
          {...props}
          className={describe}
          style={(state) => ({ "--state": describe(state) }) as object}
        >
          {describe}
        </Button>
        <Button
          {...props}
          render={(element, state) => (
            <button {...element} title={describe(state)} />
          )}
        >
          Own element
        </Button>
      </>
    )
    const button = screen.getByRole("button", { name: words })
    await expect.element(button).toHaveClass(...words.split(" "))
    const { style } = button.element() as HTMLElement
    expect(style.getPropertyValue("--state")).toBe(words)
    await expect
      .element(screen.getByRole("button", { name: "Own element" }))
      .toHaveAttribute("title", words)
  }
)

test("known bug: a pending button in a disabled fieldset is told it isn't disabled", async () => {
  /* UI SDK counts a disabled fieldset as disabled, and so does this button while it isn't
     pending; a pending one looks only at its own disabled prop. */
  const words = ({ disabled }: { disabled: boolean }) =>
    disabled ? "off" : "on"
  const screen = await renderXiv(
    <fieldset disabled>
      <Button title="Idle">{words}</Button>
      <Button title="Waiting" pending>
        {words}
      </Button>
    </fieldset>
  )
  await expect.element(screen.getByTitle("Idle")).toHaveTextContent("off")
  await expect.element(screen.getByTitle("Waiting")).toHaveTextContent("on")
})

test("a Promise from onClick makes it pending until it settles", async () => {
  const answer = Promise.withResolvers<void>()
  const screen = await renderXiv(
    <Button onClick={() => answer.promise}>
      {({ pending }) => (pending ? "Waiting" : "Ready")}
    </Button>
  )
  const button = screen.getByRole("button")
  await expect.element(button).toHaveTextContent("Ready")
  await button.click()
  await expect.element(button).toHaveTextContent("Waiting")
  await expect.element(button).toHaveAttribute("aria-busy", "true")
  answer.resolve()
  await expect.element(button).toHaveTextContent("Ready")
})

test("it can be a link, which a pending one won't follow", async () => {
  const link = (pending: boolean) => (
    <Button pending={pending} render={<a href="#duty-finder" />}>
      Duty Finder
    </Button>
  )
  const screen = await renderXiv(link(true))
  const duty = screen.getByRole("link", { name: "Duty Finder" })
  await duty.click({ force: true })
  expect(location.hash).toBe("")
  await screen.rerender(link(false))
  await duty.click()
  await expect.poll(() => location.hash).toBe("#duty-finder")
  history.replaceState(null, "", location.pathname + location.search)
})

test("without a variant or size it is the default one", async () => {
  const screen = await renderXiv(
    <>
      <Button>Bare</Button>
      <Button variant="default" size="default">
        Named
      </Button>
      <Button variant="ghost">Ghost</Button>
      <Button size="lg">Large</Button>
    </>
  )
  const look = (name: string) => {
    const button = screen.getByRole("button", { name }).element()
    const { height, minWidth, backgroundImage } = getComputedStyle(button)
    return { height, minWidth, backgroundImage }
  }
  expect(look("Bare")).toEqual(look("Named"))
  expect(look("Bare")).not.toEqual(look("Ghost"))
  expect(look("Bare")).not.toEqual(look("Large"))
})

test("className, style, ref and other props reach the button", async () => {
  const ref = React.createRef<HTMLButtonElement>()
  const screen = await renderXiv(
    <Button
      ref={ref}
      size="icon"
      aria-label="Search"
      aria-pressed
      className="size-12"
      style={{ order: 2 }}
    />
  )
  const button = screen.getByRole("button", { name: "Search", pressed: true })
  await expect.element(button).toHaveStyle({ order: "2", width: "48px" })
  expect(ref.current).toBe(button.element())
})
