import * as React from "react"
import { expect, test, vi } from "vitest"
import { userEvent } from "vitest/browser"

import { Slider, SliderValue } from "@/registry/allagan/ui/slider"
import { renderXiv } from "@/tests/support/render"

type SliderProps = React.ComponentProps<typeof Slider>

/* What each thumb reads, first to last. */
const readings = (container: Element) =>
  [...container.querySelectorAll<HTMLInputElement>("input[type=range]")].map(
    (thumb) => thumb.valueAsNumber
  )

test.each([
  ["{ArrowRight}", 51],
  ["{ArrowUp}", 51],
  ["{ArrowLeft}", 49],
  ["{ArrowDown}", 49],
  ["{PageUp}", 60],
  ["{PageDown}", 40],
  ["{Home}", 0],
  ["{End}", 100],
])("%s moves the thumb from 50 to %d", async (key, value) => {
  const onValueChange = vi.fn()
  const { container } = await renderXiv(
    <Slider
      aria-label="Master Volume"
      defaultValue={50}
      onValueChange={(next) => onValueChange(next)}
    >
      <SliderValue />
    </Slider>
  )
  await userEvent.tab()
  await userEvent.keyboard(key)
  await expect.poll(() => readings(container)).toEqual([value])
  await expect
    .element(container.querySelector("output"))
    .toHaveTextContent(String(value))
  expect(onValueChange.mock.calls).toEqual([[value]])
})

test("a press on the channel moves the thumb there", async () => {
  const onValueChange = vi.fn()
  const screen = await renderXiv(
    <Slider
      aria-label="Master Volume"
      className="data-horizontal:w-52"
      data-testid="slider"
      onValueChange={(next) => onValueChange(next)}
    />
  )
  await screen.getByTestId("slider").click()
  await expect
    .poll(() => readings(screen.container)[0])
    .toBeGreaterThanOrEqual(49)
  expect(readings(screen.container)[0]).toBeLessThanOrEqual(51)
  expect(onValueChange.mock.calls).toEqual([readings(screen.container)])
})

test.each([
  ["empty", [0]],
  ["part full", [25]],
  ["full", [100]],
  ["a range", [30, 80]],
])(
  "%s: the fill runs up to the ball, which stays on the slider",
  async (_, value) => {
    const { container } = await renderXiv(
      <Slider
        aria-label="Zoom"
        style={{ width: 200 }}
        defaultValue={value}
        data-testid="slider"
      />
    )
    /* The fill and the balls have no role of their own. */
    const [root, fill, ...balls] = [
      "[data-testid=slider]",
      "[data-slot=slider-indicator]",
      "[data-slot=slider-thumb]",
    ].flatMap((part) =>
      [...container.querySelectorAll(part)].map((element) =>
        element.getBoundingClientRect()
      )
    )
    expect(balls).toHaveLength(value.length)
    for (const [index, ball] of balls.entries()) {
      /* A ball travels the slider's length less its own. */
      const travel = root.width - ball.width
      expect(ball.left - root.left).toBeCloseTo(
        (travel * value[index]) / 100,
        -1
      )
    }
    const last = balls.at(-1)!
    expect(fill.right).toBeGreaterThan(last.left - 1)
    expect(fill.right).toBeLessThan(last.right + 1)
    expect(fill.left).toBeLessThan(balls[0].right + 1)
  }
)

test("a range moves one end at a time and reports both", async () => {
  const onValueChange = vi.fn()
  const screen = await renderXiv(
    <Slider
      aria-label="Price"
      defaultValue={[20, 80]}
      onValueChange={(next) => onValueChange(next)}
    >
      <SliderValue />
    </Slider>
  )
  await userEvent.tab()
  await userEvent.keyboard("{ArrowRight}")
  await userEvent.tab()
  await userEvent.keyboard("{ArrowLeft}")
  await expect.element(screen.getByRole("status")).toHaveTextContent("21 – 79")
  expect(onValueChange.mock.calls).toEqual([[[21, 80]], [[21, 79]]])
})

test("a controlled slider shows its value, not the default, whatever is pressed", async () => {
  const slider = (value: number) => (
    <Slider aria-label="Volume" value={value} defaultValue={10} />
  )
  const screen = await renderXiv(slider(45))
  await userEvent.tab()
  await userEvent.keyboard("{ArrowRight}")
  expect(readings(screen.container)).toEqual([45])
  await screen.rerender(slider(70))
  await expect.poll(() => readings(screen.container)).toEqual([70])
})

test("a disabled slider can't be moved or focused, a read-only one only focused", async () => {
  const onValueChange = vi.fn()
  const screen = await renderXiv(
    <>
      <Slider
        aria-label="Locked"
        data-testid="locked"
        defaultValue={10}
        disabled
        onValueChange={onValueChange}
      />
      <Slider
        aria-label="Shown"
        defaultValue={20}
        readOnly
        onValueChange={onValueChange}
      />
    </>
  )
  await expect
    .element(screen.getByRole("slider", { name: "Locked" }))
    .toBeDisabled()
  await screen.getByTestId("locked").click({ force: true })
  await userEvent.tab()
  await expect
    .element(screen.getByRole("slider", { name: "Shown" }))
    .toHaveFocus()
  await userEvent.keyboard("{ArrowRight}")
  expect(readings(screen.container)).toEqual([10, 20])
  expect(onValueChange).not.toHaveBeenCalled()
})

