import * as React from "react"
import { expect, test, vi } from "vitest"
import { page, userEvent } from "vitest/browser"

import { Button } from "@/registry/allagan/ui/button"
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/registry/allagan/ui/sheet"
import { renderXiv } from "@/tests/support/render"

type Props = {
  content?: Partial<React.ComponentProps<typeof SheetContent>>
  onOpenChange?: (open: boolean) => void
}

function Portraits({ content, onOpenChange }: Props) {
  return (
    <Sheet onOpenChange={(open) => onOpenChange?.(open)}>
      <SheetTrigger render={<Button />}>Open Portraits</SheetTrigger>
      <SheetContent {...content}>
        <SheetHeader>
          <SheetTitle>Portraits</SheetTitle>
          <SheetDescription>Select a gear set.</SheetDescription>
        </SheetHeader>
        <SheetFooter>
          <SheetClose render={<Button />}>Edit</SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}

const sheet = page.getByRole("dialog", { name: "Portraits" })
const trigger = page.getByRole("button", { name: "Open Portraits" })
const button = (name: string) => sheet.getByRole("button", { name })

test("the trigger opens a window named and described by its parts", async () => {
  await renderXiv(<Portraits />)
  await expect.element(sheet).not.toBeInTheDocument()
  await trigger.click()
  await expect.element(sheet).toBeVisible()
  await expect.element(sheet).toHaveAccessibleDescription("Select a gear set.")
  await expect.element(button("Edit")).toHaveFocus()
})

test.each<[string, () => Promise<void>]>([
  ["Escape", () => userEvent.keyboard("{Escape}")],
  ["the corner cross", () => button("Close").click()],
  ["a SheetClose", () => button("Edit").click()],
  [
    "a press outside",
    () =>
      userEvent.click(document.documentElement, {
        position: { x: 5, y: 5 },
        force: true,
      }),
  ],
])("%s closes it and gives focus back to the trigger", async (_, close) => {
  const onOpenChange = vi.fn()
  await renderXiv(<Portraits onOpenChange={onOpenChange} />)
  await trigger.click()
  await expect.element(sheet).toBeVisible()
  await close()
  await expect.element(sheet).not.toBeInTheDocument()
  await expect.element(trigger).toHaveFocus()
  expect(onOpenChange.mock.calls).toEqual([[true], [false]])
})

/* The shade has no role, so its slot finds it. */
const shade = () =>
  document.querySelector<HTMLElement>("[data-slot=dialog-backdrop]")

test("the whole screen behind it is shaded while it is open", async () => {
  await renderXiv(<Portraits />)
  expect(shade()).toBeNull()
  await trigger.click()
  await expect.element(sheet).toBeVisible()
  expect(shade()).toBeVisible()
  const { left, top, width, height } = shade()!.getBoundingClientRect()
  expect([left, top, width, height]).toEqual([0, 0, innerWidth, innerHeight])
  await expect.poll(() => getComputedStyle(shade()!).opacity).toBe("1")
  expect(getComputedStyle(shade()!).backgroundColor).not.toMatch(
    /transparent|[,/] 0\)$/
  )
  await userEvent.keyboard("{Escape}")
  await expect.element(sheet).not.toBeInTheDocument()
  await expect.poll(shade).toBeNull()
})

/* Which edges of the screen the window is parked against, a small margin away. */
function edges(element: Element) {
  const { top, right, bottom, left } = element.getBoundingClientRect()
  const gaps = {
    top,
    right: innerWidth - right,
    bottom: innerHeight - bottom,
    left,
  }
  return Object.entries(gaps)
    .filter(([, gap]) => gap >= 0 && gap < 20)
    .map(([edge]) => edge)
}

test.each([
  [undefined, ["top", "right", "bottom"]],
  ["right", ["top", "right", "bottom"]],
  ["left", ["top", "bottom", "left"]],
  ["top", ["top", "right", "left"]],
  ["bottom", ["right", "bottom", "left"]],
] as const)("side %s parks it against %j", async (side, expected) => {
  await renderXiv(<Portraits content={{ side }} />)
  await trigger.click()
  await expect.poll(() => edges(sheet.element())).toEqual(expected)
})

test("Tab stays inside the window", async () => {
  await renderXiv(<Portraits />)
  await trigger.click()
  await expect.element(button("Edit")).toHaveFocus()
  await userEvent.tab()
  await expect.element(button("Close")).toHaveFocus()
  expect(button("Close").element().querySelector("svg")).toBeVisible()
  await userEvent.tab()
  await expect.element(button("Edit")).toHaveFocus()
})

test("showCloseButton takes the cross away", async () => {
  await renderXiv(<Portraits content={{ showCloseButton: false }} />)
  await trigger.click()
  await expect.element(button("Edit")).toBeVisible()
  await expect.element(button("Close")).not.toBeInTheDocument()
})

test("a controlled sheet follows its prop and only asks to close", async () => {
  const onOpenChange = vi.fn()
  const ui = (open: boolean) => (
    <Sheet open={open} onOpenChange={(next) => onOpenChange(next)}>
      <SheetContent>
        <SheetTitle>Portraits</SheetTitle>
      </SheetContent>
    </Sheet>
  )
  const screen = await renderXiv(ui(true))
  await button("Close").click()
  await expect.poll(() => onOpenChange.mock.calls).toEqual([[false]])
  await expect.element(sheet).toBeVisible()
  await screen.rerender(ui(false))
  await expect.element(sheet).not.toBeInTheDocument()
})

test("content can be a function of the state, and keeps the cross", async () => {
  await renderXiv(
    <Sheet defaultOpen>
      <SheetContent aria-label="Portraits">
        {({ open }) => <p>{open ? "Gladiator" : "None"}</p>}
      </SheetContent>
    </Sheet>
  )
  await expect.element(sheet.getByText("Gladiator")).toBeVisible()
  await expect.element(button("Close")).toBeVisible()
})

test("className as a string or a function, and ref reach the window", async () => {
  const ref = React.createRef<HTMLDivElement>()
  await renderXiv(
    <Sheet defaultOpen>
      <SheetContent
        ref={ref}
        className={({ open }) => (open ? "is-open" : "is-closed")}
      >
        <SheetTitle className="mine">Portraits</SheetTitle>
      </SheetContent>
    </Sheet>
  )
  await expect.element(sheet).toHaveClass("is-open")
  /* It is still drawn as the window. */
  await expect.element(sheet).not.toHaveStyle({ backgroundImage: "none" })
  await expect.element(sheet.getByRole("heading")).toHaveClass("mine")
  expect(ref.current).toBe(sheet.element())
})
