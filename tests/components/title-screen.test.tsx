import { expect, test, vi } from "vitest"
import { page, userEvent } from "vitest/browser"

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/registry/allagan/ui/dropdown-menu"
import {
  CharacterSelectCharacter,
  CharacterSelectIconButton,
  CharacterSelectList,
  CharacterSelectSettings,
  CharacterSelectWorld,
  TitleScreen,
  TitleScreenTitle,
} from "@/registry/allagan/ui/title-screen"
import { renderXiv } from "@/tests/support/render"
import { setTheme, THEMES } from "@/tests/support/theme"

test("the screen keeps its starfield when given a style of its own", async () => {
  const screen = await renderXiv(
    <TitleScreen data-testid="screen" style={{ height: 500 }}>
      <TitleScreenTitle>Character Selection</TitleScreenTitle>
    </TitleScreen>
  )
  await expect
    .element(
      screen.getByRole("heading", { level: 1, name: "Character Selection" })
    )
    .toBeVisible()
  const { height, backgroundImage } = getComputedStyle(
    screen.getByTestId("screen").element()
  )
  expect(height).toBe("500px")
  expect(backgroundImage).toContain("radial-gradient")
})

test("the lobby looks the same in every theme", async () => {
  const screen = await renderXiv(<TitleScreen data-testid="screen" />)
  const style = getComputedStyle(screen.getByTestId("screen").element())
  const tokens = () =>
    ["--xiv-window-top", "--xiv-text", "--xiv-lobby-text"].map((name) =>
      style.getPropertyValue(name)
    )
  const dark = tokens()
  for (const { value } of THEMES) {
    await setTheme(value)
    expect(tokens(), value).toEqual(dark)
  }
})

test("the settings button is named System Settings, or what you call it", async () => {
  const onClick = vi.fn()
  const screen = await renderXiv(
    <CharacterSelectSettings onClick={() => onClick()} />
  )
  const button = screen.getByRole("button")
  await expect.element(button).toHaveAccessibleName("System Settings")
  await button.click()
  expect(onClick).toHaveBeenCalledTimes(1)
  await screen.rerender(<CharacterSelectSettings aria-label="Options" />)
  await expect.element(button).toHaveAccessibleName("Options")
})

test.each<
  [string, React.ComponentProps<typeof CharacterSelectSettings>["children"]]
>([
  ["nothing", undefined],
  ["false", false],
  ["a list of nothing", [null, ""]],
  ["a function returning null", () => null],
])("the settings button draws its two gears when given %s", async (_, icon) => {
  const screen = await renderXiv(
    <CharacterSelectSettings>{icon}</CharacterSelectSettings>
  )
  const gears = screen.getByRole("button").element().querySelectorAll("svg")
  expect(gears).toHaveLength(2)
  expect([...gears].every((gear) => gear.clientWidth > 0)).toBe(true)
})

test("an icon of its own replaces the gears", async () => {
  const screen = await renderXiv(
    <CharacterSelectSettings>
      {({ disabled }) => (disabled ? "locked" : 0)}
    </CharacterSelectSettings>
  )
  const button = screen.getByRole("button")
  await expect.element(button).toHaveTextContent("0")
  expect(button.element().querySelector("svg")).toBeNull()
})

test("the World shows its data center and region, and leaves out empty ones", async () => {
  const world = (props: { region?: string; dataCenter?: string }) => (
    <CharacterSelectWorld world="Aegis" {...props} />
  )
  const screen = await renderXiv(
    world({ region: "Japan", dataCenter: "Elemental" })
  )
  for (const text of ["Aegis", "Japan", "[ Elemental ]"])
    await expect.element(screen.getByText(text, { exact: true })).toBeVisible()
  await screen.rerender(world({ dataCenter: "Elemental" }))
  await expect.element(screen.getByText("Japan")).not.toBeInTheDocument()
  await expect
    .element(screen.getByText("[ Elemental ]", { exact: true }))
    .toBeVisible()
  /* Without a data center there are no brackets, and no region on its own. */
  await screen.rerender(world({ region: "Japan", dataCenter: "" }))
  await expect.element(screen.getByText("Aegis")).toBeVisible()
  await expect.element(screen.getByText(/[[\]]|Japan/)).not.toBeInTheDocument()
})