test.each<[string, SliderProps, number[]]>([
  ["no value", {}, [0]],
  ["no value and a min", { min: 5 }, [5]],
  ["a null value", { value: null as never, defaultValue: 30 }, [30]],
  ["zero", { value: 0, defaultValue: 30 }, [0]],
  ["a value past max", { value: 150 }, [100]],
  ["a default below min", { defaultValue: -5, min: 1 }, [1]],
  ["a value that isn't a number", { value: NaN, min: 1 }, [1]],
  ["no values", { value: [] }, [0]],
  ["a list of one", { value: [45] }, [45]],
  ["a range with a bad end", { defaultValue: [Infinity, 150] }, [0, 100]],
  ["a min that isn't a number", { value: -5, min: NaN }, [0]],
  ["a max that isn't a number", { value: 150, min: 10, max: NaN }, [110]],
  ["a max below min", { value: 20, min: 10, max: 5 }, [10]],
])("%s starts inside the limits", async (_, props, values) => {
  const { container } = await renderXiv(<Slider aria-label="Zoom" {...props} />)
  expect(readings(container)).toEqual(values)
})

test("one thumb takes the slider's name and description, and there is no named group", async () => {
  const screen = await renderXiv(
    <>
      <span id="volume">Master Volume</span>
      <span id="hint">All sounds</span>
      <Slider aria-label="Zoom" defaultValue={1} />
      <Slider
        aria-labelledby="volume"
        aria-describedby="hint"
        defaultValue={[2]}
      />
    </>
  )
  const thumb = screen.getByRole("slider", { name: "Master Volume" })
  await expect.element(thumb).toHaveValue("2")
  await expect.element(thumb).toHaveAccessibleDescription("All sounds")
  await expect
    .element(screen.getByRole("slider", { name: "Zoom" }))
    .toHaveValue("1")
  expect(screen.getByRole("group", { name: "Zoom" }).query()).toBeNull()
  expect(
    screen.getByRole("group", { name: "Master Volume" }).query()
  ).toBeNull()
})

test.each<[string, SliderProps, string[]]>([
  ["its label", { "aria-label": "Price" }, ["Price Minimum", "Price Maximum"]],
  [
    "the text it points to",
    { "aria-labelledby": "level" },
    ["Item Level Minimum", "Item Level Maximum"],
  ],
  ["nothing", {}, ["Minimum", "Maximum"]],
  [
    "names of your own",
    { "aria-label": "Price", thumbLabels: ["From", "To"] },
    ["From", "To"],
  ],
  [
    "one name of your own",
    { "aria-label": "Price", thumbLabels: ["From"] },
    ["From", "Price Maximum"],
  ],
])("a range's ends are named from %s", async (_, props, names) => {
  const screen = await renderXiv(
    <>
      <span id="level">Item Level</span>
      <span id="hint">In gil</span>
      <Slider defaultValue={[20, 80]} aria-describedby="hint" {...props} />
    </>
  )
  const thumbs = screen.getByRole("slider")
  await expect.element(thumbs.first()).toHaveAccessibleName(names[0])
  await expect.element(thumbs.last()).toHaveAccessibleName(names[1])
  await expect.element(thumbs.first()).toHaveAccessibleDescription("In gil")
  await expect.element(thumbs.last()).toHaveAccessibleDescription("In gil")
})

test("a range's label names the group, and thumbs between the ends are numbered", async () => {
  const screen = await renderXiv(
    <>
      <span id="level">Item Level</span>
      <Slider aria-label="Price" defaultValue={[20, 50, 80]} />
      <Slider aria-labelledby="level" defaultValue={[20, 80]} />
    </>
  )
  for (const name of ["Price", "Item Level"])
    await expect.element(screen.getByRole("group", { name })).toBeVisible()
  await expect
    .element(screen.getByRole("slider", { name: "Price Value 2" }))
    .toHaveValue("50")
})

test("format words the value for the eye and the ear, or only the ear", async () => {
  const slider = (children: React.ReactNode) => (
    <Slider
      aria-label="Distance"
      defaultValue={45}
      format={{ style: "unit", unit: "meter", unitDisplay: "long" }}
      /* Not a prop in the types; a fixed text would go stale. */
      {...{ "aria-valuetext": "far" }}
    >
      {children}
    </Slider>
  )
  const screen = await renderXiv(slider(<SliderValue />))
  const thumb = screen.getByRole("slider")
  const value = screen.getByRole("status")
  await expect.element(thumb).toHaveAttribute("aria-valuetext", "45 meters")
  await expect.element(value).toHaveTextContent("45 meters")
  expect(screen.container.querySelector("[aria-valuetext=far]")).toBeNull()

  await screen.rerender(
    slider(<SliderValue>{(state) => state.value}</SliderValue>)
  )
  await expect.poll(() => value.element().textContent).toBe("45")
  await expect.element(thumb).toHaveAttribute("aria-valuetext", "45 meters")
})

test("children from the state sit beside the thumb, not in its place", async () => {
  const screen = await renderXiv(
    <Slider aria-label="Volume" defaultValue={0}>
      {({ value }) => (value === 0 ? "Muted" : "On")}
    </Slider>
  )
  await expect.element(screen.getByText("Muted")).toBeVisible()
  await userEvent.tab()
  await userEvent.keyboard("{ArrowRight}")
  await expect.element(screen.getByText("On")).toBeVisible()
  await expect.element(screen.getByRole("slider")).toHaveValue("1")
})

test("className as a string or a function, ref and other props reach both parts", async () => {
  const ref = React.createRef<HTMLDivElement>()
  const screen = await renderXiv(
    <Slider
      ref={ref}
      aria-label="Volume"
      data-testid="slider"
      className="mine"
      disabled
    >
      <SliderValue
        className={({ disabled }) => (disabled ? "is-off" : "is-on")}
      />
    </Slider>
  )
  const root = screen.getByTestId("slider")
  await expect.element(root).toHaveClass("mine")
  expect(ref.current).toBe(root.element())
  await expect.element(screen.getByRole("status")).toHaveClass("is-off")
})
