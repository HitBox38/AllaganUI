import { SwordIcon } from "lucide-react"
import { expect, test, vi } from "vitest"
import { page, userEvent } from "vitest/browser"

import {
  CrossHotbar,
  CrossHotbarCluster,
  CrossHotbarDivider,
  CrossHotbarSet,
  CrossHotbarSide,
  CrossHotbarSlot,
  Hotbar,
  HotbarCycle,
  HotbarLock,
  HotbarSlot,
  HotbarSlots,
  type HotbarLayout,
} from "@/registry/allagan/ui/hotbar"
import { renderXiv } from "@/tests/support/render"

const button = (name: string) => page.getByRole("button", { name, exact: true })

/* Presses each key in turn, and expects the focus on the button beside it. */
async function walk(steps: [key: string, name: string][]) {
  for (const [key, name] of steps) {
    await userEvent.keyboard(key)
    await expect.element(button(name)).toHaveFocus()
  }
}

type Props = React.ComponentProps<typeof Hotbar> & {
  use?: (name: string) => void
  onCycle?: (direction: "up" | "down") => void
}

/* Fire can be used, Teleport is unavailable, Return is off and the last slot is empty. */
function Bar({ use, onCycle, ...props }: Props) {
  return (
    <Hotbar aria-label="Hotbar 1" {...props}>
      <HotbarCycle onCycle={onCycle}>10</HotbarCycle>
      <HotbarSlots aria-label="Actions">
        <HotbarSlot
          aria-label="Fire"
          keybind="1"
          cost={800}
          onClick={() => use?.("Fire")}
        >
          <SwordIcon />
        </HotbarSlot>
        <HotbarSlot
          aria-label="Teleport"
          unavailable
          onClick={() => use?.("Teleport")}
        >
          <SwordIcon />
        </HotbarSlot>
        <HotbarSlot
          aria-label="Return"
          disabled
          onClick={() => use?.("Return")}
        >
          <SwordIcon />
        </HotbarSlot>
        <HotbarSlot aria-label="Empty slot" onClick={() => use?.("Empty")} />
      </HotbarSlots>
      <HotbarLock />
    </Hotbar>
  )
}

test("the bar is one tab stop; arrows, Home and End move along it and skip a disabled slot", async () => {
  await renderXiv(
    <>
      <Bar onCycle={() => {}} />
      <button>After</button>
    </>
  )
  await expect
    .element(page.getByRole("toolbar", { name: "Hotbar 1" }))
    .toBeVisible()
  await expect
    .element(page.getByRole("group", { name: "Actions" }))
    .toBeVisible()
  await userEvent.tab()
  await expect.element(button("Cycle hotbar up")).toHaveFocus()
  await walk([
    ["{ArrowRight}", "Cycle hotbar down"],
    ["{ArrowRight}", "Fire"],
    ["{ArrowRight}", "Teleport"],
    ["{ArrowRight}", "Empty slot"],
    ["{ArrowLeft}", "Teleport"],
    ["{End}", "Lock hotbar"],
    ["{Home}", "Cycle hotbar up"],
  ])
  await userEvent.tab()
  await expect.element(button("After")).toHaveFocus()
})

test("a click, Enter and Space use a slot, an empty one too, but not one that is off", async () => {
  const use = vi.fn()
  await renderXiv(<Bar use={use} />)
  await expect
    .element(button("Fire"))
    .toHaveAccessibleDescription("Key 1 800 MP")
  await button("Fire").click()
  await userEvent.keyboard("{Enter}")
  await userEvent.keyboard(" ")
  await button("Empty slot").click()
  const uses = [["Fire"], ["Fire"], ["Fire"], ["Empty"]]
  await expect.poll(() => use.mock.calls).toEqual(uses)

  await walk([["{ArrowLeft}", "Teleport"]])
  await expect.element(button("Teleport")).toHaveAttribute("aria-disabled")
  await userEvent.keyboard("{Enter} ")
  await button("Teleport").click({ force: true })
  await button("Return").click({ force: true })
  expect(use.mock.calls).toEqual(uses)
})

test("a disabled bar still takes the arrows, and ignores every press", async () => {
  const use = vi.fn()
  const onCycle = vi.fn()
  await renderXiv(<Bar disabled use={use} onCycle={onCycle} />)
  await userEvent.tab()
  await userEvent.keyboard("{Enter}")
  await walk([
    ["{ArrowRight}", "Cycle hotbar down"],
    ["{ArrowRight}", "Fire"],
  ])
  await userEvent.keyboard("{Enter} ")
  await walk([["{End}", "Lock hotbar"]])
  await userEvent.keyboard("{Enter} ")
  await button("Fire").click({ force: true })
  await button("Lock hotbar").click({ force: true })
  await expect
    .element(button("Lock hotbar"))
    .toHaveAttribute("aria-pressed", "false")
  expect(use).not.toHaveBeenCalled()
  expect(onCycle).not.toHaveBeenCalled()
})

