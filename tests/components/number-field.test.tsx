import * as React from "react"
import { expect, test, vi } from "vitest"
import { userEvent } from "vitest/browser"

import {
  NumberField,
  NumberFieldDecrement,
  NumberFieldGroup,
  NumberFieldIncrement,
  NumberFieldInput,
  NumberFieldScrubArea,
} from "@/registry/allagan/ui/number-field"
import { renderXiv } from "@/tests/support/render"

function Level(props: React.ComponentProps<typeof NumberField>) {
  return (
    <NumberField min={1} max={100} {...props}>
      <NumberFieldScrubArea>Lv.</NumberFieldScrubArea>
      <NumberFieldGroup>
        <NumberFieldInput aria-label="Level" />
        <NumberFieldIncrement />
        <NumberFieldDecrement />
      </NumberFieldGroup>
    </NumberField>
  )
}

async function renderLevel(props: React.ComponentProps<typeof NumberField>) {
  const screen = await renderXiv(<Level {...props} />)
  return {
    screen,
    field: screen.getByLabelText("Level"),
    increase: screen.getByRole("button", { name: "Increase" }),
    decrease: screen.getByRole("button", { name: "Decrease" }),
  }
}

/* The field takes focus back a frame after a press. */
const nextFrame = () => new Promise(requestAnimationFrame)

test("the + and − buttons step the value and report each step", async () => {
  const onValueChange = vi.fn()
  const { field, increase, decrease } = await renderLevel({
    defaultValue: 50,
    onValueChange: (value, { reason }) => onValueChange(value, reason),
  })
  await increase.click()
  await expect.element(field).toHaveValue("51")
  await decrease.click()
  await decrease.click()
  await expect.element(field).toHaveValue("49")
  expect(onValueChange.mock.calls).toEqual([
    [51, "increment-press"],
    [50, "decrement-press"],
    [49, "decrement-press"],
  ])
})

test.each([
  ["{ArrowUp}", "51"],
  ["{ArrowDown}", "49"],
  ["{PageUp}", "60"],
  ["{PageDown}", "40"],
  ["{Shift>}{ArrowUp}{/Shift}", "60"],
])("%s in the field turns 50 into %s", async (keys, value) => {
  const { field } = await renderLevel({ defaultValue: 50 })
  await field.click()
  await userEvent.keyboard(keys)
  await expect.element(field).toHaveValue(value)
})

test("a typed number is kept inside the limits, and an empty field is null", async () => {
  const onValueCommit = vi.fn()
  const { field } = await renderLevel({
    defaultValue: 50,
    onValueCommit: (value) => onValueCommit(value),
  })
  await field.fill("250")
  await userEvent.keyboard("{Enter}")
  await expect.element(field).toHaveValue("100")
  await field.fill("")
  await userEvent.tab()
  await expect.element(field).toHaveValue("")
  expect(onValueCommit.mock.calls).toEqual([[100], [null]])
})

/* Mouse presses put focus in the field anyway; a screen reader's or a key's leave it on the button. */
test.each([
  ["Increase", 99, "100", "{ArrowDown}", "99"],
  ["Decrease", 2, "1", "{ArrowUp}", "2"],
])(
  "%s, pressed from the keyboard up to the limit, is disabled and hands focus to the field",
  async (name, defaultValue, limit, wayBack, value) => {
    const { screen, field } = await renderLevel({ defaultValue })
    const button = screen.getByRole("button", { name })
    button.element().focus()
    await userEvent.keyboard("{Enter}")
    await expect.element(field).toHaveValue(limit)
    await expect.element(button).toBeDisabled()
    await expect.element(field).toHaveFocus()

    await userEvent.keyboard(wayBack)
    await expect.element(field).toHaveValue(value)
    await expect.element(button).toBeEnabled()
  }
)

test("focus stays on a button short of the limit, and where the app moves it at the limit", async () => {
  const next = React.createRef<HTMLInputElement>()
  const screen = await renderXiv(
    <>
      <Level
        defaultValue={98}
        onValueChange={(value) => value === 100 && next.current?.focus()}
      />
      <input ref={next} aria-label="Next" />
    </>
  )
  const field = screen.getByLabelText("Level")
  const increase = screen.getByRole("button", { name: "Increase" })

  increase.element().focus()
  await userEvent.keyboard("{Enter}")
  await expect.element(field).toHaveValue("99")
  await nextFrame()
  await expect.element(increase).toHaveFocus()

  await userEvent.keyboard("{Enter}")
  await expect.element(field).toHaveValue("100")
  await nextFrame()
  await expect.element(screen.getByLabelText("Next")).toHaveFocus()
})

