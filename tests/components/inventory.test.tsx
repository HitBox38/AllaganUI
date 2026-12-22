import * as React from "react"
import { expect, onTestFinished, test, vi } from "vitest"
import { page, userEvent } from "vitest/browser"

import {
  Inventory,
  InventoryCategory,
  InventoryGrid,
  InventoryPanel,
  InventorySection,
  InventorySlot,
  InventoryTab,
  InventoryTabs,
  InventoryTabsList,
} from "@/registry/allagan/ui/inventory"
import { renderXiv } from "@/tests/support/render"

/* Nine slots, three to a row, named and valued by their number. */
const bag = (...locked: number[]) => ({
  "aria-label": "Bag",
  columns: 3,
  children: [1, 2, 3, 4, 5, 6, 7, 8, 9].map((number) => (
    <InventorySlot
      key={number}
      value={String(number)}
      aria-label={`Slot ${number}`}
      disabled={locked.includes(number)}
    />
  )),
})

const slot = (number: number) =>
  page.getByRole("option", { name: `Slot ${number}`, exact: true })
const chosen = () =>
  page
    .getByRole("option", { selected: true })
    .elements()
    .map((option) => Number(option.getAttribute("aria-label")!.slice(5)))

test("the window is titled Inventory and has a cross only when it can close", async () => {
  const onClose = vi.fn()
  const screen = await renderXiv(<Inventory onClose={onClose} />)
  await expect
    .element(screen.getByRole("heading", { name: "Inventory" }))
    .toBeVisible()
  await screen.getByRole("button", { name: "Close" }).click()
  expect(onClose).toHaveBeenCalledTimes(1)

  await screen.rerender(<Inventory title="Armoury Chest" />)
  await expect
    .element(screen.getByRole("heading", { name: "Armoury Chest" }))
    .toBeVisible()
  await expect.element(screen.getByRole("button")).not.toBeInTheDocument()
})

test("the bag tabs switch pages by click and arrow key, and a locked one stays shut", async () => {
  const onValueChange = vi.fn()
  const screen = await renderXiv(
    <InventoryTabs onValueChange={(value) => onValueChange(value)}>
      <InventoryTabsList aria-label="Bags">
        <InventoryTab value="1">1</InventoryTab>
        <InventoryTab value="2">2</InventoryTab>
        <InventoryTab value="crystals" disabled>
          Crystals
        </InventoryTab>
        <InventoryTab value="currency" shape="rounded">
          Currency
        </InventoryTab>
      </InventoryTabsList>
      <InventoryPanel value="1">Potions</InventoryPanel>
      <InventoryPanel value="2">Ethers</InventoryPanel>
      <InventoryPanel value="currency">Gil</InventoryPanel>
    </InventoryTabs>
  )
  await expect
    .element(screen.getByRole("tabpanel", { name: "1" }))
    .toHaveTextContent("Potions")
  await screen.getByRole("tab", { name: "2" }).click()
  await expect
    .element(screen.getByRole("tabpanel", { name: "2" }))
    .toHaveTextContent("Ethers")
  await userEvent.keyboard("{ArrowRight}")
  await expect
    .element(screen.getByRole("tab", { name: "Crystals" }))
    .toHaveAttribute("aria-selected", "false")
  await userEvent.keyboard("{ArrowRight}")
  await expect
    .element(screen.getByRole("tabpanel", { name: "Currency" }))
    .toHaveTextContent("Gil")
  expect(onValueChange.mock.calls).toEqual([["2"], ["currency"]])
})

test("a gear category shows its item count, also 0, and nothing for an empty one", async () => {
  const screen = await renderXiv(
    <InventoryTabs>
      <InventoryTabsList aria-label="Gear">
        <InventoryCategory value="body" count={12}>
          Body
        </InventoryCategory>
        <InventoryCategory value="head" count={0}>
          {({ selected }) => (selected ? "Open head" : "Head")}
        </InventoryCategory>
        <InventoryCategory value="legs" count="">
          Legs
        </InventoryCategory>
      </InventoryTabsList>
    </InventoryTabs>
  )
  const tabs = screen.getByRole("tab")
  await expect.element(tabs.nth(0)).toHaveTextContent("Body12")
  await expect.element(tabs.nth(1)).toHaveTextContent("Head0")
  await tabs.nth(1).click()
  await expect.element(tabs.nth(1)).toHaveTextContent("Open head0")
  expect(tabs.nth(2).element().childElementCount).toBe(0)
})

