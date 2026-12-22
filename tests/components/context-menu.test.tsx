import * as React from "react"
import { expect, test, vi } from "vitest"
import { page, userEvent, type Locator } from "vitest/browser"

import {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuGroup,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
} from "@/registry/allagan/ui/context-menu"
import { renderXiv } from "@/tests/support/render"

type Props = Partial<React.ComponentProps<typeof ContextMenu>> & {
  trigger?: Partial<React.ComponentProps<typeof ContextMenuTrigger>>
  content?: Partial<React.ComponentProps<typeof ContextMenuContent>>
}

/* A character to right-click, with a menu of the given rows. */
function Player({ children, trigger, content, ...props }: Props) {
  return (
    <ContextMenu {...props}>
      <ContextMenuTrigger
        tabIndex={0}
        role="group"
        aria-label="Square Enix"
        style={{ width: 300, height: 200 }}
        {...trigger}
      >
        Square Enix
      </ContextMenuTrigger>
      <ContextMenuContent aria-label="Commands" {...content}>
        {(children as React.ReactNode) ?? (
          <>
            <ContextMenuItem>Examine</ContextMenuItem>
            <ContextMenuItem>Trade</ContextMenuItem>
          </>
        )}
      </ContextMenuContent>
    </ContextMenu>
  )
}

const player = page.getByRole("group", { name: "Square Enix" })
const menu = page.getByRole("menu", { name: "Commands" })
const item = (name: string) => page.getByRole("menuitem", { name })

test("a right-click opens the menu beside the pointer", async () => {
  await renderXiv(<Player />)
  await expect.element(menu).not.toBeInTheDocument()
  await player.click({ button: "right", position: { x: 100, y: 50 } })
  await expect.element(menu).toBeVisible()
  const area = player.element().getBoundingClientRect()
  const box = menu.element().getBoundingClientRect()
  expect(box.left - area.left).toBeCloseTo(100, 0)
  expect(box.top - area.top).toBeCloseTo(54, 0)
})

test("a chosen command runs once, closes the menu and gives focus back", async () => {
  const onOpenChange = vi.fn()
  const onExamine = vi.fn()
  await renderXiv(
    <Player onOpenChange={(open) => onOpenChange(open)}>
      <ContextMenuItem onClick={() => onExamine()}>Examine</ContextMenuItem>
    </Player>
  )
  await player.click({ button: "right" })
  await item("Examine").click()
  await expect.element(menu).not.toBeInTheDocument()
  await expect.element(player).toHaveFocus()
  expect(onExamine).toHaveBeenCalledTimes(1)
  expect(onOpenChange.mock.calls).toEqual([[true], [false]])
})

test("Shift+F10 opens it, the arrows and Enter choose, Escape leaves it", async () => {
  const onTrade = vi.fn()
  await renderXiv(
    <Player>
      <ContextMenuItem>Examine</ContextMenuItem>
      <ContextMenuItem onClick={() => onTrade()}>Trade</ContextMenuItem>
      <ContextMenuItem>Follow</ContextMenuItem>
    </Player>
  )
  await userEvent.tab()
  await expect.element(player).toHaveFocus()
  await userEvent.keyboard("{Shift>}{F10}{/Shift}")
  await expect.element(item("Examine")).toHaveFocus()
  await userEvent.keyboard("{ArrowUp}")
  await expect.element(item("Follow")).toHaveFocus()
  await userEvent.keyboard("{Escape}")
  await expect.element(menu).not.toBeInTheDocument()
  await expect.element(player).toHaveFocus()

  await userEvent.keyboard("{Shift>}{F10}{/Shift}")
  await expect.element(item("Examine")).toHaveFocus()
  await userEvent.keyboard("{ArrowDown}{Enter}")
  await expect.element(menu).not.toBeInTheDocument()
  expect(onTrade).toHaveBeenCalledTimes(1)
})

test("a disabled area leaves the right-click to the browser", async () => {
  const native = vi.fn()
  await renderXiv(
    <div onContextMenu={(event) => native(event.defaultPrevented)}>
      <Player trigger={{ disabled: true }} />
    </div>
  )
  await player.click({ button: "right" })
  await expect.poll(() => native.mock.calls).toEqual([[false]])
  await expect.element(menu).not.toBeInTheDocument()
})

