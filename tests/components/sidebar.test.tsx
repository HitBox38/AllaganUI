import * as React from "react"
import { SwordsIcon } from "lucide-react"
import { afterEach, expect, test, vi } from "vitest"
import { page, userEvent, type Locator } from "vitest/browser"

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupAction,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInput,
  SidebarInset,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSkeleton,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
  SidebarRail,
  SidebarSeparator,
  SidebarTrigger,
  useSidebar,
} from "@/registry/allagan/ui/sidebar"
import { renderXiv } from "@/tests/support/render"

type Props = Omit<React.ComponentProps<typeof SidebarProvider>, "children"> & {
  column?: Partial<React.ComponentProps<typeof Sidebar>>
  trigger?: React.ComponentProps<typeof SidebarTrigger>
  /* Goes in the pane beside the column. */
  children?: React.ReactNode
}

function Actions({ column, trigger, children, ...provider }: Props) {
  return (
    <SidebarProvider {...provider}>
      <Sidebar id="categories" {...column}>
        {column?.children ?? (
          <SidebarContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton>Role</SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarContent>
        )}
      </Sidebar>
      <SidebarInset>
        <SidebarTrigger {...trigger} />
        {children}
      </SidebarInset>
    </SidebarProvider>
  )
}

const trigger = page.getByRole("button", { name: "Toggle Sidebar" })
const role = page.getByRole("button", { name: "Role" })
const sheet = page.getByRole("dialog", { name: "Sidebar" })
const columnWidth = () => document.getElementById("categories")!.clientWidth

const cookie = () => document.cookie.match(/sidebar_state=(\w+)/)?.[1]
afterEach(async () => {
  document.cookie = "sidebar_state=; path=/; max-age=0"
  await page.viewport(1280, 900)
})

test("the trigger folds the column away and back, and says which", async () => {
  const onOpenChange = vi.fn()
  await renderXiv(<Actions onOpenChange={onOpenChange} />)
  await expect.element(trigger).toHaveAttribute("aria-expanded", "true")
  await expect.element(trigger).toHaveAttribute("aria-controls", "categories")
  expect(columnWidth()).toBeGreaterThan(0)
  await trigger.click()
  await expect.element(trigger).toHaveAttribute("aria-expanded", "false")
  await expect.poll(columnWidth).toBe(0)
  await userEvent.keyboard("{Enter}")
  await expect.element(trigger).toHaveAttribute("aria-expanded", "true")
  await expect.poll(columnWidth).toBeGreaterThan(0)
  expect(onOpenChange.mock.calls).toEqual([[false], [true]])
})

test("a column can start folded, where Tab passes it by", async () => {
  await renderXiv(<Actions defaultOpen={false} />)
  await expect.element(trigger).toHaveAttribute("aria-expanded", "false")
  await userEvent.tab()
  await expect.element(trigger).toHaveFocus()
})

test.each([
  "{Control>}b{/Control}",
  "{Meta>}b{/Meta}",
  "{Control>}B{/Control}",
])("%s folds the column and opens it again", async (keys) => {
  await renderXiv(<Actions />)
  await userEvent.keyboard(keys)
  await expect.element(trigger).toHaveAttribute("aria-expanded", "false")
  await userEvent.keyboard(keys)
  await expect.element(trigger).toHaveAttribute("aria-expanded", "true")
})

test("Ctrl+B is kept from the browser, which has a use of its own for it", async () => {
  await renderXiv(<Actions />)
  const press = new KeyboardEvent("keydown", {
    key: "b",
    ctrlKey: true,
    bubbles: true,
    cancelable: true,
  })
  document.dispatchEvent(press)
  expect(press.defaultPrevented).toBe(true)
  await expect.element(trigger).toHaveAttribute("aria-expanded", "false")
})