test("a section has a heading only when it has a title", async () => {
  const screen = await renderXiv(<InventorySection title="Body" />)
  const heading = screen.getByRole("heading")
  await expect.element(heading).toHaveTextContent("Body")
  await screen.rerender(<InventorySection title="" />)
  await expect.element(heading).not.toBeInTheDocument()
})

test("Left and Right walk the slots, Up and Down move a row and stop at the edges", async () => {
  const onValueChange = vi.fn()
  await renderXiv(
    <InventoryGrid {...bag()} onValueChange={(value) => onValueChange(value)} />
  )
  await userEvent.tab()
  await expect.element(slot(1)).toHaveFocus()
  await userEvent.keyboard("{ArrowRight}{ArrowDown}{ArrowDown}{ArrowDown}")
  await expect.element(slot(8)).toHaveFocus()
  await userEvent.keyboard("{ArrowLeft}{ArrowUp}{ArrowUp}{ArrowUp}")
  await expect.element(slot(1)).toHaveFocus()
  expect(onValueChange.mock.calls.flat()).toEqual([
    "2",
    "5",
    "8",
    "7",
    "4",
    "1",
  ])
  expect(chosen()).toEqual([1])
})

test("Up and Down pass over a slot that can't be used", async () => {
  await renderXiv(<InventoryGrid {...bag(5)} defaultValue="2" />)
  await userEvent.tab()
  await userEvent.keyboard("{ArrowDown}")
  await expect.element(slot(8)).toHaveFocus()
  await userEvent.keyboard("{ArrowUp}")
  await expect.element(slot(2)).toHaveFocus()
})

test.each([
  [4, 4],
  [2.7, 2],
  [0, 1],
  [-3, 1],
  [NaN, 5],
])(
  "%d columns draw %d a row, and Down moves as far",
  async (columns, count) => {
    const screen = await renderXiv(
      <InventoryGrid {...bag()} columns={columns} defaultValue="1" />
    )
    const tops = screen
      .getByRole("option")
      .elements()
      .map((option) => option.getBoundingClientRect().top)
    expect(tops.filter((top) => top === tops[0])).toHaveLength(count)
    await userEvent.tab()
    await userEvent.keyboard("{ArrowDown}")
    await expect.element(slot(1 + count)).toHaveFocus()
  }
)

test("with Ctrl or manual activation Down only moves, and Space chooses", async () => {
  const screen = await renderXiv(<InventoryGrid {...bag()} defaultValue="1" />)
  await userEvent.tab()
  await userEvent.keyboard("{Control>}{ArrowDown}{/Control}")
  await expect.element(slot(4)).toHaveFocus()
  expect(chosen()).toEqual([1])

  await screen.rerender(<InventoryGrid {...bag()} activation="manual" />)
  await userEvent.keyboard("{ArrowDown}")
  await expect.element(slot(7)).toHaveFocus()
  expect(chosen()).toEqual([1])
  await userEvent.keyboard(" ")
  await expect.poll(chosen).toEqual([7])
})

test("with virtualFocus the grid keeps focus and points at the slot", async () => {
  const screen = await renderXiv(
    <InventoryGrid {...bag()} virtualFocus defaultValue="2" />
  )
  const grid = screen.getByRole("listbox", { name: "Bag" })
  await userEvent.tab()
  await userEvent.keyboard("{ArrowDown}")
  await expect.element(slot(5)).toHaveAttribute("data-highlighted")
  await expect.element(grid).toHaveFocus()
  await expect
    .element(grid)
    .toHaveAttribute("aria-activedescendant", slot(5).element().id)
  expect(chosen()).toEqual([5])
})

