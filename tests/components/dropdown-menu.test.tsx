import * as React from "react"
import { expect, test, vi } from "vitest"
import { page, userEvent, type Locator } from "vitest/browser"

import { Button } from "@/registry/allagan/ui/button"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/registry/allagan/ui/dropdown-menu"
import { renderXiv } from "@/tests/support/render"

type Props = {
  children: React.ReactNode
  root?: Partial<React.ComponentProps<typeof DropdownMenu>>
  content?: Partial<React.ComponentProps<typeof DropdownMenuContent>>
  disabled?: boolean
}

function Character({ children, root, content, disabled }: Props) {
  return (
    <DropdownMenu {...root}>
      <DropdownMenuTrigger disabled={disabled} render={<Button />}>
        Character
      </DropdownMenuTrigger>
      <DropdownMenuContent {...content}>{children}</DropdownMenuContent>
    </DropdownMenu>
  )
}

const trigger = page.getByRole("button", { name: "Character" })
const menu = page.getByRole("menu", { name: "Character" })
const item = (name: string) => page.getByRole("menuitem", { name })
const mark = (row: Locator) =>
  row.element().querySelector("[data-slot=menu-item-indicator]")

test("the button opens a menu named after it, and a command runs once and closes it", async () => {
  const onOpenChange = vi.fn()
  const onClick = vi.fn()
  await renderXiv(
    <Character root={{ onOpenChange: (open) => onOpenChange(open) }}>
      <DropdownMenuItem onClick={() => onClick("inventory")}>
        Inventory
      </DropdownMenuItem>
    </Character>
  )
  await expect.element(menu).not.toBeInTheDocument()
  await trigger.click()
  await expect.element(menu).toBeVisible()
  await expect.element(trigger).toHaveAttribute("aria-expanded", "true")
  await item("Inventory").click()
  await expect.element(menu).not.toBeInTheDocument()
  await expect.element(trigger).toHaveFocus()
  expect(onClick.mock.calls).toEqual([["inventory"]])
  expect(onOpenChange.mock.calls).toEqual([[true], [false]])
})

test("the keyboard opens it, moves round the commands, finds one by letter and chooses", async () => {
  const onClick = vi.fn()
  await renderXiv(
    <Character>
      <DropdownMenuItem onClick={() => onClick("stance")}>
        Stance
      </DropdownMenuItem>
      <DropdownMenuItem onClick={() => onClick("portraits")}>
        Portraits
      </DropdownMenuItem>
      <DropdownMenuItem onClick={() => onClick("currency")}>
        Currency
      </DropdownMenuItem>
    </Character>
  )
  await userEvent.tab()
  await expect.element(trigger).toHaveFocus()
  await userEvent.keyboard("{ArrowDown}")
  await expect.element(item("Stance")).toHaveFocus()
  await userEvent.keyboard("{ArrowUp}")
  await expect.element(item("Currency")).toHaveFocus()
  await userEvent.keyboard("{Home}")
  await expect.element(item("Stance")).toHaveFocus()
  await userEvent.keyboard("p")
  await expect.element(item("Portraits")).toHaveFocus()
  await userEvent.keyboard("{Escape}")
  await expect.element(menu).not.toBeInTheDocument()
  await expect.element(trigger).toHaveFocus()
  expect(onClick).not.toHaveBeenCalled()

  await userEvent.keyboard("{Enter}")
  await expect.element(item("Stance")).toHaveFocus()
  await userEvent.keyboard("{End}{Enter}")
  await expect.element(menu).not.toBeInTheDocument()
  expect(onClick.mock.calls).toEqual([["currency"]])
})

test("the list hangs from the button's left edge, or opens where you put it", async () => {
  const ui = (content?: Props["content"]) => (
    <div style={{ padding: 200 }}>
      <Character root={{ defaultOpen: true }} content={content}>
        <DropdownMenuItem>Inventory</DropdownMenuItem>
      </Character>
    </div>
  )
  const box = (part: Locator) => part.element().getBoundingClientRect()
  const screen = await renderXiv(ui())
  await expect.element(menu).toBeVisible()
  expect(box(menu).top - box(trigger).bottom).toBeCloseTo(4, 0)
  expect(box(menu).left).toBeCloseTo(box(trigger).left, 0)

  await screen.rerender(ui({ side: "top", align: "end", sideOffset: 19 }))
  await expect
    .poll(() => Math.round(box(trigger).top - box(menu).bottom))
    .toBe(19)
  expect(box(menu).right).toBeCloseTo(box(trigger).right, 0)
})

