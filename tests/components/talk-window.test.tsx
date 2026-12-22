import { expect, test, vi } from "vitest"
import { page, userEvent } from "vitest/browser"

import {
  TalkChoices,
  TalkChoicesHeader,
  TalkChoicesItem,
  TalkChoicesList,
  TalkWindow,
  TalkWindowNext,
  TalkWindowSpeaker,
  TalkWindowText,
} from "@/registry/allagan/ui/talk-window"
import { renderXiv } from "@/tests/support/render"

/* The harness asks for reduced motion, so lines are shown whole. The site tests cover the typing. */

const next = page.getByRole("button", { name: "Next" })
const option = (name: string) => page.getByRole("option", { name })
const chosen = () =>
  page
    .getByRole("option", { selected: true })
    .elements()
    .map((element) => element.textContent)

test("with reduced motion the whole line is there at once, a single time", async () => {
  const { container } = await renderXiv(
    <TalkWindow>
      <TalkWindowSpeaker>Mother Miounne</TalkWindowSpeaker>
      <TalkWindowText>
        Welcome to <em>Gridania</em>, {1} and all!
      </TalkWindowText>
    </TalkWindow>
  )
  await expect
    .element(page.getByRole("heading", { name: "Mother Miounne" }))
    .toBeVisible()
  const line = page.getByRole("paragraph")
  await expect.element(line).toBeVisible()
  expect(line.element().textContent).toBe("Welcome to Gridania, 1 and all!")
  expect(line.element()).not.toHaveAttribute("data-typing")
  expect(container.querySelectorAll("em")).toHaveLength(1)
})

test("a new line is announced politely and replaces the old one", async () => {
  const talk = (line: string) => (
    <TalkWindow aria-label="Talk">
      <TalkWindowText>{line}</TalkWindowText>
    </TalkWindow>
  )
  const { rerender } = await renderXiv(talk("Welcome."))
  const box = page.getByRole("region", { name: "Talk" })
  await expect.element(box).toHaveAttribute("aria-live", "polite")
  await rerender(talk("Safe travels."))
  expect(box.element().textContent).toBe("Safe travels.")
})

test.each([
  ["null", null],
  ["false", false],
  ["an empty string", ""],
  ["a list of nothing", [null, false, ""]],
])("a speaker named %s has no name tab", async (_, name) => {
  const { container } = await renderXiv(
    <TalkWindowSpeaker>{name}</TalkWindowSpeaker>
  )
  expect(container).toBeEmptyDOMElement()
})

test("a click anywhere on the finished line reaches the window", async () => {
  const onClick = vi.fn()
  await renderXiv(
    <TalkWindow onClick={() => onClick()}>
      <TalkWindowText>Welcome.</TalkWindowText>
    </TalkWindow>
  )
  await page.getByText("Welcome.").click()
  expect(onClick).toHaveBeenCalledTimes(1)
})

test("Next is pressed by a click, Enter or Space, and not while disabled", async () => {
  const onClick = vi.fn()
  const talk = (disabled: boolean) => (
    <TalkWindow>
      <TalkWindowText>Welcome.</TalkWindowText>
      <TalkWindowNext disabled={disabled} onClick={() => onClick()} />
    </TalkWindow>
  )
  const { rerender } = await renderXiv(talk(false))
  await next.click()
  expect(onClick).toHaveBeenCalledTimes(1)
  await userEvent.keyboard("{Enter}")
  expect(onClick).toHaveBeenCalledTimes(2)
  await userEvent.keyboard(" ")
  expect(onClick).toHaveBeenCalledTimes(3)
  await rerender(talk(true))
  await expect.element(next).toBeDisabled()
  await next.click({ force: true })
  expect(onClick).toHaveBeenCalledTimes(3)
})

test("Next draws its triangle unless you give it a glyph that shows something", async () => {
  const { rerender } = await renderXiv(<TalkWindowNext>{""}</TalkWindowNext>)
  const triangle = () => next.element().querySelector("svg")
  await expect.element(next).toBeVisible()
  expect(triangle()).not.toBeNull()
  await rerender(<TalkWindowNext>{() => null}</TalkWindowNext>)
  expect(triangle()).not.toBeNull()
  await rerender(
    <TalkWindowNext disabled>
      {(state) => (state.disabled ? "wait" : "go")}
    </TalkWindowNext>
  )
  await expect.element(next).toHaveTextContent("wait")
  expect(triangle()).toBeNull()
})

type ListProps = {
  activation?: "automatic"
  value?: null
  defaultValue?: string
  disabled?: boolean
  onValueChange?: (value: string | null) => void
}

function Retainer(props: ListProps) {
  return (
    <TalkChoices>
      <TalkChoicesHeader>Retainer: Storm&apos;blood</TalkChoicesHeader>
      <TalkChoicesList aria-label="Select an option." {...props}>
        <TalkChoicesItem value="gil">Entrust gil.</TalkChoicesItem>
        <TalkChoicesItem value="history" disabled>
          View sale history.
        </TalkChoicesItem>
        <TalkChoicesItem value="glamour">Cast glamours.</TalkChoicesItem>
        <TalkChoicesItem value="quit">Quit.</TalkChoicesItem>
      </TalkChoicesList>
    </TalkChoices>
  )
}

test("arrow keys only move the cursor, past greyed options; Enter and Space choose", async () => {
  const onValueChange = vi.fn()
  await renderXiv(<Retainer onValueChange={(value) => onValueChange(value)} />)
  await expect
    .element(page.getByRole("listbox", { name: "Select an option." }))
    .toBeVisible()
  await userEvent.tab()
  await expect.element(option("Entrust gil.")).toHaveFocus()
  await userEvent.keyboard("{ArrowDown}")
  await expect.element(option("Cast glamours.")).toHaveFocus()
  expect(chosen()).toEqual([])
  expect(onValueChange).not.toHaveBeenCalled()
  await userEvent.keyboard("{Enter}")
  await expect.poll(chosen).toEqual(["Cast glamours."])
  await userEvent.keyboard("{End} ")
  await expect.poll(chosen).toEqual(["Quit."])
  await userEvent.keyboard("{Home}")
  await expect.element(option("Entrust gil.")).toHaveFocus()
  expect(onValueChange.mock.calls).toEqual([["glamour"], ["quit"]])
})

test("with value null every press answers and no row stays chosen", async () => {
  const onValueChange = vi.fn()
  await renderXiv(
    <Retainer value={null} onValueChange={(value) => onValueChange(value)} />
  )
  await option("Quit.").click()
  await option("Quit.").click()
  expect(onValueChange.mock.calls).toEqual([["quit"], ["quit"]])
  expect(chosen()).toEqual([])
})

test("with automatic activation the arrow keys choose as they move", async () => {
  await renderXiv(<Retainer activation="automatic" defaultValue="gil" />)
  await userEvent.tab()
  await userEvent.keyboard("{ArrowDown}")
  await expect.poll(chosen).toEqual(["Cast glamours."])
})

test("greyed options and a greyed list can't be chosen", async () => {
  const onValueChange = vi.fn()
  const { rerender } = await renderXiv(
    <Retainer onValueChange={onValueChange} />
  )
  await option("View sale history.").click({ force: true })
  await rerender(<Retainer disabled onValueChange={onValueChange} />)
  await option("Quit.").click({ force: true })
  expect(onValueChange).not.toHaveBeenCalled()
  expect(chosen()).toEqual([])
})
