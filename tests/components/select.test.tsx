import * as React from "react"
import { expect, test, vi } from "vitest"
import { page, userEvent } from "vitest/browser"

import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "@/registry/allagan/ui/select"
import { renderXiv } from "@/tests/support/render"

const POSITIONS = [
  { value: "bottom-left", label: "Type 1: Bottom Left" },
  { value: "centered", label: "Type 2: Centered" },
  { value: "hidden", label: "Hide" },
]

/* The props of a select that takes one value. */
type Single = Extract<
  React.ComponentProps<typeof Select<string>>,
  { multiple?: false }
>

type Props = Single & {
  trigger?: Partial<React.ComponentProps<typeof SelectTrigger>>
  locked?: string
}

function Position({ trigger, locked, ...props }: Props) {
  return (
    <Select items={POSITIONS} placeholder="Not set" {...props}>
      <SelectTrigger aria-label="Recast Timer Position" {...trigger}>
        {trigger?.children ?? <SelectValue />}
      </SelectTrigger>
      <SelectContent>
        {POSITIONS.map(({ value, label }) => (
          <SelectItem key={value} value={value} disabled={value === locked}>
            {label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

const trigger = page.getByRole("combobox", { name: "Recast Timer Position" })
const list = page.getByRole("listbox")
const option = (name: string) => page.getByRole("option", { name })

test("choosing an option shows it in the pill, closes the list and gives focus back", async () => {
  const onValueChange = vi.fn()
  await renderXiv(<Position onValueChange={(value) => onValueChange(value)} />)
  await expect.element(trigger).toHaveTextContent("Not set")
  await expect.element(list).not.toBeInTheDocument()

  await trigger.click()
  await option("Type 2: Centered").click()
  await expect.element(list).not.toBeInTheDocument()
  await expect.element(trigger).toHaveTextContent("Type 2: Centered")
  await expect.element(trigger).toHaveFocus()
  expect(onValueChange.mock.calls).toEqual([["centered"]])

  await trigger.click()
  await expect
    .element(page.getByRole("option", { selected: true }))
    .toHaveTextContent("Type 2: Centered")
})

test("the arrows, Home, End and Enter choose; Escape closes without choosing", async () => {
  const onValueChange = vi.fn()
  await renderXiv(
    <Position
      defaultValue="bottom-left"
      onValueChange={(value) => onValueChange(value)}
    />
  )
  await userEvent.tab()
  await expect.element(trigger).toHaveFocus()

  await userEvent.keyboard("{ArrowDown}")
  await expect
    .element(option("Type 1: Bottom Left"))
    .toHaveAttribute("data-highlighted")
  await userEvent.keyboard("{End}")
  await expect.element(option("Hide")).toHaveAttribute("data-highlighted")
  await userEvent.keyboard("{Escape}")
  await expect.element(list).not.toBeInTheDocument()
  await expect.element(trigger).toHaveFocus()
  await expect.element(trigger).toHaveTextContent("Type 1: Bottom Left")

  await userEvent.keyboard("{Enter}")
  await expect.element(list).toBeVisible()
  await userEvent.keyboard("{End}{Home}{ArrowDown}{Enter}")
  await expect.element(list).not.toBeInTheDocument()
  await expect.element(trigger).toHaveTextContent("Type 2: Centered")
  expect(onValueChange.mock.calls).toEqual([["centered"]])
})

test("the list opens just under the pill, a little in from its left edge", async () => {
  await renderXiv(
    <div style={{ padding: 200 }}>
      <Position defaultValue="centered" />
    </div>
  )
  await trigger.click()
  await expect.element(list).toBeVisible()
  const pill = trigger.element().getBoundingClientRect()
  const popup = list.element().getBoundingClientRect()
  expect(popup.top - pill.bottom).toBeCloseTo(1, 0)
  expect(popup.left - pill.left).toBeCloseTo(6, 0)
})

test("a locked option is shown but can't be chosen", async () => {
  const onValueChange = vi.fn()
  await renderXiv(<Position locked="centered" onValueChange={onValueChange} />)
  await trigger.click()
  const locked = option("Type 2: Centered")
  await expect.element(locked).toHaveAttribute("aria-disabled", "true")
  await locked.click({ force: true })
  await expect.element(list).toBeVisible()
  expect(onValueChange).not.toHaveBeenCalled()
})

test("a disabled select can't be focused or opened", async () => {
  await renderXiv(
    <>
      <Position disabled defaultValue="hidden" />
      <button>Close</button>
    </>
  )
  await expect.element(trigger).toBeDisabled()
  await trigger.click({ force: true })
  await userEvent.tab()
  await expect
    .element(page.getByRole("button", { name: "Close" }))
    .toHaveFocus()
  await expect.element(list).not.toBeInTheDocument()
  await expect.element(trigger).toHaveTextContent("Hide")
})

test("a read-only select can be focused, but its value stays", async () => {
  await renderXiv(<Position readOnly defaultValue="hidden" />)
  await userEvent.tab()
  await expect.element(trigger).toHaveFocus()
  await expect.element(trigger).toHaveAttribute("aria-readonly", "true")
  await userEvent.keyboard("{Enter}")
  await option("Type 2: Centered").click()
  await expect.element(trigger).toHaveTextContent("Hide")
  await expect
    .element(page.getByRole("option", { selected: true, includeHidden: true }))
    .toHaveTextContent("Hide")
})

test("a controlled select shows its prop, whatever is chosen", async () => {
  const screen = await renderXiv(<Position value="bottom-left" />)
  await trigger.click()
  await option("Hide").click()
  await expect.element(list).not.toBeInTheDocument()
  await expect.element(trigger).toHaveTextContent("Type 1: Bottom Left")
  await screen.rerender(<Position value="hidden" />)
  await expect.element(trigger).toHaveTextContent("Hide")
  await screen.rerender(<Position value={null} />)
  await expect.element(trigger).toHaveTextContent("Not set")
})

test("a group is named by its label, and an option keeps the content you give it", async () => {
  await renderXiv(
    <Select>
      <SelectTrigger aria-label="Class">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          <SelectLabel>Tank</SelectLabel>
          <SelectItem value="gla">
            <b>Gladiator</b> <i>Lv. 15</i>
          </SelectItem>
        </SelectGroup>
        <SelectSeparator />
        <SelectItem value="none">None</SelectItem>
      </SelectContent>
    </Select>
  )
  const pill = page.getByRole("combobox", { name: "Class" })
  await pill.click()
  await expect
    .element(page.getByRole("group", { name: "Tank" }).getByRole("option"))
    .toHaveTextContent("Gladiator Lv. 15")
  await option("Gladiator Lv. 15").click()
  await expect.element(pill).toHaveTextContent("Gladiator Lv. 15")
})

test("the pill keeps its arrow beside content of your own, plain or from the state", async () => {
  await renderXiv(
    <Position
      defaultValue="hidden"
      trigger={{ children: (state) => (state.open ? "Opened" : "Shut") }}
    />
  )
  const arrow = () => trigger.element().querySelector("svg[aria-hidden=true]")
  await expect.element(trigger).toHaveTextContent("Shut")
  expect(arrow()).toBeVisible()
  await trigger.click()
  await expect.element(trigger).toHaveTextContent("Opened")
  expect(arrow()).toBeVisible()
})

test("a form gets the value, and a required one isn't sent without it", async () => {
  const onSubmit = vi.fn()
  await renderXiv(
    <form
      onSubmit={(event) => {
        event.preventDefault()
        onSubmit(new FormData(event.currentTarget).get("position"))
      }}
    >
      <Position name="position" required />
      <button>Apply</button>
    </form>
  )
  const apply = page.getByRole("button", { name: "Apply" })
  await apply.click()
  await expect.element(trigger).toHaveFocus()
  expect(onSubmit).not.toHaveBeenCalled()

  await trigger.click()
  await option("Hide").click()
  await expect.element(list).not.toBeInTheDocument()
  await apply.click()
  expect(onSubmit.mock.calls).toEqual([["hidden"]])
})

test("a small pill is lower than the default one", async () => {
  const height = () => trigger.element().getBoundingClientRect().height
  const screen = await renderXiv(<Position />)
  const usual = height()
  await screen.rerender(<Position trigger={{ size: "sm" }} />)
  await expect.poll(height).toBeLessThan(usual)
  await screen.rerender(<Position trigger={{ size: "default" }} />)
  await expect.poll(height).toBe(usual)
})

test("className and other props reach every part of the list", async () => {
  const part = (name: string) => ({ className: name, "data-testid": name })
  await renderXiv(
    <Select defaultOpen defaultValue="gla">
      <SelectTrigger aria-label="Class">
        <SelectValue {...part("value")} />
      </SelectTrigger>
      <SelectContent {...part("list")}>
        <SelectGroup {...part("group")}>
          <SelectLabel {...part("label")}>Tank</SelectLabel>
          <SelectItem value="gla" {...part("item")}>
            Gladiator
          </SelectItem>
        </SelectGroup>
        <SelectSeparator {...part("line")} />
      </SelectContent>
    </Select>
  )
  for (const name of ["value", "list", "group", "label", "item", "line"])
    await expect.element(page.getByTestId(name)).toHaveClass(name)
})

test("className as a string or a function, ref and other props reach the pill", async () => {
  const ref = React.createRef<HTMLButtonElement>()
  const screen = await renderXiv(
    <Position trigger={{ ref, className: "mine", title: "Tip" }} />
  )
  await expect.element(trigger).toHaveClass("mine")
  await expect.element(trigger).toHaveAttribute("title", "Tip")
  expect(ref.current).toBe(trigger.element())
  await screen.rerender(
    <Position
      trigger={{ className: ({ open }) => (open ? "is-open" : "is-shut") }}
    />
  )
  await expect.element(trigger).toHaveClass("is-shut")
  await trigger.click()
  await expect.element(trigger).toHaveClass("is-open")
})
