import * as React from "react"
import { beforeEach, expect, test, vi } from "vitest"
import { page, userEvent } from "vitest/browser"

import {
  Toast,
  ToastAction,
  ToastClose,
  Toaster,
  ToastRegion,
  ToastTitle,
  createToaster,
  toast,
} from "@/registry/allagan/ui/toast"
import { renderXiv } from "@/tests/support/render"

const NOTICE = "You sense a level 50 unspoiled rocky outcrop to the southwest."
const STAYS = { duration: Infinity }

const region = page.getByRole("region", { name: "Notifications" })
const notice = (name: string) => region.getByRole("listitem", { name })
const cross = (name: string) =>
  notice(name).getByRole("button", { name: "Close notice" })
const top = (name: string) => notice(name).element().getBoundingClientRect().top

/* A pointer left over the notices by the last test would spread the stack. */
beforeEach(() =>
  userEvent.hover(document.documentElement, { position: { x: 1, y: 1 } })
)

/* A Toaster of its own, so notices don't leak into the next test. */
async function renderToaster(props?: React.ComponentProps<typeof Toaster>) {
  const toaster = createToaster()
  await renderXiv(<Toaster toaster={toaster} {...props} />)
  return toaster
}

test("toast() shows a notice named and described by its text, beside the page", async () => {
  await renderXiv(
    <Toaster>
      <button
        onClick={() => toast(NOTICE, { ...STAYS, description: "Mining" })}
      >
        Sense
      </button>
    </Toaster>
  )
  await page.getByRole("button", { name: "Sense" }).click()
  await expect.element(notice(NOTICE)).toBeVisible()
  await expect.element(notice(NOTICE)).toHaveAccessibleDescription("Mining")
  toast.dismiss()
  await expect.element(notice(NOTICE)).not.toBeInTheDocument()
})

test("a notice leaves by itself once its time is up", async () => {
  const onDismiss = vi.fn()
  const toaster = await renderToaster()
  toaster(NOTICE, {
    duration: 200,
    onDismiss: ({ reason }) => onDismiss(reason),
  })
  await expect.element(notice(NOTICE)).toBeVisible()
  await expect.element(notice(NOTICE)).not.toBeInTheDocument()
  expect(onDismiss.mock.calls).toEqual([["timeout"]])
})

const icon = (name: string) =>
  notice(name).element().querySelector("[data-slot=toast-icon] svg")

test("each type has an icon of its own, which screen readers skip", async () => {
  const toaster = await renderToaster({ maxVisible: 9 })
  const types = ["success", "info", "warning", "error", "loading"] as const
  for (const type of types) toaster(type, { ...STAYS, type })
  await expect.element(notice("loading")).toBeVisible()
  const icons = types.map((type) => icon(type)!)
  expect(new Set(icons.map((svg) => svg.innerHTML)).size).toBe(types.length)
  for (const svg of icons) expect(svg).toHaveAttribute("aria-hidden", "true")
})

test.each(["default", "quest", "__proto__", "toString"])(
  "the type %j has no icon",
  async (type) => {
    const toaster = await renderToaster()
    toaster(NOTICE, { ...STAYS, type: type as "default" })
    await expect.element(notice(NOTICE)).toBeVisible()
    expect(icon(NOTICE)).toBeNull()
  }
)

test("an update changes the text and icon in place", async () => {
  const toaster = await renderToaster()
  const id = toaster.loading("Gathering", STAYS)
  await expect.element(notice("Gathering")).toBeVisible()
  const loading = icon("Gathering")!.innerHTML
  toaster.update(id, { type: "success", title: "Gathered" })
  await expect.element(notice("Gathered")).toBeVisible()
  await expect.element(notice("Gathering")).not.toBeInTheDocument()
  expect(icon("Gathered")!.innerHTML).not.toBe(loading)
})

test("the action is a button that runs and closes the notice", async () => {
  const onAction = vi.fn()
  const toaster = await renderToaster()
  toaster(NOTICE, {
    ...STAYS,
    action: { label: "Open Map", onAction: () => onAction() },
  })
  await notice(NOTICE).getByRole("button", { name: "Open Map" }).click()
  await expect.element(notice(NOTICE)).not.toBeInTheDocument()
  expect(onAction).toHaveBeenCalledTimes(1)
})

test("the cross shows under the pointer, and closes the notice", async () => {
  const onDismiss = vi.fn()
  const toaster = await renderToaster()
  toaster(NOTICE, {
    ...STAYS,
    onDismiss: ({ reason }) => onDismiss(reason),
  })
  await expect.element(cross(NOTICE)).toHaveStyle({ opacity: "0" })
  await notice(NOTICE).hover()
  await expect.element(cross(NOTICE)).toHaveStyle({ opacity: "1" })
  await cross(NOTICE).click()
  await expect.element(notice(NOTICE)).not.toBeInTheDocument()
  expect(onDismiss.mock.calls).toEqual([["close-press"]])
})