test("Ctrl+B is left alone with other modifiers, in a field, or once handled", async () => {
  const onOpenChange = vi.fn()
  await renderXiv(
    <Actions onOpenChange={onOpenChange}>
      <input aria-label="Input" />
      <textarea aria-label="Comment" />
      <select aria-label="Job" />
      <div role="textbox" aria-label="Message" tabIndex={0} />
      <div
        role="combobox"
        aria-label="World"
        aria-expanded={false}
        aria-controls="worlds"
        tabIndex={0}
      />
      <div contentEditable suppressContentEditableWarning>
        Editor
      </div>
      <div role="searchbox" aria-label="Search" tabIndex={0} />
      <button onKeyDown={(event) => event.preventDefault()}>Handled</button>
    </Actions>
  )
  await userEvent.keyboard(
    "b{Control>}{Shift>}b{/Shift}{Alt>}b{/Alt}{/Control}"
  )
  for (const name of [
    "Input",
    "Comment",
    "Job",
    "Message",
    "World",
    "Editor",
    "Search",
    "Handled",
  ]) {
    const field = page.getByLabelText(name).or(page.getByText(name))
    field.element().focus()
    await userEvent.keyboard("{Control>}b{/Control}")
  }
  expect(onOpenChange).not.toHaveBeenCalled()
})

test("a column that can't fold gives the trigger and Ctrl+B nothing to do", async () => {
  const onOpenChange = vi.fn()
  await renderXiv(
    <Actions column={{ collapsible: "none" }} onOpenChange={onOpenChange} />
  )
  await expect.element(trigger).not.toHaveAttribute("aria-expanded")
  await expect.element(trigger).not.toHaveAttribute("aria-controls")
  await trigger.click()
  await userEvent.keyboard("{Control>}b{/Control}")
  expect(onOpenChange).not.toHaveBeenCalled()
  await expect.element(role).toBeVisible()
})

test("a controlled provider follows its prop and only asks", async () => {
  const onOpenChange = vi.fn()
  const ui = (open: boolean) => (
    <Actions open={open} onOpenChange={onOpenChange} />
  )
  const screen = await renderXiv(ui(true))
  await trigger.click()
  await expect.poll(() => onOpenChange.mock.calls).toEqual([[false]])
  expect(columnWidth()).toBeGreaterThan(0)
  /* The cookie keeps what the column did, not what was asked. */
  expect(cookie()).toBeUndefined()
  await screen.rerender(ui(false))
  await expect.poll(columnWidth).toBe(0)
  expect(cookie()).toBe("false")
})

test("a cookie remembers the state once it changes", async () => {
  await renderXiv(<Actions />)
  expect(cookie()).toBeUndefined()
  await trigger.click()
  await expect.poll(cookie).toBe("false")
  await trigger.click()
  await expect.poll(cookie).toBe("true")
})

test("folding the column from inside it moves focus to the trigger", async () => {
  await renderXiv(
    <Actions>
      <button>Elsewhere</button>
    </Actions>
  )
  await role.click()
  await userEvent.keyboard("{Control>}b{/Control}")
  await expect.element(trigger).toHaveFocus()
  /* Focus outside the column stays where it is. */
  await userEvent.keyboard("{Control>}b{/Control}")
  const elsewhere = page.getByRole("button", { name: "Elsewhere" })
  await elsewhere.click()
  await userEvent.keyboard("{Control>}b{/Control}")
  await expect.element(trigger).toHaveAttribute("aria-expanded", "false")
  await expect.element(elsewhere).toHaveFocus()
})

test("with several triggers, focus goes back to the one you used, or to one still there", async () => {
  const ui = (used: boolean, other: boolean) => (
    <Actions trigger={{ children: "First" }}>
      {used && <SidebarTrigger>Used</SidebarTrigger>}
      {other && <SidebarTrigger>Other</SidebarTrigger>}
    </Actions>
  )
  const screen = await renderXiv(ui(true, true))
  const button = (name: string) => page.getByRole("button", { name })
  const used = button("Used")
  const foldFromInside = async () => {
    await role.click()
    await userEvent.keyboard("{Control>}b{/Control}")
    await expect.poll(columnWidth).toBe(0)
  }
  await used.click()
  await used.click()
  await expect.element(used).toHaveAttribute("aria-expanded", "true")
  await screen.rerender(ui(true, false))
  await foldFromInside()
  await expect.element(used).toHaveFocus()

  await used.click()
  await screen.rerender(ui(false, false))
  await foldFromInside()
  await expect.element(button("First")).toHaveFocus()
})

test("the rail folds the column with the mouse and stays out of the tab order", async () => {
  await renderXiv(
    <Actions
      trigger={{ children: "Fold" }}
      column={{ collapsible: "icon", children: <SidebarRail /> }}
    />
  )
  await userEvent.tab()
  const fold = page.getByRole("button", { name: "Fold" })
  await expect.element(fold).toHaveFocus()
  await expect.element(trigger).toHaveAttribute("title", "Toggle Sidebar")
  await trigger.click()
  await expect.element(fold).toHaveAttribute("aria-expanded", "false")
  await trigger.click()
  await expect.element(fold).toHaveAttribute("aria-expanded", "true")
})

