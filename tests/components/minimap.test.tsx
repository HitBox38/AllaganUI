import * as React from "react"
import { expect, test, vi } from "vitest"
import { page, userEvent } from "vitest/browser"

import {
  AreaMap,
  AreaMapArea,
  AreaMapMarker,
  AreaMapSubzone,
  AreaMapTool,
  AreaMapView,
  AreaMapZone,
  AreaMapZoom,
  Minimap,
  MinimapArea,
  MinimapControls,
  MinimapCoordinates,
  MinimapLabel,
  MinimapMap,
  MinimapMarker,
  MinimapPlayer,
  MinimapSettings,
  MinimapWeather,
  MinimapZoom,
  MinimapZoomIn,
  MinimapZoomOut,
} from "@/registry/allagan/ui/minimap"
import { renderXiv } from "@/tests/support/render"

const zoomIn = page.getByRole("button", { name: "Zoom in" })
const zoomOut = page.getByRole("button", { name: "Zoom out" })
/* What a screen reader hears of the zoom: the game shows no scale. */
const spoken = page.getByRole("status")

function Zooming(props: React.ComponentProps<typeof Minimap>) {
  return (
    <Minimap {...props}>
      <MinimapControls>
        <MinimapZoom>
          <MinimapZoomIn />
          <MinimapZoomOut />
        </MinimapZoom>
      </MinimapControls>
    </Minimap>
  )
}

test("the zoom buttons step by a half, and stop at the ends without losing focus", async () => {
  const onZoomChange = vi.fn()
  await renderXiv(<Zooming maxZoom={2} onZoomChange={onZoomChange} />)
  await expect
    .element(page.getByRole("group", { name: "Minimap zoom" }))
    .toBeVisible()
  await expect.element(spoken).toHaveTextContent("Zoom 1×")
  await expect.element(zoomOut).toHaveAttribute("aria-disabled", "true")
  await zoomIn.click()
  await expect.element(spoken).toHaveTextContent("Zoom 1.5×")
  await expect.element(zoomOut).not.toHaveAttribute("aria-disabled")
  await userEvent.keyboard("{Enter}")
  await expect.element(spoken).toHaveTextContent("Zoom 2×")
  await expect.element(zoomIn).toHaveAttribute("aria-disabled", "true")
  await expect.element(zoomIn).toHaveFocus()
  await userEvent.keyboard("{Enter}")
  await userEvent.tab()
  await userEvent.keyboard(" ")
  await expect.element(spoken).toHaveTextContent("Zoom 1.5×")
  expect(onZoomChange.mock.calls).toEqual([[1.5], [2], [1.5]])
})

test.each<[string, React.ComponentProps<typeof Minimap>, string]>([
  ["in range", { defaultZoom: 2.5 }, "Zoom 2.5×"],
  ["above the range", { defaultZoom: 9 }, "Zoom 3×"],
  ["below the range", { defaultZoom: 0 }, "Zoom 1×"],
  ["not a number", { defaultZoom: NaN }, "Zoom 1×"],
  ["controlled out of range", { zoom: 9, defaultZoom: 2 }, "Zoom 3×"],
  ["in a range that is not a number", { zoom: 9, maxZoom: NaN }, "Zoom 3×"],
  ["in a range upside down", { zoom: 3, minZoom: 2, maxZoom: 1 }, "Zoom 2×"],
  ["with more decimals than are said", { zoom: 1.23456 }, "Zoom 1.23×"],
])("a zoom %s is made to fit", async (_, props, text) => {
  await renderXiv(<Zooming {...props} />)
  await expect.element(spoken).toHaveTextContent(text)
})

test("a controlled zoom only asks to change", async () => {
  const onZoomChange = vi.fn()
  const { rerender } = await renderXiv(
    <Zooming zoom={2} onZoomChange={onZoomChange} />
  )
  await zoomIn.click()
  expect(onZoomChange.mock.calls).toEqual([[2.5]])
  await expect.element(spoken).toHaveTextContent("Zoom 2×")
  await rerender(<Zooming zoom={2.5} />)
  await expect.element(spoken).toHaveTextContent("Zoom 2.5×")
})

