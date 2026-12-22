import * as React from "react"
import { expect, test, vi } from "vitest"
import { page, userEvent, type Locator } from "vitest/browser"

import {
  Menubar,
  MenubarCheckboxItem,
  MenubarContent,
  MenubarGroup,
  MenubarItem,
  MenubarLabel,
  MenubarMenu,
  MenubarRadioGroup,
  MenubarRadioItem,
  MenubarSeparator,
  MenubarShortcut,
  MenubarSub,
  MenubarSubContent,
  MenubarSubTrigger,
  MenubarTrigger,
} from "@/registry/allagan/ui/menubar"
import { renderXiv } from "@/tests/support/render"

type Props = Partial<React.ComponentProps<typeof Menubar>> & {
  onChoose?: (command: string) => void
  locked?: boolean
}

function MainMenu({ onChoose, locked, ...props }: Props) {
  return (
    <Menubar aria-label="Main Menu" {...props}>
      <MenubarMenu>
        <MenubarTrigger>Character</MenubarTrigger>
        <MenubarContent>
          <MenubarItem onClick={() => onChoose?.("Stance")}>Stance</MenubarItem>
          <MenubarItem onClick={() => onChoose?.("Inventory")}>
            Inventory
          </MenubarItem>
        </MenubarContent>
      </MenubarMenu>
      <MenubarMenu>
        <MenubarTrigger disabled={locked}>Duty</MenubarTrigger>
        <MenubarContent>
          <MenubarItem>Journal</MenubarItem>
        </MenubarContent>
      </MenubarMenu>
    </Menubar>
  )
}

/* One menu, with the rows and content props a test needs. */
function OneMenu({
  children,
  variant,
  ...content
}: React.ComponentProps<typeof MenubarContent> &
  Pick<React.ComponentProps<typeof Menubar>, "variant">) {
  return (
    <div style={{ padding: "100px 200px" }}>
      <Menubar aria-label="Main Menu" variant={variant}>
        <MenubarMenu>
          <MenubarTrigger>Travel</MenubarTrigger>
          <MenubarContent {...content}>{children}</MenubarContent>
        </MenubarMenu>
      </Menubar>
    </div>
  )
}

const bar = page.getByRole("menubar", { name: "Main Menu" })
const pill = (name: string) => bar.getByRole("menuitem", { name })
const menu = (name: string) => page.getByRole("menu", { name })
const item = (name: string) => page.getByRole("menuitem", { name })
const box = (part: Locator) => part.element().getBoundingClientRect()

test("a pill opens its menu, and a command runs once and closes it", async () => {
  const onChoose = vi.fn()
  await renderXiv(<MainMenu onChoose={onChoose} />)
  await expect.element(menu("Character")).not.toBeInTheDocument()
  await pill("Character").click()
  await expect.element(menu("Character")).toBeVisible()
  await item("Inventory").click()
  await expect.element(menu("Character")).not.toBeInTheDocument()
  await expect.element(pill("Character")).toHaveFocus()
  expect(onChoose.mock.calls).toEqual([["Inventory"]])
})

test("the arrows move along the bar and between open menus, Escape goes back to the pill", async () => {
  const onChoose = vi.fn()
  await renderXiv(<MainMenu onChoose={onChoose} />)
  await userEvent.tab()
  await expect.element(pill("Character")).toHaveFocus()
  await userEvent.keyboard("{ArrowRight}")
  await expect.element(pill("Duty")).toHaveFocus()
  await userEvent.keyboard("{ArrowDown}")
  await expect.element(item("Journal")).toHaveFocus()
  await userEvent.keyboard("{ArrowLeft}")
  await expect.element(menu("Duty")).not.toBeInTheDocument()
  await expect.element(item("Stance")).toHaveFocus()
  await userEvent.keyboard("{Escape}")
  await expect.element(menu("Character")).not.toBeInTheDocument()
  await expect.element(pill("Character")).toHaveFocus()

  await userEvent.keyboard("{Enter}")
  await expect.element(item("Stance")).toHaveFocus()
  await userEvent.keyboard("{ArrowDown}{Enter}")
  await expect.element(menu("Character")).not.toBeInTheDocument()
  expect(onChoose.mock.calls).toEqual([["Inventory"]])
})