test("a disabled button doesn't open the menu", async () => {
  await renderXiv(
    <Character disabled>
      <DropdownMenuItem>Inventory</DropdownMenuItem>
    </Character>
  )
  await expect.element(trigger).toBeDisabled()
  await trigger.click({ force: true })
  await expect.element(menu).not.toBeInTheDocument()
})

test("the keyboard reaches a disabled command or submenu, but neither does anything", async () => {
  const onClick = vi.fn()
  await renderXiv(
    <Character>
      <DropdownMenuItem disabled onClick={onClick}>
        Mount Guide
      </DropdownMenuItem>
      <DropdownMenuSub>
        <DropdownMenuSubTrigger disabled>Gold Saucer</DropdownMenuSubTrigger>
        <DropdownMenuSubContent>
          <DropdownMenuItem>Decks</DropdownMenuItem>
        </DropdownMenuSubContent>
      </DropdownMenuSub>
    </Character>
  )
  await trigger.click()
  await userEvent.keyboard("{Home}")
  await expect.element(item("Mount Guide")).toHaveFocus()
  await userEvent.keyboard("{Enter}")
  await userEvent.keyboard("{ArrowDown}")
  await expect.element(item("Gold Saucer")).toHaveFocus()
  await userEvent.keyboard("{ArrowRight}")
  await expect.element(item("Decks")).not.toBeInTheDocument()
  await expect.element(menu).toBeVisible()
  expect(onClick).not.toHaveBeenCalled()
})

test("a mouse click on a disabled row of any kind runs nothing", async () => {
  const onClick = vi.fn()
  const row = { disabled: true, onClick: () => onClick() }
  await renderXiv(
    <Character>
      <DropdownMenuItem {...row}>Trade</DropdownMenuItem>
      <DropdownMenuItem {...row} render={<a href="#moved" />}>
        Lodestone
      </DropdownMenuItem>
      <DropdownMenuCheckboxItem {...row}>Title</DropdownMenuCheckboxItem>
      <DropdownMenuRadioGroup>
        <DropdownMenuRadioItem {...row} value="near">
          Near
        </DropdownMenuRadioItem>
      </DropdownMenuRadioGroup>
      <DropdownMenuSub>
        <DropdownMenuSubTrigger {...row}>Invite</DropdownMenuSubTrigger>
        <DropdownMenuSubContent>
          <DropdownMenuItem>Party</DropdownMenuItem>
        </DropdownMenuSubContent>
      </DropdownMenuSub>
    </Character>
  )
  await trigger.click()
  /* force: the browser clicks, though Vitest sees the row is disabled. */
  for (const name of ["Trade", "Lodestone", "Title", "Near", "Invite"])
    await menu.getByText(name).click({ force: true })
  await expect.element(menu).toBeVisible()
  await expect.element(item("Party")).not.toBeInTheDocument()
  expect(onClick).not.toHaveBeenCalled()
  expect(location.hash).toBe("")
})

test("checkbox rows toggle on their own, keep the menu open and draw their mark", async () => {
  const onCheckedChange = vi.fn()
  await renderXiv(
    <Character>
      <DropdownMenuCheckboxItem
        onCheckedChange={(checked) => onCheckedChange(checked)}
      >
        Display Shortcuts
      </DropdownMenuCheckboxItem>
      <DropdownMenuCheckboxItem defaultChecked>
        Compact
      </DropdownMenuCheckboxItem>
      <DropdownMenuCheckboxItem checked>Pinned</DropdownMenuCheckboxItem>
      <DropdownMenuCheckboxItem disabled>Locked</DropdownMenuCheckboxItem>
    </Character>
  )
  await trigger.click()
  const row = (name: string) => page.getByRole("menuitemcheckbox", { name })
  const shortcuts = row("Display Shortcuts")
  await expect.element(shortcuts).not.toBeChecked()
  expect(mark(shortcuts)).toBeNull()
  await shortcuts.click()
  await expect.element(shortcuts).toBeChecked()
  expect(mark(shortcuts)).toBeVisible()
  await expect.element(row("Compact")).toBeChecked()
  expect(onCheckedChange.mock.calls).toEqual([[true]])

  await row("Pinned").click()
  await expect.element(row("Pinned")).toBeChecked()
  await row("Locked").click({ force: true })
  await expect.element(row("Locked")).not.toBeChecked()
  await expect.element(menu).toBeVisible()
})

