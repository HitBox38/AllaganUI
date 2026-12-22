import * as React from "react"
import { SwordIcon } from "lucide-react"
import { expect, test, vi } from "vitest"
import { userEvent } from "vitest/browser"

import { ActionSlot } from "@/registry/allagan/ui/action-slot"
import { renderXiv } from "@/tests/support/render"

const slot = (props: Partial<React.ComponentProps<typeof ActionSlot>> = {}) => (
  <ActionSlot aria-label="Fast Blade" {...props}>
    {"children" in props ? props.children : <SwordIcon />}
  </ActionSlot>
)

test("a click, Enter and Space each use the action once", async () => {
  const onClick = vi.fn()
  const screen = await renderXiv(slot({ onClick: () => onClick() }))
  const button = screen.getByRole("button", { name: "Fast Blade" })
  await button.click()
  await expect.poll(() => onClick.mock.calls.length).toBe(1)
  await userEvent.keyboard("{Enter}")
  await expect.poll(() => onClick.mock.calls.length).toBe(2)
  await userEvent.keyboard(" ")
  await expect.poll(() => onClick.mock.calls.length).toBe(3)
})

test.each<[string, React.ComponentProps<typeof ActionSlot>]>([
  ["Key 1", { keybind: "1" }],
  ["Key 0", { keybind: 0 }],
  ["1000 MP", { cost: 1000 }],
  ["0 GP", { cost: 0, costResource: "GP" }],
  ["Recast 77 seconds", { recast: 77 }],
  ["Recast 0 seconds", { recast: 0 }],
  ["Recast 2 minutes", { recast: 2, recastUnit: "minutes" }],
  ["2 charges", { charges: 2 }],
  ["1 charge", { charges: 1 }],
  ["1 charge", { charges: "1" }],
  ["0 charges", { charges: 0 }],
  ["68 held", { charges: 68, chargesKind: "items" }],
  ["3 potions", { charges: 3, chargesUnit: "potions" }],
])("a screen reader hears %j", async (description, props) => {
  const screen = await renderXiv(slot(props))
  await expect
    .element(screen.getByRole("button", { name: "Fast Blade" }))
    .toHaveAccessibleDescription(description)
})

test("your own description comes first, then what the slot draws", async () => {
  const props = {
    "aria-describedby": "tip",
    keybind: "4",
    cost: 400,
    charges: 2,
  }
  const ui = (recast?: number) => (
    <>
      <p id="tip">Delivers an attack.</p>
      {slot({ ...props, recast })}
    </>
  )
  const screen = await renderXiv(ui())
  const button = screen.getByRole("button")
  await expect
    .element(button)
    .toHaveAccessibleDescription("Delivers an attack. Key 4 400 MP 2 charges")

  /* The seconds left stand where the cost was. */
  await screen.rerender(ui(12))
  await expect
    .element(button)
    .toHaveAccessibleDescription(
      "Delivers an attack. Key 4 Recast 12 seconds 2 charges"
    )
  await expect.element(button).not.toHaveTextContent("400")
})

const nothing: [string, React.ReactNode][] = [
  ["undefined", undefined],
  ["false", false],
  ["an empty string", ""],
  ["a list of blanks", ["", null, false]],
  [
    "nested empty fragments",
    <React.Fragment key="outer">{<></>}</React.Fragment>,
  ],
]

test.each(nothing)(
  "%s as art leaves an empty slot, and elsewhere draws nothing",
  async (_, blank) => {
    const screen = await renderXiv(
      slot({
        children: blank,
        keybind: blank,
        cost: blank,
        recast: blank,
        charges: blank,
      })
    )
    const button = screen.getByRole("button", { name: "Fast Blade" })
    await expect.element(button).toHaveAttribute("data-slot-empty")
    await expect.element(button).toHaveAccessibleDescription("")
    expect(button.element().textContent).toBe("")
  }
)