test("while a menu is open, pointing at another pill opens that one", async () => {
  await renderXiv(<MainMenu />)
  await pill("Character").click()
  await expect.element(menu("Character")).toBeVisible()
  await pill("Duty").hover()
  await expect.element(menu("Duty")).toBeVisible()
  await expect.element(menu("Character")).not.toBeInTheDocument()
})

test("a disabled pill, or a disabled bar, can be focused but not opened", async () => {
  const screen = await renderXiv(<MainMenu locked />)
  await userEvent.tab()
  await userEvent.keyboard("{ArrowRight}")
  await expect.element(pill("Duty")).toHaveFocus()
  await expect.element(pill("Duty")).toHaveAttribute("aria-disabled", "true")
  await userEvent.keyboard("{Enter}")
  await expect.element(menu("Duty")).not.toBeInTheDocument()

  await screen.rerender(<MainMenu disabled />)
  await userEvent.keyboard("{ArrowLeft}")
  await expect.element(pill("Character")).toHaveFocus()
  await userEvent.keyboard("{ArrowDown}")
  await pill("Character").click({ force: true })
  await expect.element(menu("Character")).not.toBeInTheDocument()
})

test("every kind of row works in a menubar's menu", async () => {
  const onShortcuts = vi.fn()
  const onSort = vi.fn()
  await renderXiv(
    <OneMenu>
      <MenubarGroup>
        <MenubarLabel>Aetherytes</MenubarLabel>
        <MenubarItem>
          Map <MenubarShortcut>[M]</MenubarShortcut>
        </MenubarItem>
      </MenubarGroup>
      <MenubarSeparator />
      <MenubarCheckboxItem onCheckedChange={(on) => onShortcuts(on)}>
        Display Shortcuts
      </MenubarCheckboxItem>
      <MenubarRadioGroup
        aria-label="Sort"
        defaultValue="name"
        onValueChange={(value) => onSort(value)}
      >
        <MenubarRadioItem value="name">Name</MenubarRadioItem>
        <MenubarRadioItem value="cost">Cost</MenubarRadioItem>
      </MenubarRadioGroup>
      <MenubarSub>
        <MenubarSubTrigger>Teleport</MenubarSubTrigger>
        <MenubarSubContent>
          <MenubarItem>Limsa Lominsa</MenubarItem>
        </MenubarSubContent>
      </MenubarSub>
    </OneMenu>
  )
  await pill("Travel").click()
  await expect
    .element(
      page.getByRole("group", { name: "Aetherytes" }).getByRole("menuitem")
    )
    .toHaveTextContent("Map [M]")

  const shortcuts = page.getByRole("menuitemcheckbox")
  await shortcuts.click()
  await expect.element(shortcuts).toBeChecked()
  expect(onShortcuts.mock.calls).toEqual([[true]])

  const sort = page.getByRole("group", { name: "Sort" })
  await sort.getByRole("menuitemradio", { name: "Cost" }).click()
  await expect
    .element(sort.getByRole("menuitemradio", { name: "Name" }))
    .not.toBeChecked()
  expect(onSort.mock.calls).toEqual([["cost"]])

  await item("Teleport").click()
  await expect.element(item("Limsa Lominsa")).toBeVisible()

  /* The source promises each part its own data-menubar name, for selectors. */
  const names = [...document.querySelectorAll("[data-menubar]")].map((part) =>
    part.getAttribute("data-menubar")
  )
  expect(names).toEqual([
    "menubar",
    "trigger",
    "content",
    "group",
    "label",
    "item",
    "shortcut",
    "separator",
    "checkbox-item",
    "radio-group",
    "radio-item",
    "radio-item",
    "sub-trigger",
    "sub-content",
    "item",
  ])
})

/* The game's list stands 48px to the left of its pill, below the band. */
test.each<
  [
    string,
    "default" | "gamepad",
    React.ComponentProps<typeof MenubarContent>,
    [number, number],
  ]
>([
  ["a list hangs just below its pill", "default", {}, [0, 6]],
  [
    "a gamepad list stands left of it, below the band",
    "gamepad",
    {},
    [-48, 51],
  ],
  [
    "offsets of your own win",
    "gamepad",
    { alignOffset: 10, sideOffset: 20 },
    [10, 20],
  ],
  [
    "zero is an offset too",
    "gamepad",
    { alignOffset: 0, sideOffset: 0 },
    [0, 0],
  ],
  [
    "offsets that aren't numbers take the default",
    "gamepad",
    { alignOffset: NaN, sideOffset: Infinity },
    [-48, 51],
  ],
])("%s", async (_, variant, content, [left, top]) => {
  await renderXiv(
    <OneMenu variant={variant} {...content}>
      <MenubarItem>Return</MenubarItem>
    </OneMenu>
  )
  await pill("Travel").click()
  await expect.element(menu("Travel")).toBeVisible()
  const list = box(menu("Travel"))
  const anchor = box(pill("Travel"))
  expect([
    Math.round(list.left - anchor.left),
    Math.round(list.top - anchor.bottom),
  ]).toEqual([left, top])
})