test("a click handler of your own runs first and can keep the column open", async () => {
  const stay = (event: React.MouseEvent) => event.preventDefault()
  await renderXiv(
    <Actions
      trigger={{ children: "Fold", onClick: stay }}
      column={{
        collapsible: "icon",
        children: <SidebarRail onClick={stay} />,
      }}
    />
  )
  const fold = page.getByRole("button", { name: "Fold" })
  for (const control of [fold, trigger]) {
    await control.click()
    await expect.element(fold).toHaveAttribute("aria-expanded", "true")
  }
})

test.each<[string, React.ReactNode]>([
  ["nothing", undefined],
  ["an empty string", ""],
  ["a list of blanks", ["", null, false]],
])(
  "given %s, plain or from the state, the trigger keeps its icon and name",
  async (_, blank) => {
    await renderXiv(
      <Actions trigger={{ children: blank }}>
        <SidebarTrigger>{() => blank}</SidebarTrigger>
      </Actions>
    )
    await expect.element(trigger).toHaveLength(2)
    for (const button of trigger.elements())
      expect(button.querySelector("svg")).toBeVisible()
  }
)

test("the trigger's content can come from its state", async () => {
  await renderXiv(
    <Actions
      trigger={{ children: ({ disabled }) => (disabled ? "Closed" : "Fold") }}
    />
  )
  await expect
    .element(page.getByRole("button", { name: "Fold" }))
    .toHaveAttribute("aria-expanded", "true")
})

test("on a narrow screen the column opens in a sheet and gives focus back", async () => {
  await page.viewport(600, 900)
  const onOpenChange = vi.fn()
  await renderXiv(<Actions onOpenChange={onOpenChange} />)
  await expect.element(trigger).toHaveAttribute("aria-expanded", "false")
  await expect.element(trigger).not.toHaveAttribute("aria-controls")
  await expect.element(role).not.toBeInTheDocument()

  await trigger.click()
  await expect.element(sheet).toBeVisible()
  await expect
    .element(sheet)
    .toHaveAccessibleDescription("Displays the mobile sidebar.")
  await expect
    .element(sheet.getByRole("button", { name: "Role" }))
    .toBeVisible()
  expect(sheet.element()).toContainElement(
    document.getElementById("categories")
  )
  /* The rest of the page is hidden while the sheet is open. */
  const outside = page.getByRole("button", {
    name: "Toggle Sidebar",
    includeHidden: true,
  })
  await expect.element(outside).toHaveAttribute("aria-expanded", "true")
  await expect.element(outside).toHaveAttribute("aria-controls", "categories")
  await userEvent.keyboard("{Escape}")
  await expect.element(sheet).not.toBeInTheDocument()
  await expect.element(trigger).toHaveFocus()

  await userEvent.keyboard("{Control>}b{/Control}")
  await expect.element(sheet).toBeVisible()
  /* The sheet has a state of its own: the column's isn't touched. */
  expect(onOpenChange).not.toHaveBeenCalled()
  await page.viewport(1280, 900)
  await expect.element(sheet).not.toBeInTheDocument()
  await expect.element(role).toBeVisible()
})

test("two columns fold together, and share one sheet on a narrow screen", async () => {
  await renderXiv(
    <SidebarProvider>
      <Sidebar id="first">Jobs</Sidebar>
      <Sidebar id="second" side="right">
        Gear
      </Sidebar>
      <Sidebar collapsible="none">Fixed</Sidebar>
      <SidebarTrigger />
    </SidebarProvider>
  )
  await expect.element(trigger).toHaveAttribute("aria-controls", "first second")
  const right = (text: string) =>
    page.getByText(text).element().getBoundingClientRect().right
  expect(right("Jobs")).toBeLessThan(right("Fixed"))
  expect(right("Fixed")).toBeLessThan(right("Gear"))

  await page.viewport(600, 900)
  await expect.element(page.getByText("Jobs")).not.toBeInTheDocument()
  await expect.element(page.getByText("Fixed")).toBeVisible()
  await trigger.click()
  await expect.element(sheet.getByText("Jobs")).toBeVisible()
  await expect.element(sheet.getByText("Gear")).toBeVisible()
  await expect.element(sheet.getByText("Fixed")).not.toBeInTheDocument()
})