test("an empty slot can still be pressed, and 0 counts as art", async () => {
  const onClick = vi.fn()
  const screen = await renderXiv(
    <>
      {slot({ children: null, onClick: () => onClick() })}
      <ActionSlot aria-label="Zero">{0}</ActionSlot>
    </>
  )
  await screen.getByRole("button", { name: "Fast Blade" }).click()
  await expect.poll(() => onClick.mock.calls.length).toBe(1)
  await expect
    .element(screen.getByRole("button", { name: "Zero" }))
    .not.toHaveAttribute("data-slot-empty")
})

test("an unavailable action takes focus and says its cost, but doesn't go off", async () => {
  const onClick = vi.fn()
  const screen = await renderXiv(
    slot({ unavailable: true, cost: 2000, onClick: () => onClick() })
  )
  const button = screen.getByRole("button")
  await userEvent.tab()
  await expect.element(button).toHaveFocus()
  await expect.element(button).toHaveAttribute("aria-disabled", "true")
  await expect.element(button).toHaveAccessibleDescription("2000 MP")
  await userEvent.keyboard("{Enter} ")
  await button.click({ force: true })
  expect(onClick).not.toHaveBeenCalled()
})

test.each([false, true])(
  "a disabled slot can't be focused or used (unavailable too: %s)",
  async (unavailable) => {
    const onClick = vi.fn()
    const screen = await renderXiv(
      slot({ disabled: true, unavailable, onClick: () => onClick() })
    )
    const button = screen.getByRole("button")
    await userEvent.tab()
    await expect.element(button).not.toHaveFocus()
    await button.click({ force: true })
    expect(onClick).not.toHaveBeenCalled()
  }
)

/* The clock's shade starts where the time gone ends, in degrees from 12 o'clock. */
const elapsed = (button: Element) =>
  button
    .querySelector<HTMLElement>("[style*='--elapsed']")
    ?.style.getPropertyValue("--elapsed")

test.each([
  ["just used", 1, "0deg"],
  ["a quarter left", 0.25, "270deg"],
  ["more than all of it", 1.5, "0deg"],
  ["ready", 0, undefined],
  ["less than nothing", -1, undefined],
  ["not a number", NaN, undefined],
])("the recast clock, %s: %d", async (_, cooldown, angle) => {
  const screen = await renderXiv(slot({ cooldown }))
  expect(elapsed(screen.getByRole("button").element())).toBe(angle)
})

test.each([
  ["just used", 1, []],
  ["a third gone", 0.67, [45]],
  ["two thirds gone", 0.33, [45, 135, 225]],
])(
  "the recast clock's bright slice, %s: cooldown %d",
  async (_, cooldown, quarters) => {
    const screen = await renderXiv(slot({ cooldown, children: "Icon" }))
    const slice = screen.container.querySelector("path")!
    const { x, y, width, height } = slice.ownerSVGElement!.viewBox.baseVal
    /* Whether the slice covers a point, given its angle from 12 o'clock and its share of the way to the edge. */
    const covers = (angle: number, reach: number) => {
      const radians = (angle * Math.PI) / 180
      return slice.isPointInFill(
        new DOMPoint(
          x + (width / 2) * (1 + reach * Math.sin(radians)),
          y + (height / 2) * (1 - reach * Math.cos(radians))
        )
      )
    }
    const angles = [45, 135, 225, 315]
    expect(angles.filter((angle) => covers(angle, 0.1))).toEqual(quarters)
    expect(angles.filter((angle) => covers(angle, 0.85))).toEqual(quarters)
    expect(angles.filter((angle) => covers(angle, 1))).toEqual([])
  }
)

test("only an action that is ready to combo has the marching ring", async () => {
  const ui = (proc?: boolean) => slot({ proc, children: "Icon" })
  const screen = await renderXiv(ui())
  const ring = () => screen.getByRole("button").element().querySelector("svg")
  expect(ring()).toBeNull()
  await screen.rerender(ui(true))
  expect(ring()).toBeVisible()
  await screen.rerender(ui(false))
  expect(ring()).toBeNull()
})