test("a fixed range leaves both zoom buttons inactive", async () => {
  await renderXiv(<Zooming minZoom={2} maxZoom={2} />)
  await expect.element(spoken).toHaveTextContent("Zoom 2×")
  await expect.element(zoomIn).toHaveAttribute("aria-disabled", "true")
  await expect.element(zoomOut).toHaveAttribute("aria-disabled", "true")
})

test("a zoom button can be turned off, stopped by its own onClick, and worded", async () => {
  const onZoomChange = vi.fn()
  await renderXiv(
    <Minimap defaultZoom={2} onZoomChange={onZoomChange}>
      <MinimapZoom getValueLabel={(zoom) => `Scale ${zoom}`}>
        <MinimapZoomIn onClick={(event) => event.preventDefault()}>
          Closer
        </MinimapZoomIn>
        <MinimapZoomOut disabled>{""}</MinimapZoomOut>
      </MinimapZoom>
    </Minimap>
  )
  await expect.element(zoomIn).toHaveTextContent("Closer")
  expect(zoomOut.element().querySelector("svg")).not.toBeNull()
  await zoomIn.click()
  await zoomOut.click({ force: true })
  await expect.element(spoken).toHaveTextContent("Scale 2")
  expect(onZoomChange).not.toHaveBeenCalled()
})

test("the map is one image, described by your words and the page's", async () => {
  const map = (description?: string) => (
    <>
      <p id="note">Gridania</p>
      <Minimap>
        <MinimapMap description={description} aria-describedby="note" />
      </Minimap>
    </>
  )
  const { rerender } = await renderXiv(map("2 quests to the west."))
  const image = page.getByRole("img", { name: "Minimap" })
  await expect
    .element(image)
    .toHaveAccessibleDescription("2 quests to the west. Gridania")
  await rerender(map(" "))
  await expect.element(image).toHaveAccessibleDescription("Gridania")
})

const middle = (element: Element) => {
  const { left, top, width, height } = element.getBoundingClientRect()
  return { x: left + width / 2, y: top + height / 2 }
}
/* Where a part sits in its map's world layer, in percent. */
const place = (element: Element) => {
  const { left, top, width, height } =
    element.parentElement!.getBoundingClientRect()
  const { x, y } = middle(element)
  return [
    Math.round(((x - left) / width) * 100),
    Math.round(((y - top) / height) * 100),
  ]
}

const inMinimap = (children: React.ReactNode, zoom?: number, rotation = 0) => (
  <Minimap zoom={zoom} maxZoom={4}>
    <MinimapMap rotation={rotation}>{children}</MinimapMap>
  </Minimap>
)
const inAreaMap = (children: React.ReactNode) => (
  <AreaMap>
    <AreaMapView>{children}</AreaMapView>
  </AreaMap>
)

test.each([
  ["a point", 10, 42, [10, 42]],
  ["a corner", 0, 100, [0, 100]],
  ["off the map", -20, 140, [0, 100]],
  ["not a number", NaN, 30, [50, 30]],
])("a marker at %s (%d, %d) is drawn at %j", async (_, x, y, drawn) => {
  await renderXiv(
    <>
      {inMinimap(
        <>
          <MinimapMarker x={x} y={y} title="marker">
            !
          </MinimapMarker>
          <MinimapLabel x={x} y={y} title="label">
            Gridania
          </MinimapLabel>
        </>
      )}
      {inAreaMap(
        <AreaMapMarker x={x} y={y} title="area marker">
          !
        </AreaMapMarker>
      )}
    </>
  )
  for (const title of ["marker", "label", "area marker"])
    expect(
      place(page.getByTitle(title, { exact: true }).element()),
      title
    ).toEqual(drawn)
})

