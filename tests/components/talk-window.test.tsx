import * as React from "react"
import { afterEach, expect, test, vi } from "vitest"
import { cdp, page, userEvent } from "vitest/browser"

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

/* The harness asks for reduced motion; this lets a test allow it, so its lines type out. */
const allowMotion = (allowed = true) =>
  cdp().send("Emulation.setEmulatedMedia", {
    features: [
      {
        name: "prefers-reduced-motion",
        value: allowed ? "no-preference" : "reduce",
      },
    ],
  })

afterEach(() => allowMotion(false))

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

test("a speaker's name can be HTML of your own", async () => {
  await renderXiv(
    <TalkWindowSpeaker dangerouslySetInnerHTML={{ __html: "Alphinaud" }} />
  )
  await expect
    .element(page.getByRole("heading", { name: "Alphinaud" }))
    .toBeVisible()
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

/* The line's text, as drawn so far or as a screen reader gets it. */
function textOfLine(counts: (parent: Element) => boolean) {
  const line = page.getByRole("paragraph").element()
  const texts = document.createTreeWalker(line, NodeFilter.SHOW_TEXT)
  let text = ""
  while (texts.nextNode())
    if (counts(texts.currentNode.parentElement!))
      text += texts.currentNode.textContent
  return text
}
const drawn = () =>
  textOfLine((parent) =>
    parent.checkVisibility({ opacityProperty: true, visibilityProperty: true })
  )
const read = () => textOfLine((parent) => !parent.closest("[aria-hidden]"))

/* At 50 characters a second this types for longer than a test may take. */
const LONG = "Welcome to Gridania! ".repeat(50).trim()

type TalkProps = {
  children?: React.ReactNode
  onWindow?: () => void
  onNext?: () => void
}

function Talk({ children = LONG, onWindow, onNext }: TalkProps) {
  return (
    <TalkWindow onClick={() => onWindow?.()}>
      <TalkWindowText>{children}</TalkWindowText>
      <TalkWindowNext onClick={() => onNext?.()} />
    </TalkWindow>
  )
}

test.each<[string, React.ReactNode, string]>([
  ["a plain line", LONG, LONG],
  ["a line inside an element", <em key="em">{LONG}</em>, LONG],
  [
    "a line around other elements",
    <React.Fragment key="line">
      Hail!
      <br />
      {LONG} <strong>Farewell.</strong>
    </React.Fragment>,
    `Hail!${LONG} Farewell.`,
  ],
])(
  "%s types out, while screen readers get it whole and once",
  async (_, children, whole) => {
    await allowMotion()
    await renderXiv(<Talk>{children}</Talk>)
    await expect.poll(() => drawn().length).toBeGreaterThan(6)
    const early = drawn()
    expect(early.length).toBeLessThan(whole.length)
    expect(whole.slice(0, early.length)).toBe(early)
    expect(read()).toBe(whole)
    await expect.poll(() => drawn().length).toBeGreaterThan(early.length)
  }
)

test("a short line finishes by itself, and clicks reach the window again", async () => {
  await allowMotion()
  const onWindow = vi.fn()
  await renderXiv(
    <Talk onWindow={onWindow}>
      Hi, {null}
      <em>all {12}</em> of you!
    </Talk>
  )
  await expect.poll(drawn).toBe("Hi, all 12 of you!")
  await expect
    .element(page.getByRole("paragraph"))
    .not.toHaveAttribute("data-typing")
  expect(read()).toBe("Hi, all 12 of you!")
  await page.getByRole("paragraph").click()
  expect(onWindow).toHaveBeenCalledTimes(1)
})

test("a click on the window finishes a line that is typing, and only the next one reaches onClick", async () => {
  await allowMotion()
  const onWindow = vi.fn()
  await renderXiv(<Talk onWindow={onWindow} />)
  await expect.poll(() => drawn().length).toBeGreaterThan(0)
  await page.getByRole("paragraph").click()
  await expect.poll(drawn).toBe(LONG)
  expect(onWindow).not.toHaveBeenCalled()
  await page.getByRole("paragraph").click()
  expect(onWindow).toHaveBeenCalledTimes(1)
})

test("Next finishes a line that is typing, and only its next press goes on", async () => {
  await allowMotion()
  const onWindow = vi.fn()
  const onNext = vi.fn()
  await renderXiv(<Talk onWindow={onWindow} onNext={onNext} />)
  await userEvent.tab()
  await expect.element(next).toHaveFocus()
  const gem = () =>
    getComputedStyle(next.element().querySelector("svg")!).opacity
  expect(gem()).toBe("0")
  await userEvent.keyboard("{Enter}")
  await expect.poll(drawn).toBe(LONG)
  expect(gem()).toBe("1")
  expect(onNext).not.toHaveBeenCalled()
  expect(onWindow).not.toHaveBeenCalled()
  await userEvent.keyboard("{Enter}")
  expect(onNext).toHaveBeenCalledTimes(1)
})

test("an icon in the line waits for its turn", async () => {
  await allowMotion()
  await renderXiv(
    <Talk>
      {LONG}
      <svg data-testid="icon" width="8" height="8" />
    </Talk>
  )
  const icons = () =>
    page
      .getByTestId("icon")
      .elements()
      .filter((icon) =>
        icon.checkVisibility({
          opacityProperty: true,
          visibilityProperty: true,
        })
      ).length
  await expect.poll(() => drawn().length).toBeGreaterThan(0)
  expect(icons()).toBe(0)
  await page.getByRole("paragraph").click()
  await expect.poll(icons).toBe(1)
})

test("a new line types from its start; the same one again doesn't", async () => {
  await allowMotion()
  const talk = (line: string) => (
    <Talk>
      <em>{line}</em>
    </Talk>
  )
  const { rerender } = await renderXiv(talk(LONG))
  await page.getByRole("paragraph").click()
  await expect.poll(drawn).toBe(LONG)
  await rerender(talk(LONG))
  expect(drawn()).toBe(LONG)
  const other = `Farewell! ${LONG}`
  await rerender(talk(other))
  await expect.poll(() => drawn().length).toBeGreaterThan(0)
  const early = drawn()
  expect(early.length).toBeLessThan(other.length)
  expect(other.slice(0, early.length)).toBe(early)
})

test("a line that is typing is shown whole as soon as motion is reduced", async () => {
  await allowMotion()
  await renderXiv(<Talk />)
  await expect.poll(() => drawn().length).toBeGreaterThan(0)
  expect(drawn()).not.toBe(LONG)
  await allowMotion(false)
  await expect.poll(drawn).toBe(LONG)
})

test("Next draws its gem unless you give it a glyph that shows something", async () => {
  const { rerender } = await renderXiv(<TalkWindowNext>{""}</TalkWindowNext>)
  const gem = () => next.element().querySelector("svg")
  await expect.element(next).toBeVisible()
  expect(gem()).not.toBeNull()
  await rerender(<TalkWindowNext>{() => null}</TalkWindowNext>)
  expect(gem()).not.toBeNull()
  await rerender(
    <TalkWindowNext disabled>
      {(state) => (state.disabled ? "wait" : "go")}
    </TalkWindowNext>
  )
  await expect.element(next).toHaveTextContent("wait")
  expect(gem()).toBeNull()
})

test("variant changes the box an NPC speaks from to the dark one the game's own messages use", async () => {
  const { rerender } = await renderXiv(
    <TalkWindow aria-label="Dialogue">
      <TalkWindowText>Well met.</TalkWindowText>
    </TalkWindow>
  )
  const line = page.getByText("Well met.")
  await expect.element(line).toHaveStyle({ color: "rgb(47, 42, 37)" })
  await rerender(
    <TalkWindow aria-label="Dialogue" variant="system">
      <TalkWindowText>Well met.</TalkWindowText>
    </TalkWindow>
  )
  await expect.element(line).toHaveStyle({ color: "rgb(244, 244, 244)" })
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

test("className on Next, the list and an option can be a function of its state", async () => {
  const onClick = vi.fn()
  await renderXiv(
    <>
      <TalkWindowNext
        disabled={false}
        onClick={() => onClick()}
        className={({ disabled }) => (disabled ? "is-off" : "is-on")}
      />
      <TalkWindow>
        <TalkWindowNext aria-label="Skip" className="skip" />
      </TalkWindow>
      <TalkChoicesList aria-label="Answers" className={() => "list"}>
        <TalkChoicesItem
          value="yes"
          className={({ disabled }) => (disabled ? "is-off" : "is-on")}
        >
          Yes.
        </TalkChoicesItem>
        <TalkChoicesItem value="no" className="no">
          No.
        </TalkChoicesItem>
      </TalkChoicesList>
    </>
  )
  await expect.element(next).toHaveClass("is-on")
  await expect
    .element(page.getByRole("button", { name: "Skip" }))
    .toHaveClass("skip")
  await expect.element(page.getByRole("listbox")).toHaveClass("list")
  await expect.element(option("Yes.")).toHaveClass("is-on")
  await expect.element(option("No.")).toHaveClass("no")
  /* Next works outside a talk window too. */
  await next.click()
  expect(onClick).toHaveBeenCalledTimes(1)
})