test("dragging the label sideways changes the value and leaves focus alone", async () => {
  const reasons = new Set<string>()
  const { screen, field } = await renderLevel({
    defaultValue: 50,
    onValueChange: (_, { reason }) => reasons.add(reason),
  })
  await screen.getByText("Lv.").dropTo(field)
  await expect
    .poll(() => Number((field.element() as HTMLInputElement).value))
    .toBeGreaterThan(50)
  expect([...reasons]).toEqual(["scrub"])
  await nextFrame()
  await expect.element(document.body).toHaveFocus()
})

test("a controlled field shows its prop, whatever is pressed", async () => {
  const { screen, field, increase } = await renderLevel({ value: 90 })
  await increase.click()
  await expect.element(field).toHaveValue("90")
  await screen.rerender(<Level value={100} />)
  await expect.element(field).toHaveValue("100")
  await expect.element(increase).toBeDisabled()
})

test("a disabled field takes neither focus nor presses", async () => {
  const onValueChange = vi.fn()
  const { field, increase, decrease } = await renderLevel({
    defaultValue: 50,
    disabled: true,
    onValueChange,
  })
  await expect.element(field).toBeDisabled()
  await expect.element(decrease).toBeDisabled()
  await increase.click({ force: true })
  await userEvent.tab()
  await expect.element(document.body).toHaveFocus()
  await expect.element(field).toHaveValue("50")
  expect(onValueChange).not.toHaveBeenCalled()
})

test.each<
  [string, React.ComponentProps<typeof NumberFieldIncrement>["children"]]
>([
  ["nothing", undefined],
  ["false", false],
  ["an empty string", ""],
  ["an empty list", [null, [""]]],
  ["a function that returns nothing", () => null],
])("a stepper given %s as content keeps its glyph", async (_, content) => {
  const screen = await renderXiv(
    <NumberField>
      <NumberFieldIncrement>{content}</NumberFieldIncrement>
      <NumberFieldDecrement>{content}</NumberFieldDecrement>
    </NumberField>
  )
  /* A plus is as tall as it is wide, a minus is flat. */
  const glyph = (name: string) => {
    const button = screen.getByRole("button", { name }).element()
    const { width, height } = button.querySelector("svg")!.getBBox()
    return height === width ? "plus" : height < width / 2 ? "minus" : "neither"
  }
  expect([glyph("Increase"), glyph("Decrease")]).toEqual(["plus", "minus"])
})

test("content and names of your own, plain or from the state, replace the defaults", async () => {
  const screen = await renderXiv(
    <NumberField defaultValue={1} min={1}>
      <NumberFieldIncrement aria-label="Raise level">{0}</NumberFieldIncrement>
      <NumberFieldDecrement aria-label="Lower level">
        {({ disabled }) => (disabled ? "lowest" : "lower")}
      </NumberFieldDecrement>
    </NumberField>
  )
  const raise = screen.getByRole("button", { name: "Raise level" })
  const lower = screen.getByRole("button", { name: "Lower level" })
  await expect.element(raise).toHaveTextContent("0")
  expect(raise.element().querySelector("svg")).toBeNull()
  await expect.element(lower).toHaveTextContent("lowest")
  await raise.click()
  await expect.element(lower).toHaveTextContent("lower")
})

test("an object ref and a function ref, with its cleanup, get the root", async () => {
  const object = React.createRef<HTMLDivElement>()
  const cleanup = vi.fn()
  const nodes: (HTMLDivElement | null)[] = []
  const screen = await renderXiv(
    <>
      <NumberField ref={object} data-testid="object" />
      <NumberField
        data-testid="function"
        ref={(node) => {
          nodes.push(node)
          return cleanup
        }}
      />
    </>
  )
  expect(object.current).toBe(screen.getByTestId("object").element())
  expect(nodes.at(-1)).toBe(screen.getByTestId("function").element())
  await screen.unmount()
  expect(object.current).toBeNull()
  expect(cleanup).toHaveBeenCalledTimes(nodes.length)
  expect(nodes).not.toContain(null)
})

test("className as a string or a function reaches every part", async () => {
  const className = ({ disabled }: { disabled: boolean }) =>
    disabled ? "is-off" : "is-on"
  const { container } = await renderXiv(
    <NumberField disabled className={className}>
      <NumberFieldScrubArea className={className}>Lv.</NumberFieldScrubArea>
      <NumberFieldGroup className={className}>
        <NumberFieldInput aria-label="Level" className={className} />
        <NumberFieldIncrement className={className} />
        <NumberFieldDecrement className={className} />
      </NumberFieldGroup>
    </NumberField>
  )
  expect(container.querySelectorAll(".is-off")).toHaveLength(6)
})