test("a disabled command can be reached with the keyboard but doesn't run", async () => {
  const onClick = vi.fn()
  await renderXiv(
    <Player>
      <ContextMenuItem disabled onClick={onClick}>
        Trade
      </ContextMenuItem>
    </Player>
  )
  await player.click({ button: "right" })
  await userEvent.keyboard("{ArrowDown}")
  await expect.element(item("Trade")).toHaveFocus()
  await expect.element(item("Trade")).toHaveAttribute("aria-disabled", "true")
  await userEvent.keyboard("{Enter}")
  await userEvent.keyboard(" ")
  await expect.element(menu).toBeVisible()
  expect(onClick).not.toHaveBeenCalled()
})

test("a mouse click on a disabled row of any kind runs nothing", async () => {
  const onClick = vi.fn()
  const row = { disabled: true, onClick: () => onClick() }
  await renderXiv(
    <Player>
      <ContextMenuItem {...row}>Trade</ContextMenuItem>
      <ContextMenuItem {...row} render={<a href="#moved" />}>
        Lodestone
      </ContextMenuItem>
      <ContextMenuCheckboxItem {...row}>Title</ContextMenuCheckboxItem>
      <ContextMenuRadioGroup>
        <ContextMenuRadioItem {...row} value="near">
          Near
        </ContextMenuRadioItem>
      </ContextMenuRadioGroup>
      <ContextMenuSub>
        <ContextMenuSubTrigger {...row}>Invite</ContextMenuSubTrigger>
        <ContextMenuSubContent>
          <ContextMenuItem>Party</ContextMenuItem>
        </ContextMenuSubContent>
      </ContextMenuSub>
    </Player>
  )
  await player.click({ button: "right" })
  /* force: the browser clicks, though Vitest sees the row is disabled. */
  for (const name of ["Trade", "Lodestone", "Title", "Near", "Invite"])
    await menu.getByText(name).click({ force: true })
  await expect.element(menu).toBeVisible()
  await expect.element(item("Party")).not.toBeInTheDocument()
  expect(onClick).not.toHaveBeenCalled()
  expect(location.hash).toBe("")
})

test("a checkbox row toggles without closing the menu, and draws its mark", async () => {
  const onCheckedChange = vi.fn()
  await renderXiv(
    <Player>
      <ContextMenuCheckboxItem
        defaultChecked
        onCheckedChange={(checked) => onCheckedChange(checked)}
      >
        Online Status Icon
      </ContextMenuCheckboxItem>
      <ContextMenuCheckboxItem>Title</ContextMenuCheckboxItem>
    </Player>
  )
  await player.click({ button: "right" })
  const row = page.getByRole("menuitemcheckbox", { name: "Online Status Icon" })
  const other = page.getByRole("menuitemcheckbox", { name: "Title" })
  const mark = () =>
    row.element().querySelector("[data-slot=menu-item-indicator]")
  await expect.element(row).toBeChecked()
  expect(mark()).toBeVisible()
  await row.click()
  await expect.element(row).not.toBeChecked()
  expect(mark()).toBeNull()
  await userEvent.keyboard(" ")
  await expect.element(row).toBeChecked()
  await expect.element(other).not.toBeChecked()
  expect(onCheckedChange.mock.calls).toEqual([[false], [true]])
})

test("a controlled checkbox row shows its prop", async () => {
  const ui = (checked: boolean) => (
    <Player defaultOpen>
      <ContextMenuCheckboxItem checked={checked}>Title</ContextMenuCheckboxItem>
    </Player>
  )
  const screen = await renderXiv(ui(false))
  const row = page.getByRole("menuitemcheckbox", { name: "Title" })
  await row.click()
  await expect.element(row).not.toBeChecked()
  await screen.rerender(ui(true))
  await expect.element(row).toBeChecked()
})