test("zooming spreads the markers but keeps their size, and turning keeps them upright", async () => {
  const marker = (
    <MinimapMarker x={75} y={50} title="marker">
      <span className="block h-2 w-6" />
    </MinimapMarker>
  )
  const { rerender } = await renderXiv(inMinimap(marker))
  const box = () => page.getByTitle("marker").element().getBoundingClientRect()
  const size = () => [Math.round(box().width), Math.round(box().height)]
  const from = () => {
    const centre = middle(page.getByRole("img").element())
    const { x, y } = middle(page.getByTitle("marker").element())
    return [x - centre.x, y - centre.y].map(Math.round)
  }
  const [right] = from()
  expect(right).toBeGreaterThan(30)
  expect(size()).toEqual([24, 8])
  await rerender(inMinimap(marker, 2))
  expect(from()[0]).toBeCloseTo(right * 2, -1)
  expect(size()).toEqual([24, 8])
  await rerender(inMinimap(marker, 1, 90))
  expect(from()).toEqual([0, right])
  expect(size()).toEqual([24, 8])
})

test.each([
  [0, "up"],
  [90, "right"],
  [-90, "left"],
  [NaN, "up"],
])("with the map turned %d° north is %s", async (rotation, side) => {
  await renderXiv(inMinimap(null, 1, rotation))
  const centre = middle(page.getByRole("img").element())
  const north = middle(page.getByText("N", { exact: true }).element())
  const [x, y] = [north.x - centre.x, north.y - centre.y]
  const drawn =
    Math.abs(x) > Math.abs(y)
      ? x > 0
        ? "right"
        : "left"
      : y > 0
        ? "down"
        : "up"
  expect(drawn).toBe(side)
})

const turned = (element: Element) => {
  const { a, b } = new DOMMatrix(getComputedStyle(element).transform)
  return Math.round((Math.atan2(b, a) * 180) / Math.PI)
}

test.each([
  [-38, -38],
  [90, 90],
  [NaN, 0],
])(
  "a heading of %d° turns the player's arrow %d°",
  async (heading, degrees) => {
    await renderXiv(
      inMinimap(
        <MinimapMarker x={50} y={50}>
          <MinimapPlayer heading={heading} title="player" />
        </MinimapMarker>
      )
    )
    expect(turned(page.getByTitle("player").element())).toBe(degrees)
  }
)

/* A quest area's width as a share of the map, and the number of dots around it. */
const area = (container: HTMLElement) => {
  const ring = container.querySelector("[aria-hidden=true]:has(> svg circle)")!
  const map = ring.parentElement!
  return {
    share: Math.round(
      ((ring as HTMLElement).offsetWidth / map.offsetWidth) * 100
    ),
    dots: Number(ring.querySelector("circle")!.getAttribute("pathLength")),
  }
}

test("a wider quest area has more dots, not bigger ones", async () => {
  const minimap = (radius: number) =>
    inMinimap(<MinimapArea x={50} y={50} radius={radius} />)
  const { container, rerender } = await renderXiv(minimap(14))
  const small = area(container)
  expect(small.share).toBe(28)
  await rerender(minimap(28))
  await expect.poll(() => area(container).dots / small.dots).toBeCloseTo(2, 0)
  expect(area(container).share).toBe(56)
})

test.each([
  [30, 30],
  [250, 100],
])(
  "an area map quest area of size %d takes %d%% of its width",
  async (size, share) => {
    const { container } = await renderXiv(
      inAreaMap(<AreaMapArea x={50} y={50} size={size} />)
    )
    expect(area(container).share).toBe(share)
  }
)

test.each([-10, 0, NaN])(
  "a quest area of size %d has no dots",
  async (size) => {
    const { container } = await renderXiv(
      <>
        {inMinimap(<MinimapArea x={50} y={50} radius={size} />)}
        {inAreaMap(<AreaMapArea x={50} y={50} size={size} />)}
      </>
    )
    await expect
      .element(page.getByRole("img", { name: "Area map" }))
      .toBeVisible()
    expect(container.querySelectorAll("[pathLength]")).toHaveLength(0)
  }
)

test.each([
  [12.6, 13.25, "X: 12.6 Y: 13.3"],
  [0, 21, "X: 0.0 Y: 21.0"],
  [NaN, undefined, "X: -- Y: --"],
])("coordinates %s and %s read %s", async (x, y, text) => {
  const { container } = await renderXiv(
    <MinimapCoordinates x={x} y={y as number} />
  )
  expect(container.textContent).toBe(text)
})