test("a radio group keeps one row marked and can be controlled", async () => {
  const onValueChange = vi.fn()
  const ui = (value: string) => (
    <Character root={{ defaultOpen: true }}>
      <DropdownMenuRadioGroup
        aria-label="Sort"
        value={value}
        onValueChange={(next) => onValueChange(next)}
      >
        <DropdownMenuRadioItem value="name">Name</DropdownMenuRadioItem>
        <DropdownMenuRadioItem value="level">Level</DropdownMenuRadioItem>
      </DropdownMenuRadioGroup>
    </Character>
  )
  const screen = await renderXiv(ui("name"))
  const row = (name: string) =>
    page
      .getByRole("group", { name: "Sort" })
      .getByRole("menuitemradio", { name })
  await expect.element(row("Name")).toBeChecked()
  await row("Level").click()
  await expect.element(row("Level")).not.toBeChecked()
  expect(onValueChange.mock.calls).toEqual([["level"]])
  await screen.rerender(ui("level"))
  await expect.element(row("Level")).toBeChecked()
  await expect.element(row("Name")).not.toBeChecked()
  expect(mark(row("Level"))).toBeVisible()
  expect(mark(row("Name"))).toBeNull()
})

test("a submenu opens beside its row, and Left goes back to it", async () => {
  const onClick = vi.fn()
  await renderXiv(
    <Character>
      <DropdownMenuSub>
        <DropdownMenuSubTrigger>Gear Sets</DropdownMenuSubTrigger>
        <DropdownMenuSubContent>
          <DropdownMenuItem onClick={() => onClick("gladiator")}>
            Gladiator
          </DropdownMenuItem>
        </DropdownMenuSubContent>
      </DropdownMenuSub>
    </Character>
  )
  await trigger.click()
  const row = item("Gear Sets")
  expect(
    row.element().querySelector("[data-slot=dropdown-menu-arrow]")
  ).toBeVisible()
  await userEvent.keyboard("{Home}")
  await expect.element(row).toHaveFocus()
  await userEvent.keyboard("{ArrowRight}")
  await expect.element(item("Gladiator")).toHaveFocus()
  const submenu = page.getByRole("menu", { name: "Gear Sets" })
  /* Its first row stands level with the row that opened it. */
  const [parent, list] = [row, submenu].map((part) =>
    part.element().getBoundingClientRect()
  )
  expect(list.left - parent.right).toBeCloseTo(2, 0)
  expect(list.top - parent.top).toBeCloseTo(-6, 0)
  await userEvent.keyboard("{ArrowLeft}")
  await expect.element(submenu).not.toBeInTheDocument()
  await expect.element(row).toHaveFocus()

  await row.click()
  await item("Gladiator").click()
  await expect.element(menu).not.toBeInTheDocument()
  await expect.element(trigger).toHaveFocus()
  expect(onClick.mock.calls).toEqual([["gladiator"]])
})

test("a group is named by its label, and a shortcut is part of its row", async () => {
  await renderXiv(
    <Character root={{ defaultOpen: true }}>
      <DropdownMenuGroup>
        <DropdownMenuLabel>Gear</DropdownMenuLabel>
        <DropdownMenuItem>
          Inventory <DropdownMenuShortcut>[B]</DropdownMenuShortcut>
        </DropdownMenuItem>
      </DropdownMenuGroup>
      <DropdownMenuSeparator />
      <DropdownMenuItem>Achievements</DropdownMenuItem>
    </Character>
  )
  await expect
    .element(page.getByRole("group", { name: "Gear" }).getByRole("menuitem"))
    .toHaveTextContent("Inventory [B]")
  await expect.element(page.getByRole("separator")).toBeInTheDocument()
})