test.each(["left", "right"] as const)(
  "a %s column opens its sheet from that side",
  async (side) => {
    await page.viewport(600, 900)
    await renderXiv(<Actions column={{ side }} />)
    await trigger.click()
    await expect.element(sheet).toBeVisible()
    const nearest = () => {
      const { left, right } = sheet.element().getBoundingClientRect()
      return left < 600 - right ? "left" : "right"
    }
    await expect.poll(nearest).toBe(side)
  }
)

test.each(["left", "right"] as const)(
  "on narrow screens the sheet on the %s is 16rem wide",
  async (side) => {
    await page.viewport(600, 900)
    await renderXiv(
      <SidebarProvider>
        <Sidebar side={side}>Jobs</Sidebar>
        <SidebarTrigger />
      </SidebarProvider>
    )
    await trigger.click()
    await expect.element(sheet).toHaveStyle({ width: "256px" })
  }
)

test("columns without an id get one each, which the trigger names", async () => {
  await renderXiv(
    <SidebarProvider>
      <Sidebar>Jobs</Sidebar>
      <Sidebar>Gear</Sidebar>
      <SidebarTrigger />
    </SidebarProvider>
  )
  await expect.element(trigger).toHaveAttribute("aria-controls")
  const ids = trigger.element().getAttribute("aria-controls")!.split(" ")
  expect(ids.map((id) => document.getElementById(id)!.textContent)).toEqual([
    "Jobs",
    "Gear",
  ])
})

test("useSidebar opens and folds from anywhere inside, and not outside", async () => {
  const onOpenChange = vi.fn()
  function Status() {
    const { state, setOpen } = useSidebar()
    return (
      <>
        <button onClick={() => setOpen(true)}>Open</button>
        <button onClick={() => setOpen(false)}>It is {state}</button>
      </>
    )
  }
  await renderXiv(
    <Actions onOpenChange={onOpenChange}>
      <Status />
    </Actions>
  )
  /* It is open already, so nothing changes. */
  await page.getByRole("button", { name: "Open" }).click()
  await page.getByRole("button", { name: "It is expanded" }).click()
  await expect
    .element(page.getByRole("button", { name: "It is collapsed" }))
    .toBeVisible()
  await expect.poll(columnWidth).toBe(0)
  expect(onOpenChange.mock.calls).toEqual([[false]])
  await expect(renderXiv(<Status />)).rejects.toThrow(
    "useSidebar must be used within a SidebarProvider."
  )
})

test("the active entry is the current page, unless you say it isn't", async () => {
  await renderXiv(
    <SidebarProvider>
      <SidebarMenuButton isActive>Actions</SidebarMenuButton>
      <SidebarMenuButton>Traits</SidebarMenuButton>
      <SidebarMenuButton isActive aria-current={false}>
        Duties
      </SidebarMenuButton>
      <SidebarMenuSubButton href="#general" isActive>
        General
      </SidebarMenuSubButton>
      <SidebarMenuSubButton href="#party">Party</SidebarMenuSubButton>
    </SidebarProvider>
  )
  const entry = (name: string) => page.getByRole("button", { name })
  const link = (name: string) => page.getByRole("link", { name })
  const lit = (part: Locator) =>
    getComputedStyle(part.element()).backgroundImage !== "none"
  await expect.element(entry("Actions")).toHaveAttribute("aria-current", "page")
  await expect.element(entry("Traits")).not.toHaveAttribute("aria-current")
  await expect.element(entry("Duties")).toHaveAttribute("aria-current", "false")
  await expect.element(link("General")).toHaveAttribute("aria-current", "page")
  await expect.element(link("Party")).not.toHaveAttribute("aria-current")
  /* Duties still looks active. */
  expect(["Actions", "Traits", "Duties"].map(entry).map(lit)).toEqual([
    true,
    false,
    true,
  ])
  expect(["General", "Party"].map(link).map(lit)).toEqual([true, false])
})

