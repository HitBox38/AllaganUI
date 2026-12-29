import { afterEach, expect, test, vi } from "vitest"
import { cdp } from "vitest/browser"

import {
  Flytext,
  FlytextDamageType,
  FlytextIcon,
  FlytextLabel,
  FlytextNote,
  FlytextUnit,
  FlytextValue,
  type FlytextKind,
} from "@/registry/allagan/ui/flytext"
import { renderXiv } from "@/tests/support/render"

/* Holds an animation at its first frame, however long the test takes. */
const held = { animationPlayState: "paused" }

/* The harness asks for reduced motion; this lets a test allow it. */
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

test.each([
  ["damage-dealt", "Damage dealt: "],
  ["damage-taken", "Damage received: "],
  ["heal", "HP recovered: "],
  ["mp", "MP recovered: "],
  ["exp", "Experience earned: "],
  ["item", "Item found: "],
  ["buff", "Enhancing effect applied: "],
  ["debuff", "Detrimental effect applied: "],
  ["progress", "Synthesis progress increased: "],
  /* Dodge and Miss say what happened themselves. */
  ["status", ""],
  [undefined, "Damage dealt: "],
  ["toString", "Damage dealt: "],
])("%s text is read as “%s”, then its value", async (kind, spoken) => {
  const { container } = await renderXiv(
    <Flytext kind={kind as FlytextKind}>
      <FlytextValue>417</FlytextValue>
    </Flytext>
  )
  expect(container.textContent).toBe(`${spoken}417`)
})

test("kindLabel says the kind in your own words, or not at all", async () => {
  const text = (kindLabel: string) => (
    <Flytext kind="heal" kindLabel={kindLabel}>
      <FlytextValue>30</FlytextValue>
    </Flytext>
  )
  const screen = await renderXiv(text("Soin"))
  expect(screen.container.textContent).toBe("Soin: 30")
  await screen.rerender(text(""))
  expect(screen.container.textContent).toBe("30")
})

test("each part of a line is read in order, its art left out", async () => {
  const { container } = await renderXiv(
    <Flytext kind="exp">
      <FlytextDamageType />
      <FlytextLabel>Fast Blade</FlytextLabel>
      <FlytextValue>84</FlytextValue>
      <FlytextUnit>EXP</FlytextUnit>
      <FlytextNote>(+49%)</FlytextNote>
    </Flytext>
  )
  const read = container.textContent
  const parts = ["Experience earned: ", "Fast Blade", "84", "EXP", "(+49%)"]
  const places = parts.map((part) => read.indexOf(part))
  expect(places).not.toContain(-1)
  expect(places).toEqual(places.toSorted((a, b) => a - b))
  expect(container.querySelector("svg")).toHaveAttribute("aria-hidden", "true")
})

test.each([
  ["a plain hit", {}, "417"],
  ["a critical hit", { critical: true }, "417! (critical hit)"],
  ["a direct hit", { directHit: true }, "417!! (direct hit)"],
  ["both", { critical: true, directHit: true }, "417!! (direct hit)"],
])("%s reads its marks", async (_, props, text) => {
  const { container } = await renderXiv(
    <FlytextValue {...props}>417</FlytextValue>
  )
  expect(container.textContent).toBe(text)
})

test("a critical or direct hit is set larger than a plain one", async () => {
  const screen = await renderXiv(
    <>
      <FlytextValue>Plain</FlytextValue>
      <FlytextValue critical>Critical</FlytextValue>
      <FlytextValue directHit>Direct</FlytextValue>
    </>
  )
  const size = (text: RegExp) =>
    parseFloat(getComputedStyle(screen.getByText(text).element()).fontSize)
  expect(size(/^Critical!/)).toBeGreaterThan(size(/^Plain$/))
  expect(size(/^Direct!!/)).toBe(size(/^Critical!/))
})

/* The component shapes lining figures itself. A font's own old-style figures would be shaped twice. */
test("digits are drawn from the font's lining figures", async () => {
  const screen = await renderXiv(
    <>
      <FlytextValue>0</FlytextValue>
      <span className="font-xiv-serif text-[100px] font-semibold lining-nums">
        00
      </span>
    </>
  )
  const widthInEm = (text: string) => {
    const element = screen.getByText(text, { exact: true }).element()
    const { width } = element.getBoundingClientRect()
    return width / parseFloat(getComputedStyle(element).fontSize)
  }
  expect(widthInEm("0")).toBeCloseTo(widthInEm("00") / 2, 2)
})

test("digits are set one by one, from a number or a string, and words aren't", async () => {
  const value = (content: React.ReactNode) => (
    <FlytextValue>{content}</FlytextValue>
  )
  const screen = await renderXiv(value(0))
  const digits = () =>
    [...screen.container.querySelectorAll("[data-slot=flytext-value] > span")]
      .map((digit) => digit.textContent)
      .join(" ")
  expect(digits()).toBe("0")
  await screen.rerender(value(3140))
  expect(digits()).toBe("3 1 4 0")
  await screen.rerender(value("+1,205"))
  expect(digits()).toBe("1 2 0 5")
  expect(screen.container.textContent).toBe("+1,205")
  await screen.rerender(value("Dodge"))
  expect(digits()).toBe("")
  expect(screen.container.textContent).toBe("Dodge")
  await screen.rerender(value(["+", 84]))
  expect(screen.container.textContent).toBe("+84")
  await screen.rerender(value(<em>Miss</em>))
  await expect.element(screen.getByRole("emphasis")).toHaveTextContent("Miss")
})

