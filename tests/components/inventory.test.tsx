import * as React from "react"
import { createListboxController } from "@ui-sdk/react/listbox"
import { expect, onTestFinished, test, vi } from "vitest"
import { page, userEvent } from "vitest/browser"

import {
  Inventory,
  InventoryCategory,
  InventoryEmpty,
  InventoryGrid,
  InventoryItemLabel,
  InventoryPanel,
  InventorySection,
  InventorySlot,
  InventoryTab,
  InventoryTabs,
  InventoryTabsList,
} from "@/registry/allagan/ui/inventory"
import { renderXiv } from "@/tests/support/render"

const slots = (count: number, locked: number[] = []) =>
  Array.from({ length: count }, (_, index) => index + 1).map((number) => (
    <InventorySlot
      key={number}
      value={String(number)}
      aria-label={`Slot ${number}`}
      disabled={locked.includes(number)}
    />
  ))
/* Nine slots, three to a row, named and valued by their number. */
const bag = (...locked: number[]) => ({
  "aria-label": "Bag",
  columns: 3,
  children: slots(9, locked),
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
  const width = (name: string) =>
    screen.getByRole("tab", { name }).element().getBoundingClientRect().width
  expect(width("Currency")).toBeGreaterThan(width("2"))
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
  const tab = (name: string) => screen.getByRole("tab", { name })
  await expect.element(tab("Body 12")).toBeVisible()
  await expect.element(tab("Legs")).toBeVisible()
  await tab("Head 0").click()
  await expect.element(tab("Open head 0")).toBeVisible()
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
  [undefined, 5],
  [4, 4],
  [2.7, 2],
  [0, 1],
  [-3, 1],
  [NaN, 5],
])(
  "%s columns draw %d a row, and Down moves as far",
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

test.each(["Control", "Meta"])(
  "with %s Up and Down only move",
  async (modifier) => {
    await renderXiv(<InventoryGrid {...bag()} defaultValue="1" />)
    await userEvent.tab()
    await userEvent.keyboard(`{${modifier}>}{ArrowDown}{ArrowDown}{ArrowUp}`)
    await expect.element(slot(4)).toHaveFocus()
    await userEvent.keyboard(`{/${modifier}}`)
    expect(chosen()).toEqual([1])
  }
)

test.each([" ", "{Enter}"])(
  "with manual activation Down only moves, and '%s' chooses",
  async (key) => {
    await renderXiv(
      <InventoryGrid {...bag()} activation="manual" defaultValue="1" />
    )
    await userEvent.tab()
    await userEvent.keyboard("{ArrowDown}")
    await expect.element(slot(4)).toHaveFocus()
    expect(chosen()).toEqual([1])
    await userEvent.keyboard(key)
    await expect.poll(chosen).toEqual([4])
  }
)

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

test.each([
  ["PageDown", 12, [12, 14, 15, 16, 17, 18, 19, 20, 21, 23, 24]],
  ["PageUp", 14, [3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 14]],
])(
  "Shift and %s take ten slots that can be used, or as many as there are",
  async (key, from, range) => {
    await renderXiv(
      <InventoryGrid aria-label="Bag" multiple>
        {slots(25, [13, 22])}
      </InventoryGrid>
    )
    await slot(from).click()
    await userEvent.keyboard(`{Shift>}{${key}}{/Shift}`)
    await expect.poll(chosen).toEqual(range)
  }
)

test.each([
  ["ArrowRight", 9],
  ["ArrowDown", 8],
  ["ArrowLeft", 1],
  ["ArrowUp", 2],
])("Shift and %s don't go past the end from slot %d", async (key, from) => {
  await renderXiv(<InventoryGrid {...bag()} multiple />)
  await slot(from).click()
  await userEvent.keyboard(`{Shift>}{${key}}{/Shift}`)
  await expect.element(slot(from)).toHaveFocus()
  expect(chosen()).toEqual([from])
})

test("in a grid for one choice Shift and Down just move", async () => {
  await renderXiv(<InventoryGrid {...bag()} defaultValue="2" />)
  await userEvent.tab()
  await userEvent.keyboard("{Shift>}{ArrowDown}{/Shift}")
  await expect.poll(chosen).toEqual([5])
})

test("Alt and Down are left to the browser, and a vertical grid to the list", async () => {
  const screen = await renderXiv(<InventoryGrid {...bag()} defaultValue="1" />)
  await userEvent.tab()
  await userEvent.keyboard("{Alt>}{ArrowDown}{/Alt}")
  expect(chosen()).toEqual([1])
  await screen.rerender(<InventoryGrid {...bag()} orientation="vertical" />)
  await userEvent.keyboard("{ArrowDown}")
  await expect.poll(chosen).toEqual([2])
})

test("without a slot chosen before it, a range starts at the cursor and keeps the choice", async () => {
  await renderXiv(<InventoryGrid {...bag()} multiple defaultValue={["9"]} />)
  await userEvent.tab()
  await userEvent.keyboard("{Home}{Shift>}{ArrowRight}{/Shift}")
  await expect.poll(chosen).toEqual([1, 2, 9])
})

test("a slot taken off starts the next range, unless it was the last one chosen", async () => {
  await renderXiv(<InventoryGrid {...bag()} multiple />)
  await slot(2).click()
  await slot(5).click()
  await slot(5).click()
  await expect.poll(chosen).toEqual([2])
  await userEvent.keyboard("{Shift>}{ArrowRight}{/Shift}")
  await expect.poll(chosen).toEqual([2, 5, 6])
  for (const number of [2, 6, 5]) await slot(number).click()
  await expect.poll(chosen).toEqual([])
  await userEvent.keyboard("{ArrowRight}{Shift>}{ArrowRight}{/Shift}")
  await expect.poll(chosen).toEqual([6, 7])
})

test("a Shift press between two slots chooses nothing", async () => {
  const screen = await renderXiv(
    <InventoryGrid {...bag()} multiple defaultValue={["5"]} />
  )
  await screen
    .getByRole("listbox", { name: "Bag" })
    .click({ modifiers: ["Shift"], position: { x: 44, y: 20 } })
  expect(chosen()).toEqual([5])
})

test("a press the page has handled selects no range, and Shift and Tab leave the grid", async () => {
  const screen = await renderXiv(
    <>
      <button>Sort</button>
      <InventoryGrid
        {...bag()}
        multiple
        defaultValue={["5"]}
        onClickCapture={(event) => event.preventDefault()}
      />
    </>
  )
  await slot(8).click({ modifiers: ["Shift"] })
  expect(chosen()).toEqual([5])
  slot(5).element().focus()
  await userEvent.keyboard("{Shift>}{Tab}{/Shift}")
  await expect
    .element(screen.getByRole("button", { name: "Sort" }))
    .toHaveFocus()
  expect(chosen()).toEqual([5])
})

test("a range that changes nothing isn't reported", async () => {
  const onValueChange = vi.fn()
  await renderXiv(
    <InventoryGrid {...bag()} multiple onValueChange={() => onValueChange()} />
  )
  await slot(5).click()
  await userEvent.keyboard("{Shift>} {/Shift}")
  expect(chosen()).toEqual([5])
  expect(onValueChange).toHaveBeenCalledTimes(1)
})

test("choosing everything keeps the start of the next range", async () => {
  await renderXiv(<InventoryGrid {...bag()} multiple />)
  await slot(3).click()
  await userEvent.keyboard("{Control>}a{/Control}")
  await expect.poll(chosen).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9])
  await userEvent.keyboard("{Shift>}{ArrowRight}{/Shift}")
  await expect.poll(chosen).toEqual([3, 4])
})

