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
import { renderXiv } from "@/tests/support/render"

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
