import { expect, test, vi } from "vitest"
import { page, userEvent } from "vitest/browser"

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/registry/allagan/ui/dropdown-menu"
import {
  MainMenu,
  MainMenuButton,
  MainMenuIcon,
  type MainMenuIconName,
} from "@/registry/allagan/ui/main-menu"
import { renderXiv } from "@/tests/support/render"

type Props = {
  menu?: React.ComponentProps<typeof MainMenu>
  duty?: React.ComponentProps<typeof MainMenuButton>
  onOpenChange?: (label: string, open: boolean) => void
}

function Hud({ menu, duty, onOpenChange }: Props) {
  return (
    <MainMenu {...menu}>
      {(["Character", "Duty", "Travel"] as const).map((label) => (
        <DropdownMenu
          key={label}
          onOpenChange={(open) => onOpenChange?.(label, open)}
        >
          <MainMenuButton
            aria-label={label}
            {...(label === "Duty" ? duty : undefined)}
          >
            <MainMenuIcon name={label.toLowerCase() as MainMenuIconName} />
          </MainMenuButton>
          <DropdownMenuContent side="top" aria-label={label}>
            <DropdownMenuItem>{label} entry</DropdownMenuItem>
            <DropdownMenuItem>{label} last</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ))}
    </MainMenu>
  )
}

const button = (name: string) => page.getByRole("button", { name })
const menu = (name: string) => page.getByRole("menu", { name })

test("the row is a toolbar named Main menu, or as you say", async () => {
  const screen = await renderXiv(<Hud />)
  await expect
    .element(page.getByRole("toolbar", { name: "Main menu" }))
    .toBeVisible()
  await screen.rerender(<Hud menu={{ "aria-label": "Hauptmenü" }} />)
  await expect
    .element(page.getByRole("toolbar", { name: "Hauptmenü" }))
    .toBeVisible()
})

test("a click opens a button's menu, and choosing an entry closes it and gives focus back", async () => {
  const onOpenChange = vi.fn()
  await renderXiv(<Hud onOpenChange={onOpenChange} />)
  await expect.element(button("Duty")).toHaveAttribute("aria-haspopup", "menu")
  await button("Duty").click()
  await expect.element(menu("Duty")).toBeVisible()
  await menu("Duty").getByRole("menuitem", { name: "Duty entry" }).click()
  await expect.element(menu("Duty")).not.toBeInTheDocument()
  await expect.element(button("Duty")).toHaveFocus()
  expect(onOpenChange.mock.calls).toEqual([
    ["Duty", true],
    ["Duty", false],
  ])
})

test.each([
  ["Enter", "{Enter}", "Duty entry"],
  ["Space", " ", "Duty entry"],
  ["Down", "{ArrowDown}", "Duty entry"],
  ["Up", "{ArrowUp}", "Duty last"],
])(
  "%s opens the menu at an entry, and Escape gives focus back",
  async (_, key, entry) => {
    await renderXiv(<Hud />)
    await userEvent.tab()
    await userEvent.keyboard("{ArrowRight}")
    await expect.element(button("Duty")).toHaveFocus()
    await userEvent.keyboard(key)
    await expect
      .element(menu("Duty").getByRole("menuitem", { name: entry }))
      .toHaveFocus()
    await userEvent.keyboard("{Escape}")
    await expect.element(menu("Duty")).not.toBeInTheDocument()
    await expect.element(button("Duty")).toHaveFocus()
  }
)

test("the row is one tab stop, and arrows, Home and End move along it", async () => {
  await renderXiv(
    <>
      <Hud />
      <button>After</button>
    </>
  )
  await userEvent.tab()
  await expect.element(button("Character")).toHaveFocus()
  for (const [key, name] of [
    ["{ArrowRight}", "Duty"],
    ["{End}", "Travel"],
    ["{ArrowLeft}", "Duty"],
    ["{Home}", "Character"],
  ]) {
    await userEvent.keyboard(key)
    await expect.element(button(name)).toHaveFocus()
  }
  await userEvent.tab()
  await expect.element(button("After")).toHaveFocus()
})

test.each<[string, Props]>([
  ["a disabled button", { duty: { disabled: true } }],
  ["every button of a disabled row", { menu: { disabled: true } }],
])("%s is reached by the arrows but opens nothing", async (_, props) => {
  const onOpenChange = vi.fn()
  await renderXiv(<Hud {...props} onOpenChange={onOpenChange} />)
  await userEvent.tab()
  await userEvent.keyboard("{ArrowRight}")
  await expect.element(button("Duty")).toHaveFocus()
  await expect.element(button("Duty")).toHaveAttribute("aria-disabled", "true")
  await userEvent.keyboard("{Enter} {ArrowDown}")
  await button("Duty").click({ force: true })
  expect(onOpenChange).not.toHaveBeenCalled()
  await expect.element(menu("Duty")).not.toBeInTheDocument()
})

test("each of the seven emblems is its own drawing, hidden from screen readers", async () => {
  const names: MainMenuIconName[] = [
    "character",
    "duty",
    "logs",
    "travel",
    "party",
    "social",
    "system",
  ]
  const screen = await renderXiv(
    names.map((name) => <MainMenuIcon key={name} name={name} />)
  )
  const icons = [...screen.container.querySelectorAll("svg")]
  const drawings = icons.map((icon) => icon.querySelector("g")!.innerHTML)
  expect(drawings).not.toContain("")
  expect(new Set(drawings).size).toBe(7)
  expect(icons.map((icon) => icon.ariaHidden)).toEqual(names.map(() => "true"))
})

test("two emblems on a page each keep their own gold", async () => {
  const screen = await renderXiv(
    <>
      <MainMenuIcon name="duty" />
      <MainMenuIcon name="duty" />
    </>
  )
  const golds = [...screen.container.querySelectorAll("svg")].map((icon) => {
    const id = icon.querySelector("linearGradient")!.id
    expect(icon.querySelector("g")).toHaveAttribute("fill", `url(#${id})`)
    return id
  })
  expect(new Set(golds).size).toBe(2)
})

test("className as a string or a function reaches the row and its buttons", async () => {
  await renderXiv(
    <Hud
      menu={{ className: "row" }}
      duty={{
        disabled: true,
        className: ({ disabled }) => (disabled ? "is-off" : "is-on"),
      }}
    />
  )
  await expect.element(page.getByRole("toolbar")).toHaveClass("row", "flex")
  await expect.element(button("Duty")).toHaveClass("is-off", "inline-grid")
})
