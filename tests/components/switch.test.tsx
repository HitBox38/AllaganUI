import * as React from "react"
import { expect, test, vi } from "vitest"
import { userEvent } from "vitest/browser"

import { Switch } from "@/registry/allagan/ui/switch"
import { renderXiv } from "@/tests/support/render"

/* Points on the default size, 36 by 70 pixels, inside each end of the rocker. */
const TOP = { x: 18, y: 14 }
const BOTTOM = { x: 18, y: 56 }
const LEFT = { x: 14, y: 18 }
const RIGHT = { x: 56, y: 18 }

test.each([
  ["vertical", "ltr", TOP, BOTTOM],
  ["horizontal", "ltr", LEFT, RIGHT],
  ["horizontal", "rtl", RIGHT, LEFT],
] as const)(
  "%s in %s: the raised end rocks it over, the end already down does nothing",
  async (orientation, dir, first, second) => {
    const onCheckedChange = vi.fn()
    const screen = await renderXiv(
      <div dir={dir}>
        <Switch
          aria-label="Mouse mode"
          orientation={orientation}
          onCheckedChange={(checked) => onCheckedChange(checked)}
        />
      </div>
    )
    const rocker = screen.getByRole("switch", { name: "Mouse mode" })
    await rocker.click({ position: first })
    await expect.element(rocker).not.toBeChecked()
    expect(onCheckedChange).not.toHaveBeenCalled()

    await rocker.click({ position: second })
    await expect.element(rocker).toBeChecked()
    await rocker.click({ position: second })
    await expect.element(rocker).toBeChecked()

    await rocker.click({ position: first })
    await expect.element(rocker).not.toBeChecked()
    expect(onCheckedChange.mock.calls).toEqual([[true], [false]])
  }
)

test("Space and the label toggle it either way, Enter doesn't", async () => {
  const screen = await renderXiv(
    <label>
      Gamepad mode <Switch defaultChecked />
    </label>
  )
  const rocker = screen.getByRole("switch")
  await expect.element(rocker).toBeChecked()
  await userEvent.tab()
  await userEvent.keyboard(" ")
  await expect.element(rocker).not.toBeChecked()
  await userEvent.keyboard("{Enter}")
  await expect.element(rocker).not.toBeChecked()
  await userEvent.keyboard(" ")
  await expect.element(rocker).toBeChecked()

  const label = screen.getByText("Gamepad mode")
  await label.click({ position: { x: 5, y: 5 } })
  await expect.element(rocker).not.toBeChecked()
  await label.click({ position: { x: 5, y: 5 } })
  await expect.element(rocker).toBeChecked()
})

test("a controlled switch shows its prop, whatever is pressed", async () => {
  const onCheckedChange = vi.fn()
  const rocker = (checked: boolean) => (
    <Switch
      aria-label="Mouse mode"
      checked={checked}
      onCheckedChange={(next) => onCheckedChange(next)}
    />
  )
  const screen = await renderXiv(rocker(false))
  const element = screen.getByRole("switch")
  await element.click({ position: BOTTOM })
  await expect.element(element).not.toBeChecked()
  await screen.rerender(rocker(true))
  await expect.element(element).toBeChecked()
  await element.click({ position: TOP })
  await expect.element(element).toBeChecked()
  expect(onCheckedChange.mock.calls).toEqual([[true], [false]])
})

test("onCheckedChange can cancel the change", async () => {
  const screen = await renderXiv(
    <Switch
      aria-label="Mouse mode"
      onCheckedChange={(_, details) => details.cancel()}
    />
  )
  const rocker = screen.getByRole("switch")
  await rocker.click({ position: BOTTOM })
  await expect.element(rocker).toHaveFocus()
  await expect.element(rocker).not.toBeChecked()
})

test("a disabled switch takes neither presses nor focus, a read-only one only focus", async () => {
  const onCheckedChange = vi.fn()
  const screen = await renderXiv(
    <>
      <Switch aria-label="Locked" disabled onCheckedChange={onCheckedChange} />
      <Switch aria-label="Shown" readOnly onCheckedChange={onCheckedChange} />
    </>
  )
  const locked = screen.getByRole("switch", { name: "Locked" })
  const shown = screen.getByRole("switch", { name: "Shown" })
  await expect.element(locked).toBeDisabled()
  await locked.click({ position: BOTTOM, force: true })
  await shown.click({ position: BOTTOM })
  await expect.element(shown).toHaveFocus()
  await userEvent.keyboard(" ")
  await userEvent.tab({ shift: true })
  await expect.element(locked).not.toHaveFocus()
  await expect.element(locked).not.toBeChecked()
  await expect.element(shown).not.toBeChecked()
  expect(onCheckedChange).not.toHaveBeenCalled()
})

test("each icon sits on its own end and stays out of the name", async () => {
  const icon = (title: string) => (
    <svg data-testid={title}>
      <title>{title}</title>
    </svg>
  )
  const screen = await renderXiv(
    <Switch
      aria-label="Mouse mode"
      uncheckedIcon={icon("Gamepad")}
      checkedIcon={icon("Mouse")}
    />
  )
  const top = (id: string) =>
    screen.getByTestId(id).element().getBoundingClientRect().top
  expect(top("Gamepad")).toBeLessThan(top("Mouse"))
  await expect
    .element(screen.getByRole("switch"))
    .toHaveAccessibleName("Mouse mode")
  expect(screen.getByRole("img").query()).toBeNull()
})

test("it stands upright unless laid flat, in three sizes", async () => {
  const screen = await renderXiv(
    <>
      <Switch aria-label="Upright" />
      <Switch aria-label="Small" size="sm" />
      <Switch aria-label="Large" size="lg" />
      <Switch aria-label="Flat" orientation="horizontal" />
    </>
  )
  const size = (name: string) => {
    const { offsetWidth, offsetHeight } = screen
      .getByRole("switch", { name })
      .element() as HTMLElement
    return [offsetWidth, offsetHeight]
  }
  expect(size("Upright")).toEqual([36, 70])
  expect(size("Flat")).toEqual([70, 36])
  expect(size("Small")[1]).toBeLessThan(70)
  expect(size("Large")[1]).toBeGreaterThan(70)
})

test("className as a string or a function, ref and other props reach the switch", async () => {
  const ref = React.createRef<HTMLButtonElement>()
  const screen = await renderXiv(
    <>
      <Switch ref={ref} aria-label="A" className="mine" title="Tip" />
      <Switch
        aria-label="B"
        defaultChecked
        className={({ checked }) => (checked ? "is-on" : "is-off")}
      />
    </>
  )
  const rocker = screen.getByRole("switch", { name: "A" })
  await expect.element(rocker).toHaveClass("mine", "inline-grid")
  await expect.element(rocker).toHaveAttribute("title", "Tip")
  expect(ref.current).toBe(rocker.element())
  await expect
    .element(screen.getByRole("switch", { name: "B" }))
    .toHaveClass("is-on", "inline-grid")
})
