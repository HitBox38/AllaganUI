import * as React from "react"
import { AlertDialogClose } from "@ui-sdk/react/alert-dialog"
import { expect, test, vi } from "vitest"
import { page, userEvent } from "vitest/browser"

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/registry/allagan/ui/alert-dialog"
import { Button } from "@/registry/allagan/ui/button"
import { renderXiv } from "@/tests/support/render"

type Props = {
  content?: Partial<React.ComponentProps<typeof AlertDialogContent>>
  yes?: React.ComponentProps<typeof AlertDialogClose>
  onAnswer?: (open: boolean, answer: string | undefined) => void
}

function ReadyCheck({ content, yes, onAnswer }: Props) {
  return (
    <AlertDialog
      onOpenChange={(open, { returnValue }) => onAnswer?.(open, returnValue)}
    >
      <AlertDialogTrigger render={<Button />}>Ready Check</AlertDialogTrigger>
      <AlertDialogContent {...content}>
        <AlertDialogHeader>
          <AlertDialogTitle>A ready check has been commenced.</AlertDialogTitle>
          <AlertDialogDescription>Are you ready?</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogClose
            value="confirm"
            render={<AlertDialogAction />}
            {...yes}
          >
            Yes
          </AlertDialogClose>
          <AlertDialogCancel value="no">No</AlertDialogCancel>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

const question = page.getByRole("alertdialog", {
  name: "A ready check has been commenced.",
})
const trigger = page.getByRole("button", { name: "Ready Check" })
const answer = (name: string) => question.getByRole("button", { name })

test("the trigger asks the question, with the first answer ready to press", async () => {
  await renderXiv(<ReadyCheck />)
  await expect.element(question).not.toBeInTheDocument()
  await trigger.click()
  await expect.element(question).toBeVisible()
  await expect.element(question).toHaveAccessibleDescription("Are you ready?")
  await expect.element(answer("Yes")).toHaveFocus()
  /* Both are plain buttons of one size. */
  const look = (name: string) => {
    const button = answer(name).element()
    const { fontSize, paddingLeft, height } = getComputedStyle(button)
    const variant = button.getAttribute("data-variant")
    return { variant, fontSize, paddingLeft, height }
  }
  expect(look("Yes").variant).toBe("default")
  expect(look("No")).toEqual(look("Yes"))
})

test.each<[string, () => Promise<void>, string | undefined]>([
  ["Escape", () => userEvent.keyboard("{Escape}"), undefined],
  ["the corner cross", () => answer("Close").click(), undefined],
  ["a Cancel", () => answer("No").click(), "no"],
  ["an Action inside a Close", () => answer("Yes").click(), "confirm"],
])(
  "%s closes it, reports the answer and gives focus back",
  async (_, close, value) => {
    const onAnswer = vi.fn()
    await renderXiv(<ReadyCheck onAnswer={onAnswer} />)
    await trigger.click()
    await expect.element(question).toBeVisible()
    await close()
    await expect.element(question).not.toBeInTheDocument()
    await expect.element(trigger).toHaveFocus()
    expect(onAnswer.mock.calls).toEqual([
      [true, undefined],
      [false, value],
    ])
  }
)

/* The shade has no role, so its slot finds it. */
const shade = () =>
  document.querySelector<HTMLElement>("[data-slot=alert-dialog-backdrop]")

test("the whole screen behind it is shaded while it is open", async () => {
  await renderXiv(<ReadyCheck />)
  expect(shade()).toBeNull()
  await trigger.click()
  await expect.element(question).toBeVisible()
  expect(shade()).toBeVisible()
  const { left, top, width, height } = shade()!.getBoundingClientRect()
  expect([left, top, width, height]).toEqual([0, 0, innerWidth, innerHeight])
  await expect.poll(() => getComputedStyle(shade()!).opacity).toBe("1")
  expect(getComputedStyle(shade()!).backgroundColor).not.toMatch(
    /transparent|[,/] 0\)$/
  )
  await userEvent.keyboard("{Escape}")
  await expect.element(question).not.toBeInTheDocument()
  await expect.poll(shade).toBeNull()
})

test("a press outside doesn't answer it", async () => {
  const onAnswer = vi.fn()
  await renderXiv(<ReadyCheck onAnswer={onAnswer} />)
  await trigger.click()
  await expect.element(question).toBeVisible()
  await userEvent.click(document.documentElement, {
    position: { x: 5, y: 5 },
    force: true,
  })
  /* The window still answers to the keyboard, and only that closes it. */
  await expect.element(question).toBeVisible()
  await userEvent.keyboard("{Escape}")
  await expect.element(question).not.toBeInTheDocument()
  expect(onAnswer).toHaveBeenCalledTimes(2)
})

test("an Action on its own runs its handler and leaves the window open", async () => {
  const onClick = vi.fn()
  await renderXiv(
    <AlertDialog defaultOpen>
      <AlertDialogContent aria-label="Discard the item?">
        <AlertDialogAction onClick={() => onClick()}>Yes</AlertDialogAction>
      </AlertDialogContent>
    </AlertDialog>
  )
  const dialog = page.getByRole("alertdialog", { name: "Discard the item?" })
  await dialog.getByRole("button", { name: "Yes" }).click()
  await expect.poll(() => onClick.mock.calls.length).toBe(1)
  await expect.element(dialog).toBeVisible()
})

test("a disabled answer can't be given", async () => {
  const onAnswer = vi.fn()
  await renderXiv(<ReadyCheck yes={{ disabled: true }} onAnswer={onAnswer} />)
  await trigger.click()
  await expect.element(answer("Yes")).toBeDisabled()
  await expect.element(answer("No")).toHaveFocus()
  await answer("Yes").click({ force: true })
  await expect.element(question).toBeVisible()
  expect(onAnswer).toHaveBeenCalledTimes(1)
})

test("Tab goes round the answers and the cross", async () => {
  await renderXiv(<ReadyCheck />)
  await trigger.click()
  await expect.element(answer("Yes")).toHaveFocus()
  for (const name of ["No", "Close", "Yes"]) {
    await userEvent.tab()
    await expect.element(answer(name)).toHaveFocus()
  }
})

test("showCloseButton takes the cross away", async () => {
  await renderXiv(<ReadyCheck content={{ showCloseButton: false }} />)
  await trigger.click()
  await expect.element(answer("No")).toBeVisible()
  await expect.element(answer("Close")).not.toBeInTheDocument()
})

test("size sm asks in a narrower window", async () => {
  const width = () => (question.element() as HTMLElement).offsetWidth
  const screen = await renderXiv(<ReadyCheck />)
  await trigger.click()
  await expect.element(question).toBeVisible()
  const plain = width()
  await screen.rerender(<ReadyCheck content={{ size: "default" }} />)
  expect(width()).toBe(plain)
  await screen.rerender(<ReadyCheck content={{ size: "sm" }} />)
  await expect.poll(width).toBeLessThan(plain)
})

test("a controlled question follows its prop and only asks to close", async () => {
  const onOpenChange = vi.fn()
  const ui = (open: boolean) => (
    <AlertDialog open={open} onOpenChange={(next) => onOpenChange(next)}>
      <AlertDialogContent>
        <AlertDialogTitle>A ready check has been commenced.</AlertDialogTitle>
      </AlertDialogContent>
    </AlertDialog>
  )
  const screen = await renderXiv(ui(true))
  await answer("Close").click()
  await expect.poll(() => onOpenChange.mock.calls).toEqual([[false]])
  await expect.element(question).toBeVisible()
  await screen.rerender(ui(false))
  await expect.element(question).not.toBeInTheDocument()
})

test("content can be a function of the state, and keeps the cross", async () => {
  await renderXiv(
    <AlertDialog defaultOpen>
      <AlertDialogContent aria-label="Ready check">
        {({ open }) => <p>{open ? "Waiting" : "Answered"}</p>}
      </AlertDialogContent>
    </AlertDialog>
  )
  const dialog = page.getByRole("alertdialog", { name: "Ready check" })
  await expect.element(dialog.getByText("Waiting")).toBeVisible()
  await expect
    .element(dialog.getByRole("button", { name: "Close" }))
    .toBeVisible()
  const cross = dialog.getByRole("button", { name: "Close" }).element()
  expect(cross.querySelector("svg")).toBeVisible()
})

test("className as a string or a function, ref and Button's props reach the parts", async () => {
  const ref = React.createRef<HTMLDivElement>()
  await renderXiv(
    <AlertDialog defaultOpen>
      <AlertDialogContent
        ref={ref}
        aria-label="Ready check"
        className={({ open }) => (open ? "is-open" : "is-closed")}
      >
        <AlertDialogAction className="mine" variant="secondary">
          Yes
        </AlertDialogAction>
        <AlertDialogCancel className="mine" variant="secondary">
          No
        </AlertDialogCancel>
      </AlertDialogContent>
    </AlertDialog>
  )
  const dialog = page.getByRole("alertdialog", { name: "Ready check" })
  await expect.element(dialog).toHaveClass("is-open")
  /* It is still drawn as the window. */
  await expect.element(dialog).not.toHaveStyle({ backgroundImage: "none" })
  expect(ref.current).toBe(dialog.element())
  for (const name of ["Yes", "No"]) {
    const button = dialog.getByRole("button", { name })
    await expect.element(button).toHaveClass("mine")
    await expect.element(button).toHaveAttribute("data-variant", "secondary")
  }
})