test.each<[string, number, number, "horizontal" | "vertical"]>([
  ["12x1", 12, 1, "horizontal"],
  ["6x2", 6, 2, "horizontal"],
  ["4x3", 4, 3, "horizontal"],
  ["3x4", 3, 4, "vertical"],
  ["2x6", 2, 6, "vertical"],
  ["1x12", 1, 12, "vertical"],
  ["5x5, which the game lacks,", 12, 1, "horizontal"],
])(
  "layout %s draws %d columns and %d rows, and runs %s",
  async (layout, columns, rows, orientation) => {
    await renderXiv(
      <Hotbar aria-label="Bar" layout={layout as HotbarLayout}>
        <HotbarSlots>
          {Array.from({ length: 12 }, (_, index) => (
            <HotbarSlot key={index} aria-label={`Slot ${index + 1}`} />
          ))}
        </HotbarSlots>
      </Hotbar>
    )
    const boxes = page
      .getByRole("button")
      .elements()
      .map((slot) => slot.getBoundingClientRect())
    expect(new Set(boxes.map((box) => box.left)).size).toBe(columns)
    expect(new Set(boxes.map((box) => box.top)).size).toBe(rows)
    await expect
      .element(page.getByRole("toolbar"))
      .toHaveAttribute("aria-orientation", orientation)
    await userEvent.tab()
    await walk([
      [orientation === "vertical" ? "{ArrowDown}" : "{ArrowRight}", "Slot 2"],
    ])
  }
)

test("the cycle arrows say which way, and are off without onCycle", async () => {
  const onCycle = vi.fn()
  const screen = await renderXiv(<Bar onCycle={onCycle} />)
  await expect.element(page.getByText("10", { exact: true })).toBeVisible()
  await button("Cycle hotbar up").click()
  await button("Cycle hotbar down").click()
  await userEvent.keyboard("{Enter}")
  await expect
    .poll(() => onCycle.mock.calls)
    .toEqual([["up"], ["down"], ["down"]])
  await screen.rerender(<Bar />)
  for (const name of ["Cycle hotbar up", "Cycle hotbar down"])
    await expect.element(button(name)).toBeDisabled()
})

test("the padlock locks by click or key, tells you, and takes your own name", async () => {
  const onPressedChange = vi.fn()
  await renderXiv(
    <Hotbar aria-label="Bar">
      <HotbarLock onPressedChange={(pressed) => onPressedChange(pressed)} />
      <HotbarLock aria-label="Sperren" pressed />
    </Hotbar>
  )
  const lock = button("Lock hotbar")
  await expect.element(lock).toHaveAttribute("aria-pressed", "false")
  await lock.click()
  await expect.element(lock).toHaveAttribute("aria-pressed", "true")
  await userEvent.keyboard(" ")
  await expect.element(lock).toHaveAttribute("aria-pressed", "false")
  await userEvent.keyboard("{Enter}")
  await expect.element(lock).toHaveAttribute("aria-pressed", "true")
  expect(onPressedChange.mock.calls).toEqual([[true], [false], [true]])

  /* Controlled, it stays shut whatever is pressed. */
  await button("Sperren").click()
  await expect
    .element(button("Sperren"))
    .toHaveAttribute("aria-pressed", "true")
})

test("keyboard focus brings a slot that is partly out of sight fully into view", async () => {
  const onFocus = vi.fn()
  const screen = await renderXiv(
    <div className="w-[4.5rem] overflow-x-auto" data-testid="pan">
      <Hotbar aria-label="Bar" onFocus={() => onFocus()}>
        <HotbarSlots className="pt-0">
          <HotbarSlot aria-label="One" />
          <HotbarSlot aria-label="Two" />
        </HotbarSlots>
      </Hotbar>
    </div>
  )
  const pan = screen.getByTestId("pan").element()
  await userEvent.tab()
  await walk([["{ArrowRight}", "Two"]])
  const right = (element: Element) => element.getBoundingClientRect().right
  await expect
    .poll(() => right(button("Two").element()) - right(pan))
    .toBeLessThanOrEqual(0.5)
  expect(onFocus).toHaveBeenCalledTimes(2)
})