test("a flying text ends its life with animationend, also where motion is reduced", async () => {
  const onAnimationEnd = vi.fn()
  const screen = await renderXiv(
    <Flytext animated="fly" onAnimationEnd={() => onAnimationEnd()}>
      <FlytextValue>417</FlytextValue>
    </Flytext>
  )
  const [life] = screen.container
    .querySelector("[data-slot=flytext]")!
    .getAnimations()
  expect(life.effect!.getTiming().duration).toBe(1400)
  expect(onAnimationEnd).not.toHaveBeenCalled()
  life.finish()
  await expect.poll(() => onAnimationEnd.mock.calls.length).toBe(1)
})

test.each([undefined, false, true, "pop"] as const)(
  "with animated %s the text holds still where motion is reduced",
  async (animated) => {
    const { container } = await renderXiv(
      <Flytext animated={animated}>Miss</Flytext>
    )
    const text = container.querySelector("[data-slot=flytext]")!
    expect(text).toBeVisible()
    expect(text.getAnimations()).toEqual([])
  }
)

test("where motion is allowed the text pops in only when asked, and a fly outlasts a pop", async () => {
  await allowMotion()
  const { container } = await renderXiv(
    <>
      {([undefined, false, true, "pop", "fly"] as const).map((animated) => (
        <Flytext key={String(animated)} animated={animated} style={held}>
          Miss
        </Flytext>
      ))}
    </>
  )
  const lives = Array.from(
    container.querySelectorAll("[data-slot=flytext]"),
    (text) =>
      text
        .getAnimations()
        .map((animation) => Number(animation.effect!.getTiming().duration))
  )
  const [unset, off, on, pop, fly] = lives
  expect([unset, off]).toEqual([[], []])
  expect(pop).toHaveLength(1)
  expect(on).toEqual(pop)
  expect(fly[0]).toBeGreaterThan(pop[0])
})

test("a critical hit pops from larger than a plain one, by its own size", async () => {
  await allowMotion()
  const { container } = await renderXiv(
    <>
      <Flytext animated style={held}>
        <FlytextValue>417</FlytextValue>
      </Flytext>
      <Flytext animated style={held}>
        <FlytextValue critical>417</FlytextValue>
      </Flytext>
    </>
  )
  const [plain, critical] = Array.from(
    container.querySelectorAll<HTMLElement>("[data-slot=flytext]"),
    (text) => text.getBoundingClientRect().width / text.offsetWidth
  )
  expect(plain).toBeGreaterThan(1)
  expect(critical).toBeGreaterThan(plain)
})

test("an enhancement's icon points up, an enfeeblement's down, and any other is square", async () => {
  const screen = await renderXiv(
    <>
      {([undefined, "square", "enhancement", "enfeeblement"] as const).map(
        (shape) => (
          <FlytextIcon key={String(shape)} shape={shape}>
            <span data-testid={String(shape)} />
          </FlytextIcon>
        )
      )}
    </>
  )
  const cut = (shape: string) => {
    const { clipPath, borderRadius } = getComputedStyle(
      screen.getByTestId(shape).element()
    )
    return { clipPath, borderRadius }
  }
  expect(cut("undefined")).toEqual(cut("square"))
  expect(cut("square").clipPath).toBe("none")
  expect(cut("enhancement").clipPath).toContain("50% 0")
  expect(cut("enfeeblement").clipPath).toContain("50% 100%")
})

test("an icon draws its rank, 0 too, but doesn't say it", async () => {
  const icon = (rank?: React.ReactNode) => (
    <FlytextIcon rank={rank}>
      <span role="img" aria-label="Raptor Form" />
    </FlytextIcon>
  )
  const screen = await renderXiv(icon("II"))
  await expect
    .element(screen.getByRole("img", { name: "Raptor Form" }))
    .toBeInTheDocument()
  await expect
    .element(screen.getByText("II"))
    .toHaveAttribute("aria-hidden", "true")
  await screen.rerender(icon(0))
  await expect.element(screen.getByText("0")).toBeVisible()
  for (const blank of [undefined, null, false, "", ["", null]]) {
    await screen.rerender(icon(blank))
    expect(
      screen.container.querySelector("[data-slot=flytext-icon-rank]")
    ).toBeNull()
  }
})

test("a physical hit has a blue mark, the default, and a magical one a violet mark", async () => {
  const { container } = await renderXiv(
    <>
      <FlytextDamageType />
      <FlytextDamageType type="physical" />
      <FlytextDamageType type="magical" />
    </>
  )
  const marks = [...container.querySelectorAll("svg")]
  const [unset, physical, magical] = marks.map((mark) => mark.innerHTML)
  expect(unset).toBe(physical)
  expect(magical).not.toBe(physical)
  const violet = marks.map((mark) => {
    const { fill } = getComputedStyle(mark.querySelector("path")!)
    const [red, green] = fill.match(/\d+/g)!.map(Number)
    return red > green
  })
  expect(violet).toEqual([false, false, true])
})