test("an unavailable icon and a disabled one each look their own way", async () => {
  const screen = await renderXiv(
    <>
      {slot({ children: "Ready" })}
      {slot({ children: "Unavailable", unavailable: true })}
      {slot({ children: "Disabled", disabled: true })}
    </>
  )
  const [ready, unavailable, disabled] = [
    "Ready",
    "Unavailable",
    "Disabled",
  ].map(
    (art) =>
      getComputedStyle(screen.getByText(art, { exact: true }).element()).filter
  )
  expect(ready).toBe("none")
  expect(unavailable).not.toBe(ready)
  expect(disabled).not.toBe(ready)
  expect(unavailable).not.toBe(disabled)
})

test("a number of charges is edged as charges unless it counts items", async () => {
  const screen = await renderXiv(
    <>
      {slot({ charges: "2" })}
      {slot({ charges: "3", chargesKind: "charges" })}
      {slot({ charges: "68", chargesKind: "items" })}
    </>
  )
  const [plain, charges, items] = ["2 charges", "3 charges", "68 held"].map(
    (text) => getComputedStyle(screen.getByText(text).element()).textShadow
  )
  expect(plain).toBe(charges)
  expect(plain).not.toBe(items)
})

test("a use flashes the icon white, unless the action is still recasting or the slot is empty", async () => {
  const onClick = vi.fn()
  const screen = await renderXiv(
    <>
      {slot({ "aria-label": "Recasting", cooldown: 0.5, onClick })}
      {slot({ "aria-label": "Empty", children: null, onClick })}
      {slot({
        "aria-label": "Stopped",
        onClick: (event) => event.preventDefault(),
      })}
      {slot({ "aria-label": "Unknown recast", cooldown: NaN, onClick })}
      {slot({ "aria-label": "Ready", onClick })}
    </>
  )
  /* The flash is gone in 200ms, so note each as it is drawn. */
  const flashed: (string | null)[] = []
  const observer = new MutationObserver((records) => {
    for (const { addedNodes, target } of records)
      for (const node of addedNodes)
        if ((node as Element).matches?.("[class*=xiv-flash]"))
          flashed.push(
            (target as Element).closest("button")!.getAttribute("aria-label")
          )
  })
  observer.observe(screen.container, { childList: true, subtree: true })
  for (const name of [
    "Recasting",
    "Empty",
    "Stopped",
    "Unknown recast",
    "Ready",
  ])
    await screen.getByRole("button", { name }).click()
  await expect.poll(() => flashed).toEqual(["Unknown recast", "Ready"])
  expect(onClick).toHaveBeenCalledTimes(4)
  await expect
    .poll(() => screen.container.querySelector("[class*=xiv-flash]"))
    .toBeNull()
  observer.disconnect()
})

test.each([
  ["Enter", "{Enter>}", "{/Enter}"],
  ["Space", "{ >}", "{/ }"],
])("%s dips the icon while it is held", async (_, down, up) => {
  const screen = await renderXiv(slot())
  const button = screen.getByRole("button")
  await userEvent.tab()
  await userEvent.keyboard(down)
  await expect.element(button).toHaveAttribute("data-held")
  await userEvent.keyboard(up)
  await expect.element(button).not.toHaveAttribute("data-held")
})

const pointer = (type: string, button = 0) =>
  new PointerEvent(type, { bubbles: true, button })

test.each([
  [
    "letting go",
    (button: Element) => button.dispatchEvent(pointer("pointerup")),
  ],
  [
    "a cancelled touch",
    (button: Element) => button.dispatchEvent(pointer("pointercancel")),
  ],
  [
    "sliding off",
    (button: Element) => button.dispatchEvent(pointer("pointerout")),
  ],
  ["losing focus", (button: Element) => (button as HTMLElement).blur()],
])("a press dips the icon until %s", async (_, release) => {
  const screen = await renderXiv(slot())
  const button = screen.getByRole("button")
  button.element().focus()
  button.element().dispatchEvent(pointer("pointerdown"))
  await expect.element(button).toHaveAttribute("data-held")
  release(button.element())
  await expect.element(button).not.toHaveAttribute("data-held")
})

const key = (init: KeyboardEventInit) =>
  new KeyboardEvent("keydown", { bubbles: true, cancelable: true, ...init })

const stop = (event: React.SyntheticEvent) => event.preventDefault()