test("an icon entry is named by its tooltip; a text entry shows one only when folded", async () => {
  await renderXiv(
    <Actions
      column={{
        collapsible: "icon",
        children: (
          <SidebarContent>
            <SidebarMenuButton size="icon" tooltip="Orders">
              <SwordsIcon />
            </SidebarMenuButton>
            <SidebarMenuButton tooltip={{ children: "Role actions" }}>
              <span>Role</span>
            </SidebarMenuButton>
            <SidebarMenuButton tooltip="">
              <span>Blank</span>
            </SidebarMenuButton>
            <SidebarMenuButton tooltip={{ children: () => "Pet actions" }}>
              <span>Pet</span>
            </SidebarMenuButton>
          </SidebarContent>
        ),
      }}
    />
  )
  const orders = page.getByRole("button", { name: "Orders" })
  const tip = (name: string) => page.getByRole("tooltip", { name })
  const anyTip = page.getByRole("tooltip")
  await orders.hover()
  await expect.element(tip("Orders")).toBeVisible()
  await trigger.hover()
  await expect.element(anyTip).not.toBeInTheDocument()

  /* Keyboard focus shows a tooltip at once, so one that isn't there won't come. */
  await userEvent.tab()
  await expect.element(tip("Orders")).toBeVisible()
  await userEvent.tab()
  await expect.element(role).toHaveFocus()
  await expect.element(anyTip).not.toBeInTheDocument()

  await trigger.click()
  await userEvent.tab({ shift: true })
  await expect.element(tip("Pet actions")).toBeVisible()
  await userEvent.tab({ shift: true })
  await expect
    .element(page.getByRole("button", { name: "Blank" }))
    .toHaveFocus()
  await expect.element(anyTip).not.toBeInTheDocument()
  await userEvent.tab({ shift: true })
  await expect.element(tip("Role actions")).toBeVisible()
  await trigger.hover()
  await role.hover()
  await expect.element(tip("Role actions")).toBeVisible()
  await userEvent.keyboard("{Control>}b{/Control}")
  await expect.element(tip("Role actions")).not.toBeInTheDocument()
})

test("a text entry shows no tooltip in the sheet, where its text is never hidden", async () => {
  await page.viewport(600, 900)
  await renderXiv(
    <Actions
      defaultOpen={false}
      column={{
        collapsible: "icon",
        children: (
          <>
            <SidebarMenuButton tooltip="Role actions">Role</SidebarMenuButton>
            <SidebarMenuButton size="icon" tooltip="Orders">
              <SwordsIcon />
            </SidebarMenuButton>
          </>
        ),
      }}
    />
  )
  await trigger.click()
  const orders = sheet.getByRole("button", { name: "Orders" })
  await expect.element(orders).toBeVisible()
  orders.element().focus()
  await userEvent.tab({ shift: true })
  await expect.element(role).toHaveFocus()
  await expect.element(page.getByRole("tooltip")).not.toBeInTheDocument()
  await userEvent.tab()
  await expect
    .element(page.getByRole("tooltip", { name: "Orders" }))
    .toBeVisible()
})

test("folded to icons, entries keep their names and lose their extras", async () => {
  await renderXiv(
    <Actions
      column={{
        collapsible: "icon",
        children: (
          <SidebarGroup>
            <SidebarGroupAction>Add</SidebarGroupAction>
            <SidebarMenuItem>
              <SidebarMenuButton>
                <SwordsIcon />
                <span>Role</span>
              </SidebarMenuButton>
              <SidebarMenuBadge>12</SidebarMenuBadge>
            </SidebarMenuItem>
          </SidebarGroup>
        ),
      }}
    />
  )
  const badge = page.getByText("12")
  const add = page.getByText("Add")
  await expect.element(badge).toBeVisible()
  await expect.element(add).toBeVisible()
  const wide = columnWidth()
  await trigger.click()
  await expect.element(badge).not.toBeVisible()
  await expect.element(add).not.toBeVisible()
  await expect.element(role).toBeVisible()
  expect(columnWidth()).toBeGreaterThan(0)
  expect(columnWidth()).toBeLessThan(wide)
})

test("folding one column gives no tooltips to the entries of a fixed one", async () => {
  const entry = (name: string) => (
    <SidebarMenuButton tooltip={name}>
      <span>{name}</span>
    </SidebarMenuButton>
  )
  await renderXiv(
    <SidebarProvider defaultOpen={false}>
      <Sidebar collapsible="icon">{entry("Gear")}</Sidebar>
      <Sidebar collapsible="none">{entry("Role")}</Sidebar>
    </SidebarProvider>
  )
  await role.hover()
  /* The folded column's tooltip has had longer than the fixed one's to appear. */
  await page.getByRole("button", { name: "Gear" }).hover()
  await expect
    .element(page.getByRole("tooltip", { name: "Gear" }))
    .toBeVisible()
  await role.hover()
  await expect
    .element(page.getByRole("tooltip", { name: "Gear" }))
    .not.toBeInTheDocument()
  await expect
    .element(page.getByRole("tooltip", { name: "Role" }))
    .not.toBeInTheDocument()
})

