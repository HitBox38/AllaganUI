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

test("the parts stand in order, with the action at the end of the title's row", async () => {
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
  const box = (text: string) =>
    card.getByText(text, { exact: true }).element().getBoundingClientRect()
  const tops = [
    "Thunder",
    "Lv. 6",
    "Deals lightning damage.",
    "Black Mage",
  ].map((text) => box(text).top)
  expect(tops).toEqual([...new Set(tops)].sort((a, b) => a - b))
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
  const group = screen.getByRole("group")
  await expect.element(group).toHaveTextContent("Fire")
  await screen.rerender(card({ locked: true }))
  await expect.element(group).toMatchTextContent(/^Fire ?Locked$/)
  await screen.rerender(card({ locked: true, lockedLabel: "Not learned" }))
  await expect.element(group).toMatchTextContent(/^Fire ?Not learned$/)
  await screen.rerender(card({ locked: true, lockedLabel: "" }))
  await expect.element(group).toHaveTextContent("Fire")
  await screen.rerender(card({ lockedLabel: "Not learned" }))
  await expect.element(group).toHaveTextContent("Fire")
})

test("a small card is tighter than the default one", async () => {
  const screen = await renderXiv(
    <>
      <Card>Bare</Card>
      <Card size="default">Named</Card>
      <Card size="sm">Small</Card>
    </>
  )
  const height = (text: string) =>
    screen.getByText(text).element().getBoundingClientRect().height
  expect(height("Bare")).toBe(height("Named"))
  expect(height("Small")).toBeLessThan(height("Bare"))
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
  const padlock = screen.container.querySelector("svg")!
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