/* A sideOffset of 51 - row * 29 puts that row on the cursor line, just below the band. */
const wrapped = 51 - 2 * 29
const rows = (count: number) =>
  Array.from({ length: count }, (_, index) => (
    <MenubarItem key={index}>{`Row ${index}`}</MenubarItem>
  ))
const depth = (row: number) =>
  Math.round(box(item(`Row ${row}`)).top - box(menu("Travel")).top)

test("the keyboard cursor never rests on a gamepad row behind the band", async () => {
  await renderXiv(
    <OneMenu variant="gamepad" sideOffset={wrapped}>
      {rows(4)}
    </OneMenu>
  )
  await userEvent.tab()
  await userEvent.keyboard("{Enter}")
  await expect.element(item("Row 0")).toHaveFocus()
  await expect.poll(() => depth(0)).toBe(58)
  await userEvent.keyboard("{ArrowDown}")
  await expect.element(item("Row 1")).toHaveFocus()
  /* It stays lowered while the menu is open… */
  expect(depth(0)).toBe(58)

  /* …and is back behind the band the next time. */
  await userEvent.keyboard("{Escape}")
  await expect.element(menu("Travel")).not.toBeInTheDocument()
  await pill("Travel").click()
  await expect.element(menu("Travel")).toBeVisible()
  expect(depth(0)).toBe(0)
})

test("a new sideOffset puts a lowered list back", async () => {
  const ui = (sideOffset: number) => (
    <OneMenu variant="gamepad" sideOffset={sideOffset}>
      {rows(4)}
    </OneMenu>
  )
  const screen = await renderXiv(ui(wrapped))
  await userEvent.tab()
  await userEvent.keyboard("{Enter}")
  await expect.poll(() => depth(0)).toBe(58)
  await screen.rerender(ui(51))
  await expect.poll(() => depth(0)).toBe(0)
})

/* The source says the lowering lasts until the menu closes, but only a list that leaves the page loses it. */
test("known bug: a keepMounted gamepad list stays lowered the next time it opens", async () => {
  await renderXiv(
    <OneMenu variant="gamepad" sideOffset={wrapped} keepMounted>
      {rows(4)}
    </OneMenu>
  )
  await userEvent.tab()
  await userEvent.keyboard("{Enter}")
  await expect.poll(() => depth(0)).toBe(58)
  await userEvent.keyboard("{Escape}")
  await expect.element(menu("Travel")).not.toBeInTheDocument()
  await pill("Travel").click()
  await expect.element(menu("Travel")).toBeVisible()
  expect(depth(0)).toBe(58)
})

test("going up a long gamepad list scrolls it so the cursor stays below the band", async () => {
  await renderXiv(
    <OneMenu variant="gamepad" sideOffset={wrapped}>
      {rows(40)}
    </OneMenu>
  )
  await pill("Travel").click()
  await userEvent.keyboard("{End}")
  await expect.element(item("Row 39")).toHaveFocus()
  await userEvent.keyboard("{ArrowUp>30/}")
  await expect.element(item("Row 9")).toHaveFocus()
  await expect.poll(() => depth(9)).toBe(58)
  expect(menu("Travel").element().scrollTop).toBe(9 * 29 - 58)
})

test("going down a long gamepad list leaves it still while the cursor is in sight", async () => {
  await renderXiv(
    <OneMenu variant="gamepad" sideOffset={wrapped}>
      {rows(40)}
    </OneMenu>
  )
  await userEvent.tab()
  await userEvent.keyboard("{Enter}")
  await expect.poll(() => depth(0)).toBe(58)
  await userEvent.keyboard("{ArrowDown>5/}")
  await expect.element(item("Row 5")).toHaveFocus()
  expect(depth(5)).toBe(58 + 5 * 29)
})