test("the weather is Clear Skies until you draw your own", async () => {
  const weather = (children?: React.ReactNode) => (
    <MinimapWeather role="img" aria-label="Weather">
      {children}
    </MinimapWeather>
  )
  const { rerender } = await renderXiv(weather(" "))
  const icon = page.getByRole("img", { name: "Weather" })
  await expect.element(icon).toBeVisible()
  expect(icon.element().querySelector("svg")).not.toBeNull()
  await rerender(weather("Rain"))
  await expect.element(icon).toHaveTextContent("Rain")
  expect(icon.element().querySelector("svg")).toBeNull()
})

test("the settings cog and the area map's tools are buttons that can be greyed out", async () => {
  const onClick = vi.fn()
  const tools = (disabled: boolean) => (
    <>
      <MinimapSettings disabled={disabled} onClick={() => onClick("cog")} />
      <AreaMapTool
        aria-label="Legend"
        disabled={disabled}
        onClick={() => onClick("legend")}
      />
    </>
  )
  const { rerender } = await renderXiv(tools(false))
  const cog = page.getByRole("button", { name: "Minimap settings" })
  const legend = page.getByRole("button", { name: "Legend" })
  await cog.click()
  await legend.click()
  await rerender(tools(true))
  await cog.click({ force: true })
  await legend.click({ force: true })
  expect(onClick.mock.calls).toEqual([["cog"], ["legend"]])
})

class Caught extends React.Component<React.PropsWithChildren> {
  state = { message: "" }
  static getDerivedStateFromError = ({ message }: Error) => ({ message })
  render() {
    return this.state.message || this.props.children
  }
}

test("a zoom button outside a Minimap says what is missing", async () => {
  /* React logs every error a boundary catches. */
  vi.spyOn(console, "error").mockImplementation(() => {})
  await renderXiv(
    <Caught>
      <MinimapZoomIn />
    </Caught>
  )
  await expect
    .element(page.getByText("Minimap parts must be used inside <Minimap>."))
    .toBeVisible()
})

test("the area map has a cross only when it can close", async () => {
  const onClose = vi.fn()
  const { rerender } = await renderXiv(<AreaMap onClose={onClose} />)
  const close = page.getByRole("button", { name: "Close" })
  await close.click()
  expect(onClose).toHaveBeenCalledTimes(1)
  await rerender(<AreaMap />)
  await expect.element(close).not.toBeInTheDocument()
})

test.each([
  [1.5, 1.5],
  [0, 1],
  [-2, 1],
  [NaN, 1],
])("an area map zoomed to %d is drawn at %d", async (zoom, scale) => {
  const { container } = await renderXiv(
    <AreaMap>
      <AreaMapView zoom={zoom} description="3 quest areas.">
        <i className="absolute inset-0" />
      </AreaMapView>
    </AreaMap>
  )
  const view = page.getByRole("img", { name: "Area map" })
  await expect.element(view).toHaveAccessibleDescription("3 quest areas.")
  const drawn = container.querySelector("i")!.getBoundingClientRect().width
  expect(drawn / view.element().clientWidth).toBeCloseTo(scale, 2)
})

type ZoomProps = React.ComponentProps<typeof AreaMapZoom>

function AreaZooming({
  zoom: initial,
  onZoomChange,
  ...props
}: Partial<ZoomProps>) {
  const [zoom, setZoom] = React.useState(initial ?? 1)
  return (
    <AreaMapZoom
      {...props}
      zoom={zoom}
      onZoomChange={(next) => {
        setZoom(next)
        onZoomChange?.(next)
      }}
    />
  )
}

/* The thumb's height on its rail: 0 at the bottom, 100 at the top. */
const thumb = () => {
  const element = page
    .getByRole("group", { name: "Map zoom" })
    .element()
    .querySelector("[data-area-map-zoom-thumb]")!
  const { bottom, height } = element.parentElement!.getBoundingClientRect()
  return Math.round(((bottom - middle(element).y) / height) * 100)
}