test("showOnHover hides an entry's action until the entry is pointed at or focused", async () => {
  await renderXiv(
    <SidebarProvider>
      <h2>Gear sets</h2>
      <SidebarMenuItem>
        <SidebarMenuButton>Paladin</SidebarMenuButton>
        <SidebarMenuAction showOnHover>Edit</SidebarMenuAction>
      </SidebarMenuItem>
      <SidebarMenuItem>
        <SidebarMenuAction>Always</SidebarMenuAction>
      </SidebarMenuItem>
    </SidebarProvider>
  )
  const heading = page.getByRole("heading")
  const paladin = page.getByRole("button", { name: "Paladin" })
  const edit = page.getByRole("button", { name: "Edit" })
  await heading.hover()
  await expect.element(edit).toHaveStyle({ opacity: "0" })
  await expect
    .element(page.getByRole("button", { name: "Always" }))
    .toHaveStyle({ opacity: "1" })
  await paladin.hover()
  await expect.element(edit).toHaveStyle({ opacity: "1" })
  await heading.hover()
  await expect.element(edit).toHaveStyle({ opacity: "0" })
  await userEvent.tab()
  await expect.element(edit).toHaveStyle({ opacity: "1" })
})

test("an entry without a size has the default one", async () => {
  await renderXiv(
    <SidebarProvider>
      <SidebarMenuButton>Bare</SidebarMenuButton>
      <SidebarMenuButton variant="default" size="default">
        Default
      </SidebarMenuButton>
      <SidebarMenuButton size="lg">Large</SidebarMenuButton>
      <SidebarMenuSubButton href="#a">Bare sub</SidebarMenuSubButton>
      <SidebarMenuSubButton href="#a" size="md">
        Medium sub
      </SidebarMenuSubButton>
      <SidebarMenuSubButton href="#a" size="sm">
        Small sub
      </SidebarMenuSubButton>
    </SidebarProvider>
  )
  const size = (text: string) => {
    const { minHeight, fontSize } = getComputedStyle(
      page.getByText(text).element()
    )
    return { minHeight, fontSize }
  }
  expect(size("Bare")).toEqual(size("Default"))
  expect(size("Bare")).not.toEqual(size("Large"))
  expect(size("Bare sub")).toEqual(size("Medium sub"))
  expect(size("Bare sub")).not.toEqual(size("Small sub"))
})

test("a disabled entry can't be pressed", async () => {
  const onClick = vi.fn()
  await renderXiv(
    <SidebarProvider>
      <SidebarMenuButton disabled onClick={onClick}>
        Extras
      </SidebarMenuButton>
    </SidebarProvider>
  )
  const extras = page.getByRole("button", { name: "Extras" })
  await expect.element(extras).toBeDisabled()
  await extras.click({ force: true })
  await userEvent.tab()
  await expect.element(extras).not.toHaveFocus()
  expect(onClick).not.toHaveBeenCalled()
})

test("no part submits the form it sits in, unless its type says so", async () => {
  const onSubmit = vi.fn((event: React.FormEvent) => event.preventDefault())
  const screen = await renderXiv(
    <form onSubmit={onSubmit}>
      <Actions
        column={{
          collapsible: "icon",
          children: (
            <>
              <SidebarRail />
              <SidebarGroup>
                <SidebarGroupLabel render={<button />}>Party</SidebarGroupLabel>
                <SidebarGroupAction>Add</SidebarGroupAction>
              </SidebarGroup>
              <SidebarMenuButton>Plain</SidebarMenuButton>
              <SidebarMenuButton tooltip="Tip" render={<button />}>
                Tipped
              </SidebarMenuButton>
              <SidebarMenuItem>
                <SidebarMenuAction>Edit</SidebarMenuAction>
              </SidebarMenuItem>
              <SidebarMenuSubButton render={<button />}>
                Sub
              </SidebarMenuSubButton>
            </>
          ),
        }}
      >
        <SidebarMenuButton type="submit">Search</SidebarMenuButton>
      </Actions>
    </form>
  )
  const buttons = screen.getByRole("button").elements()
  expect(
    buttons.map((button) => [
      button.textContent || button.ariaLabel,
      (button as HTMLButtonElement).type,
    ])
  ).toEqual([
    ["Toggle Sidebar", "button"],
    ["Party", "button"],
    ["Add", "button"],
    ["Plain", "button"],
    ["Tipped", "button"],
    ["Edit", "button"],
    ["Sub", "button"],
    ["Toggle Sidebar", "button"],
    ["Search", "submit"],
  ])
})