test("your own className and style join the bar's, as values or functions of its state", async () => {
  await renderXiv(
    <>
      <Hotbar aria-label="A" className="mine" style={{ opacity: 0.5 }} />
      <Hotbar
        aria-label="B"
        disabled
        className={({ disabled }) => (disabled ? "is-off" : "is-on")}
        style={({ disabled }) => ({ opacity: disabled ? 0.25 : 1 })}
      />
    </>
  )
  const a = page.getByRole("toolbar", { name: "A" })
  await expect.element(a).toHaveClass("mine", "inline-flex")
  await expect.element(a).toHaveStyle({ opacity: "0.5" })
  const b = page.getByRole("toolbar", { name: "B" })
  await expect.element(b).toHaveClass("is-off", "inline-flex")
  await expect.element(b).toHaveStyle({ opacity: "0.25" })
})

const POSITIONS = ["up", "left", "right", "down"] as const

function Cross({ use }: { use?: (name: string) => void }) {
  return (
    <CrossHotbar aria-label="Cross hotbar">
      {["L2", "R2"].map((side) => (
        <CrossHotbarSide key={side} label={side} aria-label={`${side} half`}>
          <CrossHotbarCluster>
            {POSITIONS.map((position) => (
              <CrossHotbarSlot
                key={position}
                position={position}
                aria-label={`${side} ${position}`}
                disabled={side === "L2" && position === "right"}
                unavailable={side === "L2" && position === "down"}
                onClick={() => use?.(`${side} ${position}`)}
              >
                <SwordIcon />
              </CrossHotbarSlot>
            ))}
          </CrossHotbarCluster>
        </CrossHotbarSide>
      ))}
    </CrossHotbar>
  )
}

test("a cross hotbar's four slots stand in a diamond", async () => {
  await renderXiv(<Cross />)
  const [up, left, right, down] = POSITIONS.map((position) =>
    button(`R2 ${position}`).element().getBoundingClientRect()
  )
  expect(up.left).toBe(down.left)
  expect(left.top).toBe(right.top)
  expect(up.top).toBeLessThan(left.top)
  expect(left.top).toBeLessThan(down.top)
  expect(left.left).toBeLessThan(up.left)
  expect(up.left).toBeLessThan(right.left)
})

test("arrows cross both halves of a cross hotbar, past what is off", async () => {
  const use = vi.fn()
  await renderXiv(<Cross use={use} />)
  const half = page.getByRole("group", { name: "L2 half" })
  await expect.element(half.getByText("L2")).toBeVisible()
  await userEvent.tab()
  await expect.element(button("L2 up")).toHaveFocus()
  await walk([
    ["{ArrowRight}", "L2 left"],
    ["{ArrowRight}", "L2 down"],
  ])
  await userEvent.keyboard("{Enter} ")
  await walk([["{ArrowRight}", "R2 up"]])
  await userEvent.keyboard("{Enter}")
  await button("L2 left").click()
  await expect.poll(() => use.mock.calls).toEqual([["R2 up"], ["L2 left"]])
})

test("a half's slots can be a function of its state", async () => {
  await renderXiv(
    <CrossHotbar aria-label="Cross hotbar">
      <CrossHotbarSide label="L2" disabled>
        {({ disabled }) => <p>{disabled ? "Sheathed" : "Drawn"}</p>}
      </CrossHotbarSide>
      <CrossHotbarDivider>
        <HotbarLock />
      </CrossHotbarDivider>
    </CrossHotbar>
  )
  await expect.element(page.getByText("Sheathed")).toBeVisible()
  await expect.element(page.getByText("L2")).toBeVisible()
  await expect.element(button("Lock hotbar")).toBeVisible()
})

test.each<
  [string, Partial<React.ComponentProps<typeof CrossHotbarSet>>, string, number]
>([
  ["Set and R1 unless told", {}, "Set2R1", 2],
  ["your own words", { children: "Kreuz", button: "RB" }, "Kreuz2RB", 2],
  ["a button called 0", { button: 0 }, "Set20", 2],
  ["no button", { button: null }, "Set2", 1],
  ["a blank button", { button: ["", false] }, "Set2", 1],
])("the set number shows %s", async (_, props, text, boxes) => {
  const { container } = await renderXiv(<CrossHotbarSet set={2} {...props} />)
  expect(container.textContent).toBe(text)
  /* The pill is a box of its own, so a blank one has to go with its text. */
  expect(container.querySelectorAll("[data-slot] > span")).toHaveLength(boxes)
})
