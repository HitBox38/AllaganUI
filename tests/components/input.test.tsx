import * as React from "react"
import { expect, test, vi } from "vitest"
import { userEvent } from "vitest/browser"

import { Input } from "@/registry/allagan/ui/input"
import { renderXiv } from "@/tests/support/render"

test("typing changes the text and reports it after every key", async () => {
  const onValueChange = vi.fn()
  const screen = await renderXiv(
    <Input
      aria-label="Item name"
      defaultValue="Ether"
      onValueChange={(value) => onValueChange(value)}
    />
  )
  const field = screen.getByRole("textbox", { name: "Item name" })
  await expect.element(field).toHaveValue("Ether")

  await field.click()
  await userEvent.keyboard("{End}s!{Backspace}")
  await expect.element(field).toHaveValue("Ethers")
  expect(onValueChange.mock.calls).toEqual([
    ["Ethers"],
    ["Ethers!"],
    ["Ethers"],
  ])
})

test("a controlled field shows its prop, whatever is typed", async () => {
  const field = (value: string) => (
    <Input aria-label="Item name" value={value} onValueChange={() => {}} />
  )
  const screen = await renderXiv(field("Potion"))
  const textbox = screen.getByRole("textbox")
  await textbox.click()
  await userEvent.keyboard("{End}s")
  await expect.element(textbox).toHaveValue("Potion")
  await screen.rerender(field("Elixir"))
  await expect.element(textbox).toHaveValue("Elixir")
})

test("Tab skips a disabled field and reaches a read-only one, which can't be typed in", async () => {
  const screen = await renderXiv(
    <>
      <Input aria-label="Locked" disabled defaultValue="Ether" />
      <Input aria-label="Copy only" readOnly defaultValue="Ether" />
    </>
  )
  await expect
    .element(screen.getByRole("textbox", { name: "Locked" }))
    .toBeDisabled()

  await userEvent.tab()
  const copyOnly = screen.getByRole("textbox", { name: "Copy only" })
  await expect.element(copyOnly).toHaveFocus()
  await userEvent.keyboard("{End}s")
  await expect.element(copyOnly).toHaveValue("Ether")
})

test("Enter submits the form with the typed text", async () => {
  const submitted = vi.fn()
  const screen = await renderXiv(
    <form
      onSubmit={(event) => {
        event.preventDefault()
        submitted(new FormData(event.currentTarget).get("line"))
      }}
    >
      <Input variant="chat" aria-label="Chat input" name="line" />
    </form>
  )
  await screen.getByRole("textbox").click()
  await userEvent.keyboard("/gpose{Enter}")
  expect(submitted.mock.calls).toEqual([["/gpose"]])
})

test("a mistake and its explanation reach screen readers", async () => {
  const screen = await renderXiv(
    <>
      <Input aria-label="Term" aria-invalid aria-describedby="reason" />
      <p id="reason">That term is already filtered.</p>
    </>
  )
  const field = screen.getByRole("textbox")
  await expect.element(field).toBeInvalid()
  await expect
    .element(field)
    .toHaveAccessibleDescription("That term is already filtered.")
})

test("type sets the kind of field", async () => {
  const screen = await renderXiv(
    <>
      <Input aria-label="Password" type="password" />
      <Input aria-label="Emblem" type="file" />
    </>
  )
  await expect
    .element(screen.getByLabelText("Password"))
    .toHaveAttribute("type", "password")
  await expect
    .element(screen.getByLabelText("Emblem"))
    .toHaveAttribute("type", "file")
})

test("it is the window's field unless the chat line is asked for", async () => {
  const screen = await renderXiv(
    <>
      <Input aria-label="Term" />
      <Input aria-label="Window field" variant="default" />
      <Input aria-label="Chat input" variant="chat" />
    </>
  )
  const floor = (name: string) =>
    getComputedStyle(screen.getByRole("textbox", { name }).element())
      .backgroundColor
  expect(floor("Term")).toBe(floor("Window field"))
  expect(floor("Chat input")).not.toBe(floor("Term"))
})

test("className as a string or a function, ref and other props reach the field", async () => {
  const ref = React.createRef<HTMLInputElement>()
  const screen = await renderXiv(
    <>
      <Input ref={ref} aria-label="A" className="w-64" maxLength={31} />
      <Input
        aria-label="B"
        disabled
        className={({ disabled }) => (disabled ? "is-off" : "is-on")}
      />
    </>
  )
  const field = screen.getByRole("textbox", { name: "A" })
  await expect.element(field).toHaveClass("w-64")
  await expect.element(field).toHaveStyle({ width: "256px" })
  await expect.element(field).toHaveAttribute("maxlength", "31")
  expect(ref.current).toBe(field.element())
  await expect
    .element(screen.getByRole("textbox", { name: "B" }))
    .toHaveClass("is-off")
})