test("the area map's steppers move the thumb and stop at the ends without losing focus", async () => {
  const onZoomChange = vi.fn()
  await renderXiv(<AreaZooming step={0.4} onZoomChange={onZoomChange} />)
  await expect.element(spoken).toHaveTextContent("Zoom 100%")
  await expect.element(zoomOut).toHaveAttribute("aria-disabled", "true")
  expect(thumb()).toBe(0)
  await zoomIn.click()
  await expect.element(spoken).toHaveTextContent("Zoom 140%")
  await expect.poll(thumb).toBe(40)
  await userEvent.keyboard("{Enter}{Enter}")
  await expect.element(spoken).toHaveTextContent("Zoom 200%")
  await expect.poll(thumb).toBe(100)
  await expect.element(zoomIn).toHaveAttribute("aria-disabled", "true")
  await expect.element(zoomIn).toHaveFocus()
  await userEvent.tab()
  await userEvent.keyboard(" ")
  await expect.element(spoken).toHaveTextContent("Zoom 160%")
  expect(onZoomChange.mock.calls).toEqual([[1.4], [1.8], [2], [1.6]])
})

test.each<[string, Omit<ZoomProps, "onZoomChange">, string, number]>([
  ["part way", { zoom: 1.15 }, "Zoom 115%", 15],
  ["above the range", { zoom: 9 }, "Zoom 200%", 100],
  ["not a number", { zoom: NaN }, "Zoom 100%", 0],
  ["in a range upside down", { zoom: 3, min: 2, max: 1 }, "Zoom 200%", 0],
  [
    "in a range of no number",
    { zoom: 9, min: NaN, max: NaN },
    "Zoom 200%",
    100,
  ],
])("an area map zoom %s is made to fit", async (_, props, text, height) => {
  await renderXiv(<AreaMapZoom {...props} onZoomChange={() => {}} />)
  await expect.element(spoken).toHaveTextContent(text)
  expect(thumb()).toBe(height)
})

test.each([0, -1, NaN])("a step of %d becomes a quarter", async (step) => {
  const onZoomChange = vi.fn()
  await renderXiv(
    <AreaMapZoom zoom={1.5} step={step} onZoomChange={onZoomChange} />
  )
  await zoomIn.click()
  await zoomOut.click()
  expect(onZoomChange.mock.calls).toEqual([[1.75], [1.25]])
})

/*
 * The new zoom is rounded to two decimals after it is kept inside the range, so a limit with more
 * decimals is rounded away: the stepper stays active at the end and every press asks for the same zoom.
 */
test("known bug: a limit with three decimals is never reached", async () => {
  const onZoomChange = vi.fn()
  await renderXiv(<AreaZooming max={1.333} onZoomChange={onZoomChange} />)
  await zoomIn.click()
  await zoomIn.click()
  await zoomIn.click()
  expect(onZoomChange.mock.calls).toEqual([[1.25], [1.33], [1.33]])
  await expect.element(zoomIn).not.toHaveAttribute("aria-disabled")
})

test("a zone is a button beside its name, and an empty subzone reads --", async () => {
  const onClick = vi.fn()
  await renderXiv(
    <>
      <AreaMapZone
        aria-label="Areas of Urqopacha"
        label="Urqopacha"
        onClick={() => onClick()}
      >
        (flying)
      </AreaMapZone>
      <AreaMapSubzone title="empty">{""}</AreaMapSubzone>
      <AreaMapSubzone title="named">Wachunpelo</AreaMapSubzone>
    </>
  )
  await expect.element(page.getByText("Urqopacha(flying)")).toBeVisible()
  await page.getByRole("button", { name: "Areas of Urqopacha" }).click()
  expect(onClick).toHaveBeenCalledTimes(1)
  await expect.element(page.getByTitle("empty")).toHaveTextContent("> --")
  await expect
    .element(page.getByTitle("named"))
    .toHaveTextContent("> Wachunpelo")
})
