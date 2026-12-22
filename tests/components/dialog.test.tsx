import * as React from "react"
import { expect, test, vi } from "vitest"
import { page, userEvent } from "vitest/browser"

import { Button } from "@/registry/allagan/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/registry/allagan/ui/dialog"
import { WindowCloseIcon } from "@/registry/allagan/ui/window"
import { renderXiv } from "@/tests/support/render"
import { setTheme, THEMES } from "@/tests/support/theme"

type Props = {
  content?: Partial<React.ComponentProps<typeof DialogContent>>
  footer?: React.ComponentProps<typeof DialogFooter>
  onOpenChange?: (open: boolean) => void
}

function Teleport({ content, footer, onOpenChange }: Props) {
  return (
    <Dialog onOpenChange={(open) => onOpenChange?.(open)}>
      <DialogTrigger render={<Button />}>Teleport</DialogTrigger>
      <DialogContent {...content}>
        <DialogHeader>
          <DialogTitle>Aetheryte</DialogTitle>
          <DialogDescription>Teleport to Limsa Lominsa?</DialogDescription>
        </DialogHeader>
        <DialogFooter {...footer}>
          <DialogClose render={<Button />}>No</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

const dialog = page.getByRole("dialog", { name: "Aetheryte" })
const trigger = page.getByRole("button", { name: "Teleport" })

test("the trigger opens a window named and described by its parts", async () => {
  await renderXiv(<Teleport />)
  await expect.element(dialog).not.toBeInTheDocument()
  await trigger.click()
  await expect.element(dialog).toBeVisible()
  await expect
    .element(dialog)
    .toHaveAccessibleDescription("Teleport to Limsa Lominsa?")
  await expect
    .element(dialog)
    .toContainElement(document.activeElement as HTMLElement)
})

test.each([
  ["Escape", () => userEvent.keyboard("{Escape}")],
  [
    "the corner cross",
    () => dialog.getByRole("button", { name: "Close" }).click(),
  ],
  ["a DialogClose", () => dialog.getByRole("button", { name: "No" }).click()],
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
  await renderXiv(<Teleport onOpenChange={onOpenChange} />)
  await trigger.click()
  await expect.element(dialog).toBeVisible()
  await close()
  await expect.element(dialog).not.toBeInTheDocument()
  await expect.element(trigger).toHaveFocus()
  expect(onOpenChange.mock.calls).toEqual([[true], [false]])
})

/* The shade has no role, so its slot finds it. */
const shade = () =>
  document.querySelector<HTMLElement>("[data-slot=dialog-backdrop]")

test("the whole screen behind it is shaded while it is open", async () => {
  await renderXiv(<Teleport />)
  expect(shade()).toBeNull()
  await trigger.click()
  await expect.element(dialog).toBeVisible()
  expect(shade()).toBeVisible()
  const { left, top, width, height } = shade()!.getBoundingClientRect()
  expect([left, top, width, height]).toEqual([0, 0, innerWidth, innerHeight])
  await expect.poll(() => getComputedStyle(shade()!).opacity).toBe("1")
  expect(getComputedStyle(shade()!).backgroundColor).not.toMatch(
    /transparent|[,/] 0\)$/
  )
  await userEvent.keyboard("{Escape}")
  await expect.element(dialog).not.toBeInTheDocument()
  await expect.poll(shade).toBeNull()
})

test("Tab stays inside the window", async () => {
  await renderXiv(<Teleport />)
  await trigger.click()
  await expect.element(dialog).toBeVisible()
  const close = dialog.getByRole("button", { name: "Close" })
  const no = dialog.getByRole("button", { name: "No" })
  no.element().focus()
  await userEvent.tab()
  await expect.element(close).toHaveFocus()
  await userEvent.tab()
  await expect.element(no).toHaveFocus()
})

test("showCloseButton takes the cross away, and adds a Close button to the footer", async () => {
  await renderXiv(
    <Teleport
      content={{ showCloseButton: false }}
      footer={{ showCloseButton: true }}
    />
  )
  await trigger.click()
  const close = dialog.getByRole("button", { name: "Close" })
  await expect.element(close).toHaveTextContent("Close")
  await close.click()
  await expect.element(dialog).not.toBeInTheDocument()
})

test("a controlled dialog follows its prop and only asks to close", async () => {
  const onOpenChange = vi.fn()
  const ui = (open: boolean) => (
    <Dialog open={open} onOpenChange={(next) => onOpenChange(next)}>
      <DialogContent>
        <DialogTitle>Aetheryte</DialogTitle>
      </DialogContent>
    </Dialog>
  )
  const screen = await renderXiv(ui(true))
  await expect.element(dialog).toBeVisible()
  await userEvent.keyboard("{Escape}")
  await expect.poll(() => onOpenChange.mock.calls).toEqual([[false]])
  await expect.element(dialog).toBeVisible()
  await screen.rerender(ui(false))
  await expect.element(dialog).not.toBeInTheDocument()
})

test("content can be a function of the state, and keeps the cross", async () => {
  await renderXiv(
    <Dialog defaultOpen>
      <DialogContent aria-label="Aetheryte">
        {(state) => <p>{state.open ? "Attuned" : "Lost"}</p>}
      </DialogContent>
    </Dialog>
  )
  await expect.element(dialog.getByText("Attuned")).toBeVisible()
  await expect
    .element(dialog.getByRole("button", { name: "Close" }))
    .toBeVisible()
})

/* What an icon draws, whatever its ids and sizes. */
const drawing = (part: Element) =>
  [...part.querySelectorAll("path")].map((path) => path.getAttribute("d"))

test("the lobby window has its own cross and buttons, and looks the same in every theme", async () => {
  const ui = (variant?: "lobby") => (
    <>
      <i data-testid="cross">
        <WindowCloseIcon />
      </i>
      <Dialog defaultOpen>
        <DialogContent aria-label="Aetheryte" variant={variant}>
          <DialogFooter showCloseButton />
        </DialogContent>
      </Dialog>
    </>
  )
  const close = dialog.getByRole("button", { name: "Close" })
  const cross = () => drawing(close.filter({ hasNotText: "Close" }).element())
  const footer = close.filter({ hasText: "Close" })
  const screen = await renderXiv(ui())
  await expect.element(dialog).toBeVisible()
  expect(cross()).toEqual(drawing(screen.getByTestId("cross").element()))
  await expect.element(footer).toHaveAttribute("data-variant", "default")

  await screen.rerender(ui("lobby"))
  await expect.element(footer).toHaveAttribute("data-variant", "lobby")
  expect(cross()).not.toHaveLength(0)
  expect(cross()).not.toEqual(drawing(screen.getByTestId("cross").element()))
  const face = () => getComputedStyle(dialog.element()).backgroundImage
  const dark = face()
  for (const { value } of THEMES) {
    await setTheme(value)
    expect(face(), value).toBe(dark)
  }
})

test("className as a string or a function, ref and other props reach the window", async () => {
  const ref = React.createRef<HTMLDivElement>()
  const ui = (content: React.ComponentProps<typeof DialogContent>) => (
    <Dialog defaultOpen>
      <DialogContent ref={ref} {...content}>
        <DialogTitle className="mine">Aetheryte</DialogTitle>
      </DialogContent>
    </Dialog>
  )
  const screen = await renderXiv(ui({ className: "mine", title: "Tip" }))
  await expect.element(dialog).toHaveClass("mine")
  await expect.element(dialog).toHaveAttribute("title", "Tip")
  await expect.element(dialog.getByRole("heading")).toHaveClass("mine")
  expect(ref.current).toBe(dialog.element())
  await screen.rerender(
    ui({ className: ({ open }) => (open ? "is-open" : "is-closed") })
  )
  await expect.element(dialog).toHaveClass("is-open")
  /* It is still drawn as the window. */
  await expect.element(dialog).not.toHaveStyle({ backgroundImage: "none" })
})
