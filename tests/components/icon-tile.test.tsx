import * as React from "react"
import { SwordIcon } from "lucide-react"
import { expect, test } from "vitest"

import {
  ICON_TONES,
  IconTile,
  type IconTone,
} from "@/registry/allagan/ui/icon-tile"
import { renderXiv } from "@/tests/support/render"

const TONES = Object.keys(ICON_TONES) as IconTone[]
const paint = (element: Element) => getComputedStyle(element).backgroundImage

test("each tone paints its own art, glossy but for the flat plates", async () => {
  const screen = await renderXiv(
    TONES.map((tone) => (
      <React.Fragment key={tone}>
        <IconTile data-testid={`${tone} tile`} tone={tone} />
        <i data-testid={tone} style={{ backgroundImage: ICON_TONES[tone] }} />
      </React.Fragment>
    ))
  )
  const tile = (tone: string) =>
    paint(screen.getByTestId(`${tone} tile`).element())
  const art = (tone: string) => paint(screen.getByTestId(tone).element())
  expect(new Set(TONES.map(art)).size).toBe(TONES.length)
  for (const tone of TONES) expect(tile(tone)).toContain(art(tone))
  expect(TONES.filter((tone) => tile(tone) === art(tone))).toEqual([
    "empty",
    "lacquer",
    "plate",
  ])
})

test("without a tone the tile is steel, and without an icon it is blank", async () => {
  const screen = await renderXiv(
    <>
      <IconTile data-testid="plain" />
      <IconTile data-testid="steel" tone="steel" />
    </>
  )
  const plain = screen.getByTestId("plain").element()
  expect(paint(plain)).toBe(paint(screen.getByTestId("steel").element()))
  expect(plain.childNodes).toHaveLength(0)
})

const Bolt = (props: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" {...props}>
    <path d="M13 2 4 14h7l-1 8 9-12h-7z" />
  </svg>
)

test.each<[string, React.ComponentProps<typeof IconTile>["icon"]]>([
  ["a lucide icon", SwordIcon],
  ["a component of your own", Bolt],
  ["an element", <SwordIcon key="icon" />],
])("%s is drawn in the tile, hidden from screen readers", async (_, icon) => {
  const screen = await renderXiv(
    <div style={{ width: 100, height: 50 }}>
      <IconTile data-testid="tile" icon={icon} />
    </div>
  )
  const tile = screen.getByTestId("tile").element()
  const { width, height } = tile.getBoundingClientRect()
  expect([width, height]).toEqual([100, 50])
  const art = tile.querySelector("svg")!
  expect(art).toBeVisible()
  expect(art).toHaveAttribute("aria-hidden", "true")
})

test("an element of your own keeps its name and props", async () => {
  const screen = await renderXiv(
    <IconTile icon={<Bolt role="img" aria-label="Thunder" />} />
  )
  await expect
    .element(screen.getByRole("img", { name: "Thunder" }))
    .toBeVisible()
})

/* A tile with a badge as its child: the badge, and what a point in its middle hits, the topmost. */
async function badged(badge: React.ReactElement) {
  const screen = await renderXiv(
    <div style={{ width: 80, height: 80 }}>
      <IconTile icon={SwordIcon}>{badge}</IconTile>
    </div>
  )
  const child = screen.getByText("HQ").element()
  const centre = (element: Element) => {
    const { x, y, width, height } = element.getBoundingClientRect()
    return [Math.round(x + width / 2), Math.round(y + height / 2)] as const
  }
  const icon = child.parentElement!.querySelector("svg")!
  expect(centre(child)).toEqual(centre(icon))
  return { child, icon, top: document.elementFromPoint(...centre(child)) }
}

test("a positioned child is centred over the icon", async () => {
  const { child, top } = await badged(<b className="relative">HQ</b>)
  expect(top).toBe(child)
})

/*
 * The source says children are drawn over the icon. The icon's drop shadow lifts it into a layer of
 * its own, so a child that isn't positioned is painted behind it.
 */
test("known bug: a plain child is centred behind the icon", async () => {
  const { icon, top } = await badged(<b>HQ</b>)
  expect(top).toBe(icon)
})

test("style, className, ref and other props reach the tile", async () => {
  const ref = React.createRef<HTMLSpanElement>()
  const screen = await renderXiv(
    <>
      <IconTile
        ref={ref}
        role="img"
        aria-label="Fire"
        className="size-10"
        style={{ opacity: 0.5 }}
      />
      <IconTile role="img" aria-label="Mine" style={{ background: "none" }} />
    </>
  )
  const fire = screen.getByRole("img", { name: "Fire" })
  await expect.element(fire).toHaveClass("size-10")
  await expect.element(fire).toHaveStyle({ width: "40px", height: "40px" })
  await expect.element(fire).toHaveStyle({ opacity: "0.5" })
  expect(ref.current).toBe(fire.element())
  expect(paint(fire.element())).toContain("linear-gradient")
  expect(paint(screen.getByRole("img", { name: "Mine" }).element())).toBe(
    "none"
  )
})