test("F6, Tab and Enter close a notice from the keyboard, and focus goes back", async () => {
  const toaster = createToaster()
  await renderXiv(
    <Toaster toaster={toaster}>
      <button>Gather</button>
    </Toaster>
  )
  toaster(NOTICE, STAYS)
  await expect.element(notice(NOTICE)).toBeVisible()
  const gather = page.getByRole("button", { name: "Gather" })
  await gather.click()
  await userEvent.keyboard("{F6}")
  await expect.element(notice(NOTICE)).toHaveFocus()
  await userEvent.tab()
  await expect.element(cross(NOTICE)).toHaveFocus()
  await expect.element(cross(NOTICE)).toHaveStyle({ opacity: "1" })
  await userEvent.keyboard("{Enter}")
  await expect.element(notice(NOTICE)).not.toBeInTheDocument()
  await expect.element(gather).toHaveFocus()
})

test("older notices fold behind the newest until the pointer spreads them", async () => {
  const toaster = await renderToaster()
  toaster("Older", STAYS)
  toaster("Newer", STAYS)
  await expect.element(notice("Newer")).toBeVisible()
  const text = (name: string) =>
    notice(name)
      .element()
      .querySelector<HTMLElement>("[data-slot=toast-content]")!
  await expect.element(text("Older")).toHaveStyle({ opacity: "0" })
  await expect.element(text("Newer")).toHaveStyle({ opacity: "1" })
  await notice("Newer").hover()
  await expect.element(text("Older")).toHaveStyle({ opacity: "1" })
  const { bottom } = notice("Newer").element().getBoundingClientRect()
  await expect.poll(() => top("Older")).toBeGreaterThanOrEqual(bottom)
})

test.each([
  ["down from the top", undefined, 1],
  ["up from the bottom", "bottom", -1],
] as const)("newer notices push older ones %s", async (_, side, direction) => {
  const toaster = await renderToaster({ side, expanded: true })
  toaster("Older", STAYS)
  toaster("Newer", STAYS)
  await expect.element(notice("Newer")).toBeVisible()
  await expect
    .poll(() => Math.sign(top("Older") - top("Newer")))
    .toBe(direction)
  /* The stack hangs from its own half of the screen. */
  expect(Math.sign(innerHeight / 2 - top("Newer"))).toBe(direction)
})

test.each([
  [undefined, 0],
  ["start", -1],
  ["end", 1],
] as const)(
  "align %s puts it on its side of the screen",
  async (align, side) => {
    const toaster = await renderToaster({ align })
    toaster("Hi", STAYS)
    await expect.element(notice("Hi")).toBeVisible()
    const offset = () => {
      const { left, right } = notice("Hi").element().getBoundingClientRect()
      const fromMiddle = (left + right) / 2 - document.body.clientWidth / 2
      return Math.abs(fromMiddle) < 2 ? 0 : Math.sign(fromMiddle)
    }
    await expect.poll(offset).toBe(side)
  }
)

type CloseChildren = React.ComponentProps<typeof ToastClose>["children"]

async function renderClose(props: React.ComponentProps<typeof ToastClose>) {
  const toaster = createToaster()
  await renderXiv(
    <ToastRegion toaster={toaster}>
      {() => (
        <Toast>
          <ToastTitle />
          <ToastClose {...props} />
        </Toast>
      )}
    </ToastRegion>
  )
  toaster(NOTICE, STAYS)
  await expect.element(cross(NOTICE)).toBeInTheDocument()
  return cross(NOTICE).element()
}

test.each<[string, CloseChildren]>([
  ["nothing", undefined],
  ["an empty string", ""],
  ["a list of blanks", ["", null, false]],
  ["a function that gives nothing", () => null],
])("a ToastClose given %s keeps its cross", async (_, children) => {
  const close = await renderClose({ children })
  expect(close.querySelector("svg")).not.toBeNull()
})

test.each<[string, CloseChildren, string]>([
  ["0", 0, "0"],
  ["text", "Got it", "Got it"],
  [
    "a function of its state",
    ({ pending }) => `Pending: ${pending}`,
    "Pending: false",
  ],
])("a ToastClose given %s shows it instead", async (_, children, text) => {
  const close = await renderClose({ children })
  expect(close).toHaveTextContent(text)
  expect(close.querySelector("svg")).toBeNull()
})

test("known bug: a disabled ToastClose looks like one that works", async () => {
  /* Its cross should fade (toast.tsx, above ToastClose), but the style waits for
     data-disabled, which UI SDK's ToastClose never sets: only `disabled` is there. */
  const close = await renderClose({ disabled: true })
  expect(close).toBeDisabled()
  expect(close).not.toHaveAttribute("data-disabled")
  expect(getComputedStyle(close).color).toBe("rgb(240, 226, 197)")
})

test("className as a string or a function, and ref reach the parts", async () => {
  const ref = React.createRef<HTMLLIElement>()
  const toaster = createToaster()
  await renderXiv(
    <ToastRegion toaster={toaster} className="mine">
      {() => (
        <Toast ref={ref} className={({ type }) => `is-${type}`}>
          <ToastTitle />
          <ToastAction className="mine" />
        </Toast>
      )}
    </ToastRegion>
  )
  toaster.error(NOTICE, { ...STAYS, action: { label: "Retry" } })
  await expect.element(notice(NOTICE)).toHaveClass("is-error", "group/toast")
  await expect.element(region).toHaveClass("mine", "fixed")
  await expect
    .element(notice(NOTICE).getByRole("button", { name: "Retry" }))
    .toHaveClass("mine", "shrink-0")
  expect(ref.current).toBe(notice(NOTICE).element())
})
