import * as React from "react"
import { expect, test } from "vitest"

import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/registry/allagan/ui/card"
import { renderXiv } from "@/tests/support/render"

test("the parts read in order, with the action at the end of the title's row", async () => {
  const screen = await renderXiv(
    <Card role="group" aria-label="Thunder" style={{ width: 300 }}>
      <CardHeader>
        <CardTitle>Thunder</CardTitle>
        <CardDescription>Lv. 6</CardDescription>
        <CardAction>300 MP</CardAction>
      </CardHeader>
      <CardContent>Deals lightning damage.</CardContent>
      <CardFooter>Black Mage</CardFooter>
    </Card>
  )
  const card = screen.getByRole("group", { name: "Thunder" })
  expect(card.element().textContent).toBe(
    "ThunderLv. 6300 MPDeals lightning damage.Black Mage"
  )
  const box = (text: string) =>
    screen.getByText(text, { exact: true }).element().getBoundingClientRect()
  expect(box("300 MP").top).toBe(box("Thunder").top)
  expect(box("300 MP").left).toBeGreaterThanOrEqual(box("Thunder").right)
})

test("a locked card says so, in your words or not at all", async () => {
  const card = (props: React.ComponentProps<typeof Card>) => (
    <Card role="group" {...props}>
      Fire
    </Card>
  )
  const screen = await renderXiv(card({}))
  const reads = () => screen.getByRole("group").element().textContent
  expect(reads()).toBe("Fire")
  await screen.rerender(card({ locked: true }))
  expect(reads()).toBe("FireLocked")
  await screen.rerender(card({ locked: true, lockedLabel: "Not learned" }))
  expect(reads()).toBe("FireNot learned")
  await screen.rerender(card({ locked: true, lockedLabel: "" }))
  expect(reads()).toBe("Fire")
  await screen.rerender(card({ lockedLabel: "Not learned" }))
  expect(reads()).toBe("Fire")
})

test("locking dims the icon, or puts a padlock by the title when there is no icon", async () => {
  const card = (locked: boolean, icon: boolean) => (
    <Card locked={locked}>
      {icon && <span>Icon</span>}
      <CardHeader>
        <CardTitle>Fire</CardTitle>
      </CardHeader>
    </Card>
  )
  const screen = await renderXiv(card(false, true))
  const padlock = screen.getByText("Fire").element().querySelector("svg")!
  const icon = screen.getByText("Icon")
  await expect.element(icon).toHaveStyle({ filter: "none" })
  await expect.element(padlock).not.toBeVisible()

  await screen.rerender(card(true, true))
  await expect.element(icon).not.toHaveStyle({ filter: "none" })
  await expect.element(padlock).not.toBeVisible()

  await screen.rerender(card(true, false))
  await expect.element(padlock).toBeVisible()
  await screen.rerender(card(false, false))
  await expect.element(padlock).not.toBeVisible()
})

test("className, ref and other props reach the card", async () => {
  const ref = React.createRef<HTMLDivElement>()
  const screen = await renderXiv(
    <Card ref={ref} className="gap-10" title="Tip">
      Fire
    </Card>
  )
  const card = screen.getByTitle("Tip")
  await expect.element(card).toHaveStyle({ rowGap: "40px" })
  expect(ref.current).toBe(card.element())
})
