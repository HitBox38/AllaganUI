import * as React from "react"
import { expect, test, vi } from "vitest"
import { userEvent } from "vitest/browser"

import { Textarea } from "@/registry/allagan/ui/textarea"
import { renderXiv } from "@/tests/support/render"

test("Enter starts a new line, and every change is reported", async () => {
  const onValueChange = vi.fn()
  const screen = await renderXiv(
    <Textarea
      aria-label="Comment"
      defaultValue="LF"
      onValueChange={(value) => onValueChange(value)}
    />
  )
  const box = screen.getByRole("textbox", { name: "Comment" })
  await box.click()
  await userEvent.keyboard("{Control>}{End}{/Control}M{Enter}1")
  await expect.element(box).toHaveValue("LFM\n1")
  expect(onValueChange.mock.calls).toEqual([["LFM"], ["LFM\n"], ["LFM\n1"]])
})

test("a controlled box shows its prop, whatever is typed", async () => {
  const box = (value: string) => (
    <Textarea aria-label="Comment" value={value} onValueChange={() => {}} />
  )
  const screen = await renderXiv(box("Farm"))
  const textbox = screen.getByRole("textbox")
  await textbox.click()
  await userEvent.keyboard("s")
  await expect.element(textbox).toHaveValue("Farm")
  await screen.rerender(box("Practice"))
  await expect.element(textbox).toHaveValue("Practice")
})

test("numbers and arrays show the text a native textarea would", async () => {
  const words = ["Tank", "Healer"]
  const screen = await renderXiv(
    <>
      <Textarea aria-label="Number" value={0} readOnly />
      <Textarea aria-label="Default number" defaultValue={235} />
      <Textarea aria-label="List" defaultValue={words} />
      <textarea aria-label="Native list" defaultValue={words} />
      <Textarea aria-label="Nothing" />
    </>
  )
  const box = (name: string) =>
    screen.getByRole("textbox", { name, exact: true })
  await expect.element(box("Number")).toHaveValue("0")
  await expect.element(box("Default number")).toHaveValue("235")
  await expect.element(box("List")).toHaveValue("Tank,Healer")
  await expect.element(box("Native list")).toHaveValue("Tank,Healer")
  await expect.element(box("Nothing")).toHaveValue("")
})

test("it grows with its text", async () => {
  const screen = await renderXiv(<Textarea aria-label="Comment" />)
  const box = screen.getByRole("textbox")
  const { offsetHeight } = box.element() as HTMLElement
  await box.fill("1\n2\n3\n4\n5\n6")
  await expect
    .poll(() => (box.element() as HTMLElement).offsetHeight)
    .toBeGreaterThan(offsetHeight * 2)
})

/* A box in a form that counts its submits. */
async function renderInForm(props: React.ComponentProps<typeof Textarea>) {
  const submitForm = vi.fn((event: React.FormEvent) => event.preventDefault())
  const screen = await renderXiv(
    <form onSubmit={submitForm}>
      <Textarea aria-label="Message" {...props} />
    </form>
  )
  const box = screen.getByRole("textbox")
  await box.click()
  return { box, submitForm }
}

test.each([
  ["enter", "{Enter}", "{Shift>}{Enter}{/Shift}"],
  ["mod+enter", "{Control>}{Enter}{/Control}", "{Enter}"],
] as const)(
  "the shortcut %s submits the form, the other Enter starts a line",
  async (submitShortcut, submitKeys, lineKeys) => {
    const { box, submitForm } = await renderInForm({ submitShortcut })
    await userEvent.keyboard(`o/${lineKeys}`)
    await expect.element(box).toHaveValue("o/\n")
    expect(submitForm).not.toHaveBeenCalled()
    await userEvent.keyboard(submitKeys)
    await expect.element(box).toHaveValue("o/\n")
    expect(submitForm).toHaveBeenCalledOnce()
  }
)

test("onSubmitShortcut gets the text in place of the form's submit", async () => {
  const onSubmitShortcut = vi.fn()
  const { submitForm } = await renderInForm({
    submitShortcut: "enter",
    onSubmitShortcut: (value) => onSubmitShortcut(value),
  })
  await userEvent.keyboard("Hello!{Enter}")
  expect(onSubmitShortcut.mock.calls).toEqual([["Hello!"]])
  expect(submitForm).not.toHaveBeenCalled()
})

test.each<[string, React.ComponentProps<typeof Textarea>["render"]]>([
  ["the box itself", undefined],
  ["an element of your own", <textarea key="own" data-own="" />],
  [
    "a render function",
    (props) => <textarea {...(props as object)} data-own="" />,
  ],
])(
  "onSubmit is the native handler, not the shortcut's, on %s",
  async (_, render) => {
    const onSubmit = vi.fn()
    const screen = await renderXiv(
      <Textarea
        aria-label="Message"
        submitShortcut="enter"
        onSubmit={(event) => onSubmit(event.type)}
        render={render}
      />
    )
    const box = screen.getByRole("textbox", { name: "Message" })
    expect(box.element().hasAttribute("data-own")).toBe(render !== undefined)
    await box.click()
    await userEvent.keyboard("o/{Enter}")
    await expect.element(box).toHaveValue("o/\n")
    expect(onSubmit).not.toHaveBeenCalled()

    box.element().dispatchEvent(new Event("submit", { bubbles: true }))
    expect(onSubmit.mock.calls).toEqual([["submit"]])
  }
)

test("Tab skips a disabled box and reaches a read-only one, which can't be typed in", async () => {
  const screen = await renderXiv(
    <>
      <Textarea aria-label="Locked" disabled />
      <Textarea aria-label="Copy only" readOnly defaultValue="Farm" />
    </>
  )
  await expect
    .element(screen.getByRole("textbox", { name: "Locked" }))
    .toBeDisabled()
  await userEvent.tab()
  const copyOnly = screen.getByRole("textbox", { name: "Copy only" })
  await expect.element(copyOnly).toHaveFocus()
  await userEvent.keyboard("s")
  await expect.element(copyOnly).toHaveValue("Farm")
})

test("className as a string or a function, ref and other props reach the box", async () => {
  const ref = React.createRef<HTMLTextAreaElement>()
  const screen = await renderXiv(
    <>
      <Textarea
        ref={ref}
        aria-label="A"
        className="min-h-20"
        rows={3}
        onSubmit={() => {}}
      />
      <Textarea
        aria-label="B"
        disabled
        className={({ disabled }) => (disabled ? "is-off" : "is-on")}
      />
    </>
  )
  const box = screen.getByRole("textbox", { name: "A" })
  await expect.element(box).toHaveClass("min-h-20", "resize-none")
  await expect.element(box).not.toHaveClass("min-h-9")
  await expect.element(box).toHaveAttribute("rows", "3")
  expect(ref.current).toBe(box.element())
  await expect
    .element(screen.getByRole("textbox", { name: "B" }))
    .toHaveClass("is-off", "resize-none")
})
