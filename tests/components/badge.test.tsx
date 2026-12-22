import * as React from "react"
import { expect, test, vi } from "vitest"
import { userEvent } from "vitest/browser"

import { Badge } from "@/registry/allagan/ui/badge"
import { renderXiv } from "@/tests/support/render"

test("it is plain text in the line it stands in", async () => {
  const screen = await renderXiv(
    <p>
      <Badge>LT</Badge> 5:51 p.m.
    </p>
  )
  await expect
    .element(screen.getByRole("paragraph"))
    .toHaveTextContent("LT 5:51 p.m.")
  expect(screen.getByText("LT", { exact: true }).element().tagName).toBe("SPAN")
})

test("only the tag variant is written in brackets", async () => {
  const screen = await renderXiv(
    <>
      <Badge variant="tag">Loot</Badge>
      <Badge variant="outline">12</Badge>
    </>
  )
  const around = (text: string) =>
    ["::before", "::after"].map(
      (side) => getComputedStyle(screen.getByText(text).element(), side).content
    )
  expect(around("Loot")).toEqual(['"["', '"]"'])
  expect(around("12")).toEqual(["none", "none"])
})

test("a badge is the white plaque unless another variant is asked for", async () => {
  const screen = await renderXiv(
    <>
      <Badge>LT</Badge>
      <Badge variant="default">ST</Badge>
      <Badge variant="destructive">Expired</Badge>
    </>
  )
  const plate = (text: string) =>
    getComputedStyle(screen.getByText(text).element()).backgroundImage
  expect(plate("LT")).toBe(plate("ST"))
  expect(plate("LT")).toContain("rgb(255, 255, 255)")
  expect(plate("Expired")).not.toBe(plate("LT"))
})

test("a badge can be a link", async () => {
  const screen = await renderXiv(
    <Badge variant="link" render={<a href="#cactuar" />}>
      Cactuar
    </Badge>
  )
  const link = screen.getByRole("link", { name: "Cactuar" })
  await expect.element(link).toHaveAttribute("href", "#cactuar")
})

test("a badge that is a button works without sending its form, unless it is a submit button", async () => {
  const onClick = vi.fn()
  const onSubmit = vi.fn()
  const screen = await renderXiv(
    <form
      onSubmit={(event) => {
        event.preventDefault()
        onSubmit()
      }}
    >
      <Badge render={<button />} onClick={() => onClick()}>
        Clear
      </Badge>
      <Badge render={<button type="submit" />}>Search</Badge>
    </form>
  )
  await screen.getByRole("button", { name: "Clear" }).click()
  await userEvent.keyboard("{Enter}")
  await expect.poll(() => onClick.mock.calls.length).toBe(2)
  expect(onSubmit).not.toHaveBeenCalled()
  await screen.getByRole("button", { name: "Search" }).click()
  await expect.poll(() => onSubmit.mock.calls.length).toBe(1)
})

test("className, ref and a style of your own are added to the badge's", async () => {
  const ref = React.createRef<HTMLSpanElement>()
  const screen = await renderXiv(
    <Badge ref={ref} variant="tag" className="h-10" style={{ order: 2 }}>
      Duty Complete
    </Badge>
  )
  const badge = screen.getByText("Duty Complete")
  await expect.element(badge).toHaveStyle({ order: "2", height: "40px" })
  /* The variant's gold is a variable in its style, which yours must not replace. */
  const { style } = badge.element() as HTMLElement
  expect(style.getPropertyValue("--tag-gold")).not.toBe("")
  expect(ref.current).toBe(badge.element())
})