test("a choice you cancel isn't made, and the next one starts at the same slot", async () => {
  await renderXiv(
    <InventoryGrid
      {...bag()}
      multiple
      onValueChange={(value, details) => {
        if (value.includes("9")) details.cancel()
      }}
    />
  )
  await slot(5).click()
  await userEvent.keyboard("{Shift>}{End}{/Shift}")
  await expect.element(slot(9)).toHaveFocus()
  expect(chosen()).toEqual([5])
  await slot(9).click()
  expect(chosen()).toEqual([5])
  await userEvent.keyboard("{Shift>}{Home}{/Shift}")
  await expect.poll(chosen).toEqual([1, 2, 3, 4, 5])
})

test("a controller of your own sees and sets the choice, also for ranges", async () => {
  const controller = createListboxController<string, true>()
  await renderXiv(<InventoryGrid {...bag()} multiple controller={controller} />)
  await slot(4).click()
  await userEvent.keyboard("{Shift>}{ArrowRight}{/Shift}")
  await expect.poll(() => controller.getValue()).toEqual(["4", "5"])
  controller.setValue(["2"])
  await expect.poll(chosen).toEqual([2])
})

test("className and style, plain or a function, and ref reach the grid, which keeps its columns", async () => {
  const ref = React.createRef<HTMLDivElement>()
  const screen = await renderXiv(
    <InventoryGrid
      {...bag()}
      ref={ref}
      className="mine"
      style={{ opacity: 0.5 }}
    />
  )
  const grid = screen.getByRole("listbox", { name: "Bag" })
  const across = () =>
    slot(3).element().getBoundingClientRect().top ===
    slot(1).element().getBoundingClientRect().top
  await expect.element(grid).toHaveClass("mine")
  await expect.element(grid).toHaveStyle({ opacity: "0.5" })
  expect(ref.current).toBe(grid.element())
  expect(across()).toBe(true)
  await screen.rerender(
    <InventoryGrid
      {...bag()}
      className={({ disabled }) => (disabled ? "off" : "on")}
      style={({ disabled }) => ({ opacity: disabled ? 0.2 : 0.7 })}
    />
  )
  await expect.element(grid).toHaveClass("on")
  await expect.element(grid).toHaveStyle({ opacity: "0.7" })
  expect(across()).toBe(true)
})