test("only the selected character is the current one, with its detail in its name", async () => {
  const onClick = vi.fn()
  const screen = await renderXiv(
    <CharacterSelectList aria-label="Characters">
      <CharacterSelectCharacter selected detail="Lv. 90 Paladin">
        Final Fantasy
      </CharacterSelectCharacter>
      <CharacterSelectCharacter detail="" onClick={() => onClick("second")}>
        {({ disabled }) => (disabled ? "Locked" : "Meteor Survivor")}
      </CharacterSelectCharacter>
    </CharacterSelectList>
  )
  const list = screen.getByRole("group", { name: "Characters" })
  const current = list.getByRole("button", {
    name: "Final Fantasy Lv. 90 Paladin",
  })
  const other = list.getByRole("button", { name: "Meteor Survivor" })
  await expect.element(current).toHaveAttribute("aria-current", "true")
  await expect.element(other).not.toHaveAttribute("aria-current")
  const color = (name: string) =>
    getComputedStyle(list.getByText(name).element()).color
  expect(color("Final Fantasy")).not.toBe(color("Meteor Survivor"))

  await other.click()
  await userEvent.keyboard("{Enter}")
  await userEvent.keyboard(" ")
  expect(onClick.mock.calls).toEqual([["second"], ["second"], ["second"]])
})

test("disabled buttons ignore presses and are passed over", async () => {
  const onClick = vi.fn()
  const screen = await renderXiv(
    <>
      <CharacterSelectSettings disabled onClick={onClick} />
      <CharacterSelectCharacter disabled onClick={onClick}>
        Final Fantasy
      </CharacterSelectCharacter>
      <CharacterSelectIconButton
        aria-label="Character Settings"
        disabled
        onClick={onClick}
      />
      <CharacterSelectIconButton aria-label="Back Up" onClick={onClick} />
    </>
  )
  for (const button of screen.getByRole("button").all().slice(0, 3)) {
    await expect.element(button).toBeDisabled()
    await button.click({ force: true })
  }
  expect(onClick).not.toHaveBeenCalled()
  await userEvent.tab()
  await expect
    .element(screen.getByRole("button", { name: "Back Up" }))
    .toHaveFocus()
})

test("a character opens its subcommand menu and gets focus back", async () => {
  const onSelect = vi.fn()
  const screen = await renderXiv(
    <DropdownMenu>
      <DropdownMenuTrigger render={<CharacterSelectCharacter selected />}>
        Final Fantasy
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem onSelect={() => onSelect("delete")}>
          Delete Character
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
  const character = screen.getByRole("button", { name: "Final Fantasy" })
  const menu = page.getByRole("menu", { name: "Final Fantasy" })
  await expect.element(character).toHaveAttribute("aria-current", "true")
  await character.click()
  await expect.element(menu).toBeVisible()
  await userEvent.keyboard("{Escape}")
  await expect.element(menu).not.toBeInTheDocument()
  await expect.element(character).toHaveFocus()

  await userEvent.keyboard("{Enter}")
  await menu.getByRole("menuitem", { name: "Delete Character" }).click()
  await expect.element(menu).not.toBeInTheDocument()
  await expect.element(character).toHaveFocus()
  expect(onSelect.mock.calls).toEqual([["delete"]])
})

test("className as a string or a function reaches the buttons, which keep their look", async () => {
  type Name = React.ComponentProps<typeof CharacterSelectSettings>["className"]
  const buttons = (className?: Name) => (
    <TitleScreen>
      <CharacterSelectSettings className={className} />
      <CharacterSelectCharacter className={className}>
        Final Fantasy
      </CharacterSelectCharacter>
      <CharacterSelectIconButton
        className={className}
        aria-label="Character Settings"
      />
    </TitleScreen>
  )
  const screen = await renderXiv(buttons())
  const all = () => screen.getByRole("button").elements()
  const size = () =>
    all().map((button) => [button.clientWidth, button.clientHeight])
  const plain = size()
  await screen.rerender(buttons("mine"))
  for (const button of all()) expect(button).toHaveClass("mine")
  await screen.rerender(buttons(({ disabled }) => (disabled ? "off" : "on")))
  for (const button of all()) expect(button).toHaveClass("on")
  expect(size()).toEqual(plain)
})