test("a disabled grid can't be used", async () => {
  const onValueChange = vi.fn()
  const screen = await renderXiv(
    <>
      <InventoryGrid
        {...bag()}
        disabled
        defaultValue="1"
        onValueChange={onValueChange}
      />
      <button>Sort</button>
    </>
  )
  await slot(2).click({ force: true })
  await userEvent.keyboard("{ArrowDown}")
  expect(chosen()).toEqual([1])
  expect(onValueChange).not.toHaveBeenCalled()
  await userEvent.tab()
  await expect
    .element(screen.getByRole("button", { name: "Sort" }))
    .toHaveFocus()
})

test("a key the page has handled doesn't move the cursor", async () => {
  await renderXiv(
    <InventoryGrid {...bag()} onKeyDown={(event) => event.preventDefault()} />
  )
  await userEvent.tab()
  await userEvent.keyboard("{ArrowDown}")
  await expect.element(slot(1)).toHaveFocus()
})

test.each([
  ["ArrowDown", [5, 6, 7, 8]],
  ["ArrowUp", [2, 3, 4, 5]],
  ["ArrowRight", [5, 6]],
  ["ArrowLeft", [4, 5]],
  ["Home", [1, 2, 3, 4, 5]],
  ["End", [5, 6, 7, 8, 9]],
  ["PageDown", [5, 6, 7, 8, 9]],
  ["PageUp", [1, 2, 3, 4, 5]],
])("Shift and %s select the range from the last choice", async (key, range) => {
  const onValueChange = vi.fn()
  await renderXiv(
    <InventoryGrid {...bag()} multiple onValueChange={() => onValueChange()} />
  )
  await slot(5).click()
  await userEvent.keyboard(`{Shift>}{${key}}{/Shift}`)
  await expect.poll(chosen).toEqual(range)
  expect(onValueChange, "one change per key").toHaveBeenCalledTimes(2)
})

test("in a right-to-left page Shift and Left go forward", async () => {
  await renderXiv(<InventoryGrid {...bag()} multiple dir="rtl" />)
  await slot(5).click()
  await userEvent.keyboard("{Shift>}{ArrowLeft}{/Shift}")
  await expect.poll(chosen).toEqual([5, 6])
})

test("ranges skip locked slots, replace each other and keep earlier choices", async () => {
  await renderXiv(<InventoryGrid {...bag(6)} multiple />)
  await slot(1).click()
  await slot(5).click()
  await userEvent.keyboard("{Shift>}{ArrowDown}{/Shift}")
  await expect.poll(chosen).toEqual([1, 5, 7, 8])
  await userEvent.keyboard("{Shift>}{Home}{/Shift}")
  await expect.poll(chosen).toEqual([1, 2, 3, 4, 5])
  await userEvent.keyboard("{ArrowDown}{Shift>} {/Shift}")
  await expect.poll(chosen).toEqual([1, 4, 5])
})

/*
 * The grid reports the press as `list-navigation`, a reason UI SDK keeps for keys. In development that
 * logs a warning the first time, and with UI SDK's strict mode it throws before the range is selected.
 */
test("known bug: a Shift press selects a range, but UI SDK warns about it", async () => {
  globalThis.__UI_SDK_STRICT__ = false
  onTestFinished(() => {
    globalThis.__UI_SDK_STRICT__ = true
  })
  const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
  await renderXiv(<InventoryGrid {...bag(6)} multiple />)
  await slot(1).click()
  await slot(5).click()
  await slot(8).click({ modifiers: ["Shift"] })
  await expect.poll(chosen).toEqual([1, 5, 7, 8])
  await slot(4).click({ modifiers: ["Shift"] })
  await expect.poll(chosen).toEqual([1, 4, 5])
  expect(warn.mock.calls).toEqual([
    [
      expect.stringContaining(
        "reported `list-navigation` with a PointerEvent (`click`)"
      ),
    ],
  ])
})