test("entries can be links of your own, and the parts keep their roles", async () => {
  await renderXiv(
    <SidebarProvider>
      <SidebarHeader>
        <SidebarInput aria-label="Search actions" />
      </SidebarHeader>
      <SidebarSeparator />
      <SidebarGroup>
        <SidebarGroupLabel>Party</SidebarGroupLabel>
        <SidebarGroupContent>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton tooltip="Tip" render={<a href="#orders" />}>
                Orders
              </SidebarMenuButton>
              <SidebarMenuBadge>12</SidebarMenuBadge>
              <SidebarMenuSub>
                <SidebarMenuSubItem>
                  <SidebarMenuSubButton href="#follow">
                    Follow
                  </SidebarMenuSubButton>
                </SidebarMenuSubItem>
              </SidebarMenuSub>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarGroupContent>
      </SidebarGroup>
      <SidebarFooter>Footer</SidebarFooter>
    </SidebarProvider>
  )
  await expect
    .element(page.getByRole("textbox", { name: "Search actions" }))
    .toBeVisible()
  await expect.element(page.getByRole("separator")).toBeInTheDocument()
  const orders = page.getByRole("link", { name: "Orders" })
  await expect.element(orders).toHaveAttribute("href", "#orders")
  await expect.element(orders).not.toHaveAttribute("type")
  await expect
    .element(page.getByRole("list").first().getByRole("list"))
    .toHaveTextContent("Follow")
  for (const text of ["Party", "12", "Footer"])
    await expect.element(page.getByText(text, { exact: true })).toBeVisible()
})

test("loading entries are 50 to 90% wide and keep their width", async () => {
  const ui = (
    <SidebarMenu>
      {[1, 2, 3].map((key) => (
        <SidebarMenuSkeleton
          key={key}
          title="Loading"
          className="px-0"
          {...(key === 1 && { showIcon: true })}
        />
      ))}
    </SidebarMenu>
  )
  const screen = await renderXiv(ui)
  const all = (part: string) => [
    ...screen.container.querySelectorAll(`[data-sidebar=${part}]`),
  ]
  const entry = page.getByTitle("Loading")
  const widths = () =>
    all("menu-skeleton-text").map(
      (bar) => (bar.clientWidth / entry.first().element().clientWidth) * 100
    )
  const before = widths()
  expect(before).toHaveLength(3)
  expect(Math.round(Math.min(...before))).toBeGreaterThanOrEqual(50)
  expect(Math.round(Math.max(...before))).toBeLessThanOrEqual(90)
  expect(all("menu-skeleton-icon")).toHaveLength(1)
  await screen.rerender(ui)
  expect(widths()).toEqual(before)
})

test("className, ref and other props reach the column, on every screen", async () => {
  const ref = React.createRef<HTMLDivElement>()
  await renderXiv(
    <Actions
      column={{ ref, className: "mine", title: "Categories" }}
      trigger={{ className: ({ disabled }) => (disabled ? "is-off" : "is-on") }}
    >
      <SidebarInput
        aria-label="Search"
        disabled
        className={({ disabled }) => (disabled ? "is-off" : "is-on")}
      />
    </Actions>
  )
  const column = page.getByTitle("Categories")
  await expect.element(column).toHaveClass("mine")
  expect(ref.current).toBe(column.element())
  await expect.element(trigger).toHaveClass("is-on")
  await expect
    .element(page.getByRole("textbox", { name: "Search" }))
    .toHaveClass("is-off")

  await page.viewport(600, 900)
  await expect.element(column).not.toBeInTheDocument()
  expect(ref.current).toBeNull()
  await trigger.click()
  await expect.element(column).toHaveClass("mine")
  expect(ref.current).toBe(column.element())
})
