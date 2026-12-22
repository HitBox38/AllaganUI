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
  HotbarNumber,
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

test.each<[string | undefined, number, number, "horizontal" | "vertical"]>([
  [undefined, 12, 1, "horizontal"],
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

/* Whether a drawing paints a point, given as a share of its width and height. */
function paints(drawing: Element, x: number, y: number) {
  const { left, top, width, height } = drawing.getBoundingClientRect()
  const hit = document.elementFromPoint(left + width * x, top + height * y)
  return hit !== drawing && drawing.contains(hit)
}

test("an arrow points up over the number, and one points down under it", async () => {
  await renderXiv(<Bar onCycle={() => {}} />)
  const [up, number, down] = [
    button("Cycle hotbar up"),
    page.getByText("10", { exact: true }),
    button("Cycle hotbar down"),
  ].map((part) => part.element())
  const top = (part: Element) => part.getBoundingClientRect().top
  expect(top(up)).toBeLessThan(top(number))
  expect(top(number)).toBeLessThan(top(down))
  /* An arrow is open at the middle of the side it points away from. */
  const open = (part: Element) => {
    const drawing = part.querySelector("svg")!
    return {
      top: !paints(drawing, 0.5, 0.05),
      bottom: !paints(drawing, 0.5, 0.95),
    }
  }
  expect(open(up)).toEqual({ top: false, bottom: true })
  expect(open(down)).toEqual({ top: true, bottom: false })
})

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
  /* The shackle's top is always there; open, its left leg stands clear of the body. */
  const shackle = () => {
    const drawing = lock.element().querySelector("svg")!
    return {
      top: paints(drawing, 0.5, 0.6 / 18),
      leg: paints(drawing, 3.4 / 14, 6 / 18),
    }
  }
  await expect.element(lock).toHaveAttribute("aria-pressed", "false")
  expect(shackle()).toEqual({ top: true, leg: false })
  await lock.click()
  await expect.element(lock).toHaveAttribute("aria-pressed", "true")
  expect(shackle()).toEqual({ top: true, leg: true })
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

test.each([
  ["hotbar", Hotbar, HotbarSlot],
  [
    "cross hotbar",
    CrossHotbar,
    (props: React.ComponentProps<typeof HotbarSlot>) => (
      <CrossHotbarSlot position="up" className="relative left-0" {...props} />
    ),
  ],
])(
  "on a %s keyboard focus brings a slot fully into view, and pointer focus moves nothing",
  async (_, Root, Slot) => {
    const onFocus = vi.fn()
    const screen = await renderXiv(
      <div className="w-[4.5rem] overflow-x-auto" data-testid="pan">
        <Root aria-label="Bar" onFocus={() => onFocus()}>
          <div className="flex gap-1">
            <Slot aria-label="One" />
            <Slot aria-label="Two" />
          </div>
        </Root>
      </div>
    )
    const pan = screen.getByTestId("pan").element()
    const two = button("Two").element()
    const hidden = () =>
      two.getBoundingClientRect().right - pan.getBoundingClientRect().right
    await button("One").click()
    two.focus({ preventScroll: true })
    await expect.element(button("Two")).toHaveFocus()
    expect(pan.scrollLeft).toBe(0)
    expect(hidden()).toBeGreaterThan(1)

    await userEvent.keyboard("{ArrowLeft}")
    await expect.element(button("One")).toHaveFocus()
    await walk([["{ArrowRight}", "Two"]])
    await expect.poll(hidden).toBeLessThanOrEqual(0.5)
    expect(onFocus).toHaveBeenCalledTimes(4)
  }
)

test("a slot is large unless you say otherwise", async () => {
  await renderXiv(
    <Hotbar aria-label="Bar">
      <HotbarSlot aria-label="Plain" />
      <HotbarSlot aria-label="Large" size="lg" />
      <HotbarSlot aria-label="Small" size="sm" />
    </Hotbar>
  )
  const width = (name: string) =>
    button(name).element().getBoundingClientRect().width
  expect(width("Plain")).toBe(width("Large"))
  expect(width("Small")).toBeLessThan(width("Large"))
})

test("className and other props reach every part of both bars", async () => {
  const part = (name: string) => ({ "data-testid": name, className: name })
  await renderXiv(
    <>
      <Hotbar aria-label="Bar">
        <HotbarCycle {...part("cycle")}>1</HotbarCycle>
        <HotbarNumber {...part("number")}>2</HotbarNumber>
        <HotbarSlots {...part("slots")}>
          <HotbarSlot {...part("slot")} />
        </HotbarSlots>
        <HotbarLock {...part("lock")} />
      </Hotbar>
      <CrossHotbar aria-label="Cross" {...part("cross")}>
        <CrossHotbarSide label="L2" {...part("side")}>
          <CrossHotbarCluster {...part("cluster")}>
            <CrossHotbarSlot position="up" {...part("cross-slot")} />
          </CrossHotbarCluster>
        </CrossHotbarSide>
        <CrossHotbarDivider {...part("divider")} />
        <CrossHotbarSet set={2} {...part("set")} />
      </CrossHotbar>
    </>
  )
  for (const name of [
    "cycle",
    "number",
    "slots",
    "slot",
    "lock",
    "cross",
    "side",
    "cluster",
    "cross-slot",
    "divider",
    "set",
  ])
    await expect.element(page.getByTestId(name)).toHaveClass(name)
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
  await expect.element(a).toHaveClass("mine")
  await expect.element(a).toHaveStyle({ opacity: "0.5" })
  const b = page.getByRole("toolbar", { name: "B" })
  await expect.element(b).toHaveClass("is-off")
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
  /* The half's own name says it already. */
  await expect
    .element(half.getByText("L2"))
    .toHaveAttribute("aria-hidden", "true")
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
  [string, Partial<React.ComponentProps<typeof CrossHotbarSet>>, string, string]
>([
  ["Set and R1 unless told", {}, "Set", "R1"],
  ["your own words", { children: "Kreuz", button: "RB" }, "Kreuz", "RB"],
  ["a button called 0", { button: 0 }, "Set", "0"],
])("the set number shows %s", async (_, props, label, pill) => {
  const screen = await renderXiv(<CrossHotbarSet set={2} {...props} />)
  for (const text of [label, "2", pill])
    await expect.element(screen.getByText(text, { exact: true })).toBeVisible()
})

test.each<[string, React.ReactNode]>([
  ["no button", null],
  ["a blank button", ["", false]],
])("the set number with %s draws no pill", async (_, blank) => {
  const set = (pill?: React.ReactNode) => (
    <CrossHotbarSet set={2} button={pill} />
  )
  const { container, rerender } = await renderXiv(set())
  /* The pill is for the eye only. */
  const pill = () => container.querySelector("[aria-hidden=true]")
  expect(pill()).toBeVisible()
  await rerender(set(blank))
  expect(pill()).toBeNull()
})