test("one radio row of a group is on at a time", async () => {
  const onValueChange = vi.fn()
  await renderXiv(
    <Player>
      <ContextMenuRadioGroup
        defaultValue="attack"
        onValueChange={(value) => onValueChange(value)}
      >
        <ContextMenuRadioItem value="attack">Attack</ContextMenuRadioItem>
        <ContextMenuRadioItem value="bind">Bind</ContextMenuRadioItem>
        <ContextMenuRadioItem value="stop" disabled>
          Stop
        </ContextMenuRadioItem>
      </ContextMenuRadioGroup>
    </Player>
  )
  await player.click({ button: "right" })
  const radio = (name: string) => page.getByRole("menuitemradio", { name })
  await expect.element(radio("Attack")).toBeChecked()
  await radio("Bind").click()
  await expect.element(radio("Bind")).toBeChecked()
  await expect.element(radio("Attack")).not.toBeChecked()
  await radio("Stop").click({ force: true })
  await expect.element(radio("Stop")).not.toBeChecked()
  expect(
    radio("Bind").element().querySelector("[data-slot=menu-item-indicator]")
  ).toBeVisible()
  expect(onValueChange.mock.calls).toEqual([["bind"]])
})

test("Right opens a submenu, Left and Escape go back, and a choice closes both", async () => {
  const onMark = vi.fn()
  await renderXiv(
    <Player>
      <ContextMenuSub>
        <ContextMenuSubTrigger>Mark</ContextMenuSubTrigger>
        <ContextMenuSubContent>
          <ContextMenuItem onClick={() => onMark("attack")}>
            Attack
          </ContextMenuItem>
        </ContextMenuSubContent>
      </ContextMenuSub>
    </Player>
  )
  await player.click({ button: "right" })
  const mark = item("Mark")
  await userEvent.keyboard("{ArrowDown}")
  await expect.element(mark).toHaveFocus()
  await expect.element(mark).toHaveAttribute("aria-expanded", "false")
  for (const back of ["{ArrowLeft}", "{Escape}"]) {
    await userEvent.keyboard("{ArrowRight}")
    await expect.element(item("Attack")).toHaveFocus()
    await expect.element(mark).toHaveAttribute("aria-expanded", "true")
    /* Its first row stands level with the row that opened it. */
    const [row, list] = [mark, page.getByRole("menu", { name: "Mark" })].map(
      (part) => part.element().getBoundingClientRect()
    )
    expect(list.left - row.right).toBeCloseTo(2, 0)
    expect(list.top - row.top).toBeCloseTo(-6, 0)
    await userEvent.keyboard(back)
    await expect.element(item("Attack")).not.toBeInTheDocument()
    await expect.element(mark).toHaveFocus()
  }
  await userEvent.keyboard("{ArrowRight}")
  await expect.element(item("Attack")).toHaveFocus()
  await userEvent.keyboard("{Enter}")
  await expect.element(menu).not.toBeInTheDocument()
  await expect.element(player).toHaveFocus()
  expect(onMark.mock.calls).toEqual([["attack"]])
})

test("a group is named by its label, and a shortcut is part of its row", async () => {
  await renderXiv(
    <Player defaultOpen>
      <ContextMenuGroup>
        <ContextMenuLabel>Social</ContextMenuLabel>
        <ContextMenuItem>
          Send Tell <ContextMenuShortcut>[T]</ContextMenuShortcut>
        </ContextMenuItem>
      </ContextMenuGroup>
      <ContextMenuSeparator />
      <ContextMenuItem>Follow</ContextMenuItem>
    </Player>
  )
  await expect
    .element(page.getByRole("group", { name: "Social" }).getByRole("menuitem"))
    .toHaveTextContent("Send Tell [T]")
  await expect.element(page.getByRole("separator")).toBeInTheDocument()
})