test("a bar looks like the default one unless it is a gamepad's", async () => {
  await renderXiv(
    (["none", "default", "gamepad"] as const).map((name) => (
      <Menubar
        key={name}
        aria-label={name}
        variant={name === "none" ? undefined : name}
      >
        <MenubarMenu>
          <MenubarTrigger>{`${name} pill`}</MenubarTrigger>
        </MenubarMenu>
      </Menubar>
    ))
  )
  const face = (name: string) =>
    getComputedStyle(
      page.getByRole("menuitem", { name: `${name} pill` }).element()
    ).backgroundImage
  expect(face("none")).toBe(face("default"))
  expect(face("none")).not.toBe(face("gamepad"))
})

test("inset, destructive, className and other props reach the rows", async () => {
  const part = (name: string) => ({
    "data-testid": name,
    className: () => name,
  })
  await renderXiv(
    <OneMenu>
      <MenubarGroup {...part("group")}>
        <MenubarLabel inset {...part("label")}>
          Aetherytes
        </MenubarLabel>
        <MenubarItem>Map</MenubarItem>
        <MenubarItem inset variant="destructive" {...part("item")}>
          <MenubarShortcut data-testid="shortcut" className="shortcut">
            [M]
          </MenubarShortcut>
        </MenubarItem>
      </MenubarGroup>
      <MenubarSeparator {...part("line")} />
      <MenubarCheckboxItem {...part("checkbox")} />
      <MenubarRadioGroup {...part("radios")}>
        <MenubarRadioItem value="name" {...part("radio")} />
      </MenubarRadioGroup>
      <MenubarSub defaultOpen>
        <MenubarSubTrigger inset {...part("row")}>
          Teleport
        </MenubarSubTrigger>
        <MenubarSubContent {...part("submenu")} />
      </MenubarSub>
    </OneMenu>
  )
  await pill("Travel").click()
  for (const name of [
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
  const style = (name: string) =>
    getComputedStyle(page.getByTestId(name).element())
  const plain = getComputedStyle(item("Map").element())
  for (const name of ["label", "item", "row"])
    expect(style(name).paddingLeft).toBe(style("checkbox").paddingLeft)
  expect(plain.paddingLeft).not.toBe(style("checkbox").paddingLeft)
  expect(style("item").color).not.toBe(plain.color)
})

test("the pointer, or the default look, leaves the list where it is", async () => {
  const screen = await renderXiv(
    <OneMenu variant="gamepad" sideOffset={wrapped}>
      {rows(4)}
    </OneMenu>
  )
  await pill("Travel").click()
  await item("Row 1").hover()
  await expect.element(item("Row 1")).toHaveAttribute("data-highlighted")
  expect(depth(1)).toBe(29)
  await userEvent.keyboard("{Escape}")
  await expect.element(menu("Travel")).not.toBeInTheDocument()

  await screen.rerender(<OneMenu sideOffset={wrapped}>{rows(4)}</OneMenu>)
  await userEvent.keyboard("{Enter}")
  await expect.element(item("Row 0")).toHaveFocus()
  expect(depth(0)).toBeLessThan(29)
})

test("a list's own ref, style and className work beside the ones it sets", async () => {
  const ref = React.createRef<HTMLDivElement>()
  const screen = await renderXiv(
    <OneMenu ref={ref} style={{ opacity: 0.9 }} className="mine">
      <MenubarItem>Return</MenubarItem>
    </OneMenu>
  )
  await pill("Travel").click()
  const list = menu("Travel")
  await expect.element(list).toHaveClass("mine")
  await expect.element(list).toHaveStyle({ opacity: "0.9" })
  expect(ref.current).toBe(list.element())

  const cleanup = vi.fn()
  await screen.rerender(
    <OneMenu
      ref={() => cleanup}
      style={({ open }) => ({ opacity: open ? 0.8 : 0 })}
      className={({ open }) => (open ? "is-open" : "is-shut")}
    >
      <MenubarItem>Return</MenubarItem>
    </OneMenu>
  )
  await expect.element(list).toHaveClass("is-open")
  await expect.element(list).toHaveStyle({ opacity: "0.8" })
  expect(ref.current).toBeNull()
  expect(
    (list.element() as HTMLElement).style.getPropertyValue(
      "--menubar-side-offset"
    )
  ).toBe("6px")
  cleanup.mockClear()
  await screen.unmount()
  expect(cleanup).toHaveBeenCalledTimes(1)
})