test("rows take content from their state and keep their own mark", async () => {
  await renderXiv(
    <Character root={{ defaultOpen: true }}>
      <DropdownMenuCheckboxItem defaultChecked>
        {({ checked }) => (checked ? "Shown" : "Not shown")}
      </DropdownMenuCheckboxItem>
      <DropdownMenuRadioGroup defaultValue="name">
        <DropdownMenuRadioItem value="name">
          {({ checked }) => (checked ? "Sorted" : "Not sorted")}
        </DropdownMenuRadioItem>
      </DropdownMenuRadioGroup>
      <DropdownMenuSub>
        <DropdownMenuSubTrigger>
          {({ open }) => (open ? "Less" : "More")}
        </DropdownMenuSubTrigger>
        <DropdownMenuSubContent>
          <DropdownMenuItem>Emotes</DropdownMenuItem>
        </DropdownMenuSubContent>
      </DropdownMenuSub>
    </Character>
  )
  const checkbox = page.getByRole("menuitemcheckbox")
  const radio = page.getByRole("menuitemradio")
  await expect.element(radio).toHaveTextContent("Sorted")
  expect(mark(radio)).toBeVisible()
  await expect.element(checkbox).toHaveTextContent("Shown")
  expect(mark(checkbox)).toBeVisible()
  await checkbox.click()
  await expect.element(checkbox).toHaveTextContent("Not shown")
  await item("More").click()
  await expect.element(item("Less")).toBeVisible()
  expect(
    item("Less").element().querySelector("[data-slot=dropdown-menu-arrow]")
  ).toBeVisible()
})

test("a destructive command stands out in red", async () => {
  await renderXiv(
    <Character root={{ defaultOpen: true }}>
      <DropdownMenuItem>Currency</DropdownMenuItem>
      <DropdownMenuItem variant="default">Inventory</DropdownMenuItem>
      <DropdownMenuItem variant="destructive">Discard</DropdownMenuItem>
    </Character>
  )
  const color = (name: string) => getComputedStyle(item(name).element()).color
  expect(color("Inventory")).toBe(color("Currency"))
  expect(color("Discard")).not.toBe(color("Currency"))
})

test("className, plain or from the state, and other props reach every part", async () => {
  const part = (name: string) => ({
    "data-testid": name,
    className: () => name,
  })
  await renderXiv(
    <Character root={{ defaultOpen: true }} content={part("list")}>
      <DropdownMenuGroup {...part("group")}>
        <DropdownMenuLabel {...part("label")}>Gear</DropdownMenuLabel>
        <DropdownMenuItem {...part("item")}>
          <DropdownMenuShortcut data-testid="shortcut" className="shortcut">
            [B]
          </DropdownMenuShortcut>
        </DropdownMenuItem>
      </DropdownMenuGroup>
      <DropdownMenuSeparator {...part("line")} />
      <DropdownMenuCheckboxItem {...part("checkbox")} />
      <DropdownMenuRadioGroup {...part("radios")}>
        <DropdownMenuRadioItem value="name" {...part("radio")} />
      </DropdownMenuRadioGroup>
      <DropdownMenuSub defaultOpen>
        <DropdownMenuSubTrigger {...part("row")}>Sets</DropdownMenuSubTrigger>
        <DropdownMenuSubContent {...part("submenu")} />
      </DropdownMenuSub>
    </Character>
  )
  for (const name of [
    "list",
    "group",
    "label",
    "item",
    "shortcut",
    "line",
    "checkbox",
    "radios",
    "radio",
    "row",
    "submenu",
  ])
    await expect.element(page.getByTestId(name)).toHaveClass(name)
})

const indent = (row: Locator) => getComputedStyle(row.element()).paddingLeft

test("inset lines a row and a label up with the checkbox rows", async () => {
  await renderXiv(
    <Character root={{ defaultOpen: true }}>
      <DropdownMenuGroup>
        <DropdownMenuLabel inset>Gear</DropdownMenuLabel>
        <DropdownMenuCheckboxItem>Compact</DropdownMenuCheckboxItem>
        <DropdownMenuItem inset>Inventory</DropdownMenuItem>
        <DropdownMenuItem>Currency</DropdownMenuItem>
      </DropdownMenuGroup>
      <DropdownMenuSub>
        <DropdownMenuSubTrigger inset>Gear Sets</DropdownMenuSubTrigger>
      </DropdownMenuSub>
    </Character>
  )
  const compact = indent(page.getByRole("menuitemcheckbox"))
  expect(indent(page.getByText("Gear"))).toBe(compact)
  expect(indent(item("Inventory"))).toBe(compact)
  expect(indent(item("Gear Sets"))).toBe(compact)
  expect(indent(item("Currency"))).not.toBe(compact)
})

/* data-inset="false" still matches the data-inset: classes, so a row given a condition is always indented. */
test("known bug: inset={false} indents a row", async () => {
  await renderXiv(
    <Character root={{ defaultOpen: true }}>
      <DropdownMenuItem inset>Inventory</DropdownMenuItem>
      <DropdownMenuItem inset={false}>Currency</DropdownMenuItem>
    </Character>
  )
  expect(indent(item("Currency"))).toBe(indent(item("Inventory")))
})