test("with automatic activation a range replaces the choice, unless Ctrl is held", async () => {
  await renderXiv(<InventoryGrid {...bag()} multiple activation="automatic" />)
  await slot(1).click()
  await slot(5).click({ modifiers: ["ControlOrMeta"] })
  await userEvent.keyboard("{Control>}{Shift>}{ArrowRight}{/Shift}{/Control}")
  await expect.poll(chosen).toEqual([1, 5, 6])
  await userEvent.keyboard("{Shift>}{ArrowRight}{/Shift}")
  await expect.poll(chosen).toEqual([5, 6, 7])
  await userEvent.keyboard("{ArrowUp}")
  await expect.poll(chosen).toEqual([4])
})

test("a selection set from outside starts the next range afresh", async () => {
  function Controlled() {
    const [value, setValue] = React.useState<string[]>([])
    return (
      <>
        <InventoryGrid
          {...bag()}
          multiple
          value={value}
          onValueChange={(next) => setValue(next)}
        />
        <button onClick={() => setValue([])}>Clear</button>
      </>
    )
  }
  const screen = await renderXiv(<Controlled />)
  await slot(2).click()
  await expect.poll(chosen).toEqual([2])
  await screen.getByRole("button", { name: "Clear" }).click()
  await expect.poll(chosen).toEqual([])
  slot(5).element().focus()
  await userEvent.keyboard("{Shift>} {/Shift}")
  await expect.poll(chosen).toEqual([5])
})

const one = (item: React.ReactElement) => (
  <InventoryGrid aria-label="Bag">{item}</InventoryGrid>
)

test.each<[string, React.ComponentProps<typeof InventorySlot>["children"]]>([
  ["nothing", undefined],
  ["false", false],
  ["an empty string", ""],
  ["a list of nothing", [null, false, ""]],
  ["a function returning null", () => null],
])("a slot holding %s is empty, without count or HQ mark", async (_, item) => {
  const screen = await renderXiv(
    one(
      <InventorySlot value="1" aria-label="Slot" count={3} hq>
        {item}
      </InventorySlot>
    )
  )
  const option = screen.getByRole("option")
  await expect.element(option).toHaveAttribute("data-empty")
  await expect.element(option).toBeEmptyDOMElement()
  await expect.element(option).not.toHaveAttribute("aria-describedby")
})

test("a filled slot shows its count, and says it is high quality after its own description", async () => {
  const screen = await renderXiv(
    <>
      <p id="note">Bound</p>
      {one(
        <InventorySlot
          value="1"
          aria-label="Ether"
          aria-describedby="note"
          count={99}
          hq
        >
          {({ selected }) => (selected ? "chosen" : 0)}
        </InventorySlot>
      )}
    </>
  )
  const option = screen.getByRole("option", { name: "Ether" })
  await expect.element(option).not.toHaveAttribute("data-empty")
  await expect.element(option).toHaveAccessibleDescription("Bound High quality")
  await expect.element(option.getByText("99")).toBeVisible()
  await expect.element(option.getByText("0", { exact: true })).toBeVisible()
  await option.click()
  await expect.element(option.getByText("chosen")).toBeVisible()
})

test.each<[string, React.ComponentProps<typeof InventorySlot>["render"]]>([
  ["an element", <article key="" title="Mine" aria-describedby="note" />],
  ["a function", (props) => <article {...(props as object)} title="Mine" />],
])(
  "a slot rendered as %s stays an option and gives out its ref",
  async (_, render) => {
    const ref = React.createRef<HTMLDivElement>()
    const screen = await renderXiv(
      <>
        <p id="note">Bound</p>
        {one(
          <InventorySlot ref={ref} value="1" render={render} hq>
            Ether
          </InventorySlot>
        )}
      </>
    )
    const option = screen.getByRole("option")
    await expect.element(option).toHaveAttribute("title", "Mine")
    await expect.element(option).toHaveAccessibleDescription(/High quality$/)
    expect(option.element().tagName).toBe("ARTICLE")
    expect(ref.current).toBe(option.element())
    await screen.unmount()
    expect(ref.current).toBeNull()
  }
)