test.each([
  ["ArrowLeft", "forward", [5, 6]],
  ["ArrowRight", "back", [4, 5]],
])("in a right-to-left page Shift and %s go %s", async (key, _, range) => {
  await renderXiv(<InventoryGrid {...bag()} multiple dir="rtl" />)
  await slot(5).click()
  await userEvent.keyboard(`{Shift>}{${key}}{/Shift}`)
  await expect.poll(chosen).toEqual(range)
})

test.each([" ", "{Enter}"])(
  "ranges, also with Shift and '%s', skip locked slots, replace each other and keep earlier choices",
  async (key) => {
    await renderXiv(<InventoryGrid {...bag(6)} multiple />)
    await slot(1).click()
    await slot(5).click()
    await userEvent.keyboard("{Shift>}{ArrowDown}{/Shift}")
    await expect.poll(chosen).toEqual([1, 5, 7, 8])
    await userEvent.keyboard("{Shift>}{Home}{/Shift}")
    await expect.poll(chosen).toEqual([1, 2, 3, 4, 5])
    await userEvent.keyboard(`{ArrowDown}{Shift>}${key}{/Shift}`)
    await expect.poll(chosen).toEqual([1, 4, 5])
  }
)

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

test.each(["Control", "Meta"])(
  "with automatic activation a range replaces the choice, unless %s is held",
  async (modifier) => {
    await renderXiv(
      <InventoryGrid {...bag()} multiple activation="automatic" />
    )
    await slot(1).click()
    await slot(5).click({ modifiers: ["ControlOrMeta"] })
    await userEvent.keyboard(
      `{${modifier}>}{Shift>}{ArrowRight}{/Shift}{/${modifier}}`
    )
    await expect.poll(chosen).toEqual([1, 5, 6])
    await userEvent.keyboard("{Shift>}{ArrowRight}{/Shift}")
    await expect.poll(chosen).toEqual([5, 6, 7])
    await userEvent.keyboard("{ArrowUp}")
    await expect.poll(chosen).toEqual([4])
    await userEvent.keyboard("{Shift>}{ArrowRight}{/Shift}")
    await expect.poll(chosen).toEqual([4, 5])
  }
)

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
  await userEvent.keyboard("{Shift>}{End}{Home}{/Shift}")
  await expect.poll(chosen).toEqual([1, 2])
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