test("rows take content from their state and keep their own mark", async () => {
  await renderXiv(
    <Player defaultOpen>
      <ContextMenuCheckboxItem defaultChecked>
        {({ checked }) => (checked ? "Shown" : "Not shown")}
      </ContextMenuCheckboxItem>
      <ContextMenuRadioGroup defaultValue="a">
        <ContextMenuRadioItem value="a">
          {({ checked }) => (checked ? "Marked" : "Not marked")}
        </ContextMenuRadioItem>
      </ContextMenuRadioGroup>
      <ContextMenuSub>
        <ContextMenuSubTrigger>
          {({ open }) => (open ? "Less" : "More")}
        </ContextMenuSubTrigger>
        <ContextMenuSubContent>
          <ContextMenuItem>Emote</ContextMenuItem>
        </ContextMenuSubContent>
      </ContextMenuSub>
    </Player>
  )
  const checkbox = page.getByRole("menuitemcheckbox")
  await expect.element(checkbox).toHaveTextContent("Shown")
  await expect
    .element(page.getByRole("menuitemradio"))
    .toHaveTextContent("Marked")
  expect(
    page
      .getByRole("menuitemradio")
      .element()
      .querySelector("[data-slot=menu-item-indicator]")
  ).toBeVisible()
  await checkbox.click()
  await expect.element(checkbox).toHaveTextContent("Not shown")
  await item("More").click()
  await expect.element(item("Less")).toBeVisible()
  expect(item("Less").element().querySelector("svg")).toBeVisible()
})

test("a destructive command stands out in red", async () => {
  await renderXiv(
    <Player defaultOpen>
      <ContextMenuItem>Examine</ContextMenuItem>
      <ContextMenuItem variant="default">Trade</ContextMenuItem>
      <ContextMenuItem variant="destructive">Kick</ContextMenuItem>
    </Player>
  )
  const color = (name: string) => getComputedStyle(item(name).element()).color
  expect(color("Trade")).toBe(color("Examine"))
  expect(color("Kick")).not.toBe(color("Examine"))
})

test("className, plain or from the state, and other props reach every part", async () => {
  const part = (name: string) => ({
    "data-testid": name,
    className: () => name,
  })
  await renderXiv(
    <Player defaultOpen trigger={{ className: "area" }} content={part("list")}>
      <ContextMenuGroup {...part("group")}>
        <ContextMenuLabel {...part("label")}>Social</ContextMenuLabel>
        <ContextMenuItem {...part("item")}>
          <ContextMenuShortcut data-testid="shortcut" className="shortcut">
            [T]
          </ContextMenuShortcut>
        </ContextMenuItem>
      </ContextMenuGroup>
      <ContextMenuSeparator {...part("line")} />
      <ContextMenuCheckboxItem {...part("checkbox")} />
      <ContextMenuRadioGroup {...part("radios")}>
        <ContextMenuRadioItem value="attack" {...part("radio")} />
      </ContextMenuRadioGroup>
      <ContextMenuSub defaultOpen>
        <ContextMenuSubTrigger {...part("row")}>Mark</ContextMenuSubTrigger>
        <ContextMenuSubContent {...part("submenu")} />
      </ContextMenuSub>
    </Player>
  )
  await expect.element(player).toHaveClass("area")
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
    <Player defaultOpen>
      <ContextMenuGroup>
        <ContextMenuLabel inset>Social</ContextMenuLabel>
        <ContextMenuCheckboxItem>Title</ContextMenuCheckboxItem>
        <ContextMenuItem inset>Emote</ContextMenuItem>
        <ContextMenuItem>Follow</ContextMenuItem>
      </ContextMenuGroup>
      <ContextMenuSub>
        <ContextMenuSubTrigger inset>Mark</ContextMenuSubTrigger>
      </ContextMenuSub>
    </Player>
  )
  const title = indent(page.getByRole("menuitemcheckbox"))
  for (const row of [page.getByText("Social"), item("Emote"), item("Mark")])
    expect(indent(row)).toBe(title)
  expect(indent(item("Follow"))).not.toBe(title)
})

/* data-inset="false" still matches the data-inset: classes, so a row given a condition is always indented. */
test("known bug: inset={false} indents a row", async () => {
  await renderXiv(
    <Player defaultOpen>
      <ContextMenuItem inset>Emote</ContextMenuItem>
      <ContextMenuItem inset={false}>Follow</ContextMenuItem>
    </Player>
  )
  expect(indent(item("Follow"))).toBe(indent(item("Emote")))
})
