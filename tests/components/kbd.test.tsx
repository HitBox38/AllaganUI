import * as React from "react"
import { expect, test } from "vitest"

import { Kbd, KbdGroup } from "@/registry/allagan/ui/kbd"
import { renderXiv } from "@/tests/support/render"

test("a key and a group of keys are kbd elements in their order", async () => {
  const ref = React.createRef<HTMLElement>()
  const screen = await renderXiv(
    <p>
      Press{" "}
      <KbdGroup ref={ref} className="gap-4">
        <Kbd title="Shift key">Shift</Kbd>
        <Kbd>Tab</Kbd>
      </KbdGroup>
    </p>
  )
  const [shift, tab] = ["Shift", "Tab"].map((key) =>
    screen.getByText(key).element()
  )
  expect([ref.current, shift, tab].map((key) => key?.tagName)).toEqual([
    "KBD",
    "KBD",
    "KBD",
  ])
  expect(ref.current).toContainElement(shift as HTMLElement)
  expect(ref.current).toContainElement(tab as HTMLElement)
  expect(shift.getBoundingClientRect().right).toBeLessThan(
    tab.getBoundingClientRect().left
  )
  await expect.element(screen.getByTitle("Shift key")).toBeVisible()
  expect(getComputedStyle(ref.current!).columnGap).toBe("16px")
})

test("an unbound command still shows its empty key field", async () => {
  const ref = React.createRef<HTMLElement>()
  const screen = await renderXiv(
    <>
      <Kbd ref={ref} />
      <Kbd>2</Kbd>
    </>
  )
  await expect.element(ref.current).toBeVisible()
  expect(ref.current!.offsetHeight).toBe(
    screen.getByText("2").element().clientHeight
  )
})

test("a click on a key drawn in a button presses the button", async () => {
  const pressed: string[] = []
  const screen = await renderXiv(
    <button onClick={({ target }) => pressed.push((target as Element).tagName)}>
      Jump <Kbd>Spacebar</Kbd>
    </button>
  )
  await screen.getByText("Spacebar").click({ force: true })
  await expect.poll(() => pressed).toEqual(["BUTTON"])
})