test.each<[string, Event, Partial<React.ComponentProps<typeof ActionSlot>>]>([
  ["a right-click", pointer("pointerdown", 2), {}],
  ["another key", key({ key: "a" }), {}],
  ["a key held since before", key({ key: "Enter", repeat: true }), {}],
  ["a press you stop", pointer("pointerdown"), { onPointerDown: stop }],
  ["a key you stop", key({ key: "Enter" }), { onKeyDown: stop }],
  ["a press on an empty slot", pointer("pointerdown"), { children: null }],
  ["a key on an empty slot", key({ key: "Enter" }), { children: null }],
])("%s doesn't dip the icon", async (_, event, props) => {
  const screen = await renderXiv(slot(props))
  const button = screen.getByRole("button")
  button.element().dispatchEvent(event)
  await screen.rerender(slot({ keybind: "1" }))
  await expect.element(button).toHaveAccessibleDescription("Key 1")
  await expect.element(button).not.toHaveAttribute("data-held")
})

test("letting go of another key leaves the icon down", async () => {
  const screen = await renderXiv(slot())
  const button = screen.getByRole("button")
  await userEvent.tab()
  await userEvent.keyboard("{Enter>}{a}")
  await screen.rerender(slot({ keybind: "1" }))
  await expect.element(button).toHaveAccessibleDescription("Key 1")
  await expect.element(button).toHaveAttribute("data-held")
  await userEvent.keyboard("{/Enter}")
  await expect.element(button).not.toHaveAttribute("data-held")
})

test("your own press handlers run beside the slot's", async () => {
  const calls: string[] = []
  const log = (event: React.SyntheticEvent) => calls.push(event.type)
  const screen = await renderXiv(
    slot({
      onPointerDown: log,
      onPointerUp: log,
      onPointerLeave: log,
      onPointerCancel: log,
      onKeyDown: log,
      onKeyUp: log,
      onBlur: log,
    })
  )
  const button = screen.getByRole("button").element()
  button.focus()
  await userEvent.keyboard("{Enter}")
  button.blur()
  for (const type of ["pointerdown", "pointerup", "pointercancel"])
    button.dispatchEvent(pointer(type))
  button.dispatchEvent(pointer("pointerout"))
  expect(calls).toEqual([
    "keydown",
    "keyup",
    "blur",
    "pointerdown",
    "pointerup",
    "pointercancel",
    "pointerleave",
  ])
})

test("a slot disabled mid-press comes back released", async () => {
  const screen = await renderXiv(slot())
  const button = screen.getByRole("button")
  button.element().dispatchEvent(pointer("pointerdown"))
  await expect.element(button).toHaveAttribute("data-held")
  await screen.rerender(slot({ disabled: true }))
  await expect.element(button).not.toHaveAttribute("data-held")
  await screen.rerender(slot())
  await expect.element(button).toBeEnabled()
  await expect.element(button).not.toHaveAttribute("data-held")
})

test("a handler's Promise keeps the slot from a second use until it settles", async () => {
  const cast = Promise.withResolvers<void>()
  const onClick = vi.fn(() => cast.promise)
  const screen = await renderXiv(slot({ onClick }))
  const button = screen.getByRole("button")
  await button.click()
  await expect.element(button).toHaveAttribute("data-pending")
  await button.click({ force: true })
  expect(onClick).toHaveBeenCalledTimes(1)
  cast.resolve()
  await expect.element(button).not.toHaveAttribute("data-pending")
  await button.click()
  await expect.poll(() => onClick.mock.calls.length).toBe(2)
})

test("className as a string or a function, ref and other props reach the button", async () => {
  const ref = React.createRef<HTMLButtonElement>()
  const screen = await renderXiv(
    <>
      {slot({ ref, className: "mine", title: "Tip" })}
      {slot({
        "aria-label": "Off",
        disabled: true,
        className: ({ disabled }) => (disabled ? "is-off" : "is-on"),
      })}
    </>
  )
  const button = screen.getByRole("button", { name: "Fast Blade" })
  await expect.element(button).toHaveClass("mine")
  await expect.element(button).toHaveAttribute("title", "Tip")
  expect(ref.current).toBe(button.element())
  await expect
    .element(screen.getByRole("button", { name: "Off" }))
    .toHaveClass("is-off")
})