test("a plain filled slot isn't high quality and has no count", async () => {
  const screen = await renderXiv(
    one(
      <InventorySlot value="1" aria-label="Ether" count="">
        <i>art</i>
      </InventorySlot>
    )
  )
  const option = screen.getByRole("option", { name: "Ether" })
  expect(option.element().textContent).toBe("art")
  await expect.element(option).toHaveAccessibleDescription("")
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

test("a high quality item has a light over its art", async () => {
  await renderXiv(
    <InventoryGrid aria-label="Bag">
      <InventorySlot value="1" aria-label="Slot 1">
        Ether
      </InventorySlot>
      <InventorySlot value="2" aria-label="Slot 2" hq>
        Ether
      </InventorySlot>
    </InventoryGrid>
  )
  const lights = (number: number) =>
    [...slot(number).element().querySelectorAll("*")]
      .map((part) => getComputedStyle(part).backgroundImage)
      .filter((image) => image.includes("radial-gradient"))
  expect(lights(1)).toHaveLength(0)
  expect(lights(2)).toHaveLength(1)
})

type SlotProps = React.ComponentProps<typeof InventorySlot>

test.each<[string, Omit<SlotProps, "value">, string]>([
  [
    "an element",
    { render: <article title="Mine" aria-describedby="note" /> },
    "Bound High quality",
  ],
  [
    "an element without a description",
    { render: <article title="Mine" />, "aria-describedby": "note" },
    "Bound High quality",
  ],
  [
    "a function",
    { render: (props) => <article {...(props as object)} title="Mine" /> },
    "High quality",
  ],
])(
  "a slot rendered as %s stays an option and gives out its ref",
  async (_, props, description) => {
    const ref = React.createRef<HTMLDivElement>()
    const screen = await renderXiv(
      <>
        <p id="note">Bound</p>
        {one(
          <InventorySlot {...props} ref={ref} value="1" hq>
            Ether
          </InventorySlot>
        )}
      </>
    )
    const option = screen.getByRole("option")
    await expect.element(option).toHaveAttribute("title", "Mine")
    await expect.element(option).toHaveAccessibleDescription(description)
    expect(option.element().tagName).toBe("ARTICLE")
    expect(ref.current).toBe(option.element())
    await screen.unmount()
    expect(ref.current).toBeNull()
  }
)

test("an empty page says so, and a label names the slot under the cursor", async () => {
  const screen = await renderXiv(
    <>
      <InventoryEmpty className="mine">No crystals.</InventoryEmpty>
      <InventoryItemLabel className="mine">Ether</InventoryItemLabel>
    </>
  )
  for (const text of ["No crystals.", "Ether"]) {
    await expect.element(screen.getByText(text)).toBeVisible()
    await expect.element(screen.getByText(text)).toHaveClass("mine")
  }
})

test("a slot runs your ref function, and its clean-up when it goes", async () => {
  const calls: unknown[] = []
  const elements = (ref: React.Ref<HTMLDivElement>) =>
    one(<InventorySlot value="1" ref={ref} />)
  const screen = await renderXiv(
    elements((element) => {
      calls.push(element)
    })
  )
  const option = screen.getByRole("option").element()
  expect(calls.at(-1)).toBe(option)
  const cleanUp = vi.fn()
  await screen.rerender(elements(() => cleanUp))
  expect(calls.at(-1)).toBeNull()
  cleanUp.mockClear()
  await screen.unmount()
  expect(cleanUp).toHaveBeenCalledTimes(1)
})
