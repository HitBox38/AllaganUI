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
  MinimapButton,
  MinimapControls,
  MinimapCoordinates,
  MinimapLabel,
  MinimapMap,
  MinimapMarker,
  MinimapPin,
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

test("a zoom button can be turned off, drawn and worded your way", async () => {
  const onZoomChange = vi.fn()
  await renderXiv(
    <Minimap defaultZoom={2} onZoomChange={onZoomChange}>
      <MinimapZoom getValueLabel={(zoom) => `Scale ${zoom}`}>
        <MinimapZoomIn>Closer</MinimapZoomIn>
        <MinimapZoomOut disabled>{""}</MinimapZoomOut>
      </MinimapZoom>
    </Minimap>
  )
  await expect.element(zoomIn).toHaveTextContent("Closer")
  expect(zoomOut.element().querySelector("svg")).not.toBeNull()
  await zoomOut.click({ force: true })
  await expect.element(spoken).toHaveTextContent("Scale 2")
  expect(onZoomChange).not.toHaveBeenCalled()
})

/* A sign's height tells a plus from a minus. */
const sign = (button: Element) => button.querySelector("svg")!.getBBox().height

test.each([
  ["the minimap", <Zooming key="" />],
  ["the area map", <AreaMapZoom key="" zoom={1} onZoomChange={() => {}} />],
])("%s zooms in with a plus and out with a minus", async (_, ui) => {
  await renderXiv(ui)
  await expect.element(zoomIn).toBeVisible()
  expect(sign(zoomIn.element())).toBeGreaterThan(0)
  expect(sign(zoomOut.element())).toBe(0)
})

test.each([
  ["Zoom in", MinimapZoomIn],
  ["Zoom out", MinimapZoomOut],
])("%s does nothing when its own onClick prevents it", async (name, Step) => {
  const onZoomChange = vi.fn()
  await renderXiv(
    <Minimap defaultZoom={2} onZoomChange={onZoomChange}>
      <Step onClick={(event) => event.preventDefault()} />
    </Minimap>
  )
  await page.getByRole("button", { name }).click()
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

const turned = (element: Element) => {
  const { a, b } = new DOMMatrix(getComputedStyle(element).transform)
  return Math.round((Math.atan2(b, a) * 180) / Math.PI)
}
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

const inMinimap = (
  children: React.ReactNode,
  zoom?: number,
  rotation?: number
) => (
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
  [0, "NESW"],
  [90, "WNES"],
  [-90, "ESWN"],
  [NaN, "NESW"],
])(
  "with the map turned %d° the points read %s clockwise from the top, upright",
  async (rotation, letters) => {
    await renderXiv(inMinimap(null, 1, rotation))
    const centre = middle(page.getByRole("img").element())
    const quarters = [..."NESW"].map((letter) => {
      const point = page.getByText(letter, { exact: true }).element()
      const { x, y } = middle(point)
      expect(turned(point), letter).toBeCloseTo(0)
      const angle = Math.atan2(x - centre.x, centre.y - y) / (Math.PI / 2)
      return [(Math.round(angle) + 4) % 4, letter] as const
    })
    expect(
      quarters
        .sort(([a], [b]) => a - b)
        .map(([, letter]) => letter)
        .join("")
    ).toBe(letters)
  }
)

test.each([
  [undefined, undefined, 0],
  [-38, 0, -38],
  [90, 0, 90],
  [NaN, 0, 0],
  [30, 90, 120],
])(
  "a heading of %s° on a map turned %s° turns the player's arrow %d°",
  async (heading, rotation, degrees) => {
    await renderXiv(
      inMinimap(
        <MinimapMarker x={50} y={50}>
          <MinimapPlayer heading={heading} title="player" />
        </MinimapMarker>,
        1,
        rotation
      )
    )
    expect(turned(page.getByTitle("player").element())).toBe(degrees)
  }
)

test("a style of your own is added to the player's turn, and moves the other parts", async () => {
  await renderXiv(
    <>
      {inMinimap(
        <>
          <MinimapPlayer
            heading={30}
            title="player"
            style={{ transform: "rotate(15deg)" }}
          />
          <MinimapMarker x={50} y={50} style={{ left: "20%" }} title="marker">
            !
          </MinimapMarker>
        </>
      )}
    </>
  )
  expect(turned(page.getByTitle("player").element())).toBe(45)
  expect(place(page.getByTitle("marker").element())).toEqual([20, 50])
})

test("each kind of pin has its own colour, and a plain one is a quest's", async () => {
  const tones = ["quest", "msq", "complete", "flag"] as const
  await renderXiv(
    <>
      <MinimapPin data-testid="plain" />
      {tones.map((tone) => (
        <MinimapPin key={tone} data-testid={tone} tone={tone} />
      ))}
    </>
  )
  const colors = (id: string) =>
    [...page.getByTestId(id).element().querySelectorAll("*")]
      .map((shape) => getComputedStyle(shape).fill)
      .join()
  expect(new Set(tones.map(colors)).size).toBe(tones.length)
  expect(colors("plain")).toBe(colors("quest"))
})

/*
 * A quest area: its width as a share of the map, then in px the size of its dots, the pitch between
 * them, how far they reach past the area's edge and the straight part of each.
 */
const area = () => {
  const ring = page.getByTitle("area").element() as HTMLElement
  const circle = ring.querySelector("circle")!
  const dots = getComputedStyle(circle)
  const count = Number(circle.getAttribute("pathLength"))
  const width = ring.offsetWidth
  const dot = (parseFloat(dots.strokeWidth) * width) / 100
  const pitch = (Math.PI * width) / count
  return {
    share: Math.round(
      (width / (ring.offsetParent as HTMLElement).offsetWidth) * 100
    ),
    dot,
    past: (parseFloat(dots.r) * width) / 100 + dot / 2 - width / 2,
    pitch,
    dash: parseFloat(dots.strokeDasharray) * pitch,
  }
}

test("a wider quest area has more dots, not bigger ones", async () => {
  const minimap = (radius: number) =>
    inMinimap(<MinimapArea x={30} y={60} radius={radius} title="area" />)
  const { rerender } = await renderXiv(minimap(14))
  const drawn = async (share: number) => {
    await expect.poll(() => area().pitch).toBeCloseTo(4.7, 0)
    expect(area().share).toBe(share)
    expect(area().dot).toBeCloseTo(2.2, 1)
    expect(area().past, "the dots stay inside").toBeCloseTo(0, 1)
    expect(area().dash, "the dots are round").toBeCloseTo(0, 1)
    expect(place(page.getByTitle("area").element())).toEqual([30, 60])
  }
  await drawn(28)
  await rerender(minimap(28))
  await drawn(56)
})

test.each([
  [30, 30],
  [250, 100],
])(
  "an area map quest area of size %d takes %d%% of its width",
  async (size, share) => {
    await renderXiv(
      inAreaMap(<AreaMapArea x={40} y={70} size={size} title="area" />)
    )
    expect(area().share).toBe(share)
    expect(area().pitch).toBeCloseTo(4.5, 0)
    expect(area().past, "the dots sit on the edge").toBeCloseTo(1.1, 1)
    expect(area().dash, "the dots are square").toBeCloseTo(2.2, 1)
    expect(place(page.getByTitle("area").element())).toEqual([40, 70])
  }
)

test.each([-10, 0, NaN])(
  "a quest area of size %d has no dots",
  async (size) => {
    await renderXiv(
      <>
        {inMinimap(<MinimapArea x={50} y={50} radius={size} title="area" />)}
        {inAreaMap(<AreaMapArea x={50} y={50} size={size} title="area" />)}
      </>
    )
    const areas = page.getByTitle("area").elements()
    expect(areas).toHaveLength(2)
    for (const one of areas) {
      expect(one.querySelector("circle")).toBeNull()
      /* An area is drawn, not read out. */
      expect(one).toHaveAttribute("aria-hidden", "true")
    }
  }
)

test.each([
  [12.6, 13.25, "X: 12.6 Y: 13.3"],
  [0, 21, "X: 0.0 Y: 21.0"],
  [NaN, undefined, "X: -- Y: --"],
])("coordinates %s and %s read %s", async (x, y, text) => {
  await renderXiv(<MinimapCoordinates x={x} y={y as number} />)
  await expect.element(page.getByText(text, { exact: true })).toBeVisible()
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
  await rerender(weather(<b>Rain</b>))
  await expect.element(icon.getByText("Rain")).toBeVisible()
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
  [undefined, 1],
  [1.5, 1.5],
  [0, 1],
  [-2, 1],
  [NaN, 1],
])("an area map zoomed to %s is drawn at %d", async (zoom, scale) => {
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
  ["in a wide range", { zoom: 2, max: 5 }, "Zoom 200%", 25],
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
        label={<b>Urqopacha</b>}
        onClick={() => onClick()}
      >
        <i>(flying)</i>
      </AreaMapZone>
      <AreaMapSubzone title="empty">{""}</AreaMapSubzone>
      <AreaMapSubzone title="named">Wachunpelo</AreaMapSubzone>
    </>
  )
  await expect.element(page.getByText("Urqopacha")).toBeVisible()
  await expect.element(page.getByText("(flying)")).toBeVisible()
  await page.getByRole("button", { name: "Areas of Urqopacha" }).click()
  expect(onClick).toHaveBeenCalledTimes(1)
  await expect.element(page.getByTitle("empty")).toHaveTextContent("> --")
  await expect
    .element(page.getByTitle("named"))
    .toHaveTextContent("> Wachunpelo")
  /* The arrow is only drawn, not read out. */
  await expect
    .element(page.getByText(">").first())
    .toHaveAttribute("aria-hidden", "true")
})

test("the parts can be called something else", async () => {
  await renderXiv(
    <>
      <Minimap>
        <MinimapMap aria-label="Gridania map" />
        <MinimapZoom aria-label="Scale">
          <MinimapZoomIn aria-label="Closer" />
          <MinimapZoomOut aria-label="Farther">
            {({ disabled }) => (disabled ? "At the end" : "Farther")}
          </MinimapZoomOut>
        </MinimapZoom>
        <MinimapSettings aria-label="Options">Set</MinimapSettings>
      </Minimap>
      <AreaMapView aria-label="Urqopacha" />
      <AreaMapZoom
        aria-label="Area scale"
        zoom={1.5}
        onZoomChange={() => {}}
        getValueLabel={(zoom) => `Scale ${zoom}`}
      />
    </>
  )
  for (const name of ["Gridania map", "Urqopacha"])
    await expect.element(page.getByRole("img", { name })).toBeInTheDocument()
  for (const name of ["Scale", "Area scale"])
    await expect
      .element(page.getByRole("group", { name, exact: true }))
      .toBeInTheDocument()
  await expect
    .element(page.getByRole("button", { name: "Closer" }))
    .toBeInTheDocument()
  await expect
    .element(page.getByRole("button", { name: "Farther" }))
    .toHaveTextContent("At the end")
  await expect
    .element(page.getByRole("button", { name: "Options" }))
    .toHaveTextContent("Set")
  await expect.element(page.getByText("Scale 1.5")).toBeInTheDocument()
})

test("className as a string or a function reaches the buttons, which keep their look", async () => {
  type Name = React.ComponentProps<typeof MinimapButton>["className"]
  const buttons = (className?: Name) => (
    <Minimap>
      <MinimapButton className={className}>1</MinimapButton>
      <AreaMapTool className={className}>2</AreaMapTool>
      <AreaMapZone className={className} label="Urqopacha" />
    </Minimap>
  )
  const { rerender } = await renderXiv(buttons())
  const all = () => page.getByRole("button").elements()
  const faces = () =>
    all().map((button) => getComputedStyle(button).backgroundImage)
  const plain = faces()
  await rerender(buttons("mine"))
  for (const button of all()) expect(button).toHaveClass("mine")
  await rerender(buttons(({ disabled }) => (disabled ? "off" : "on")))
  for (const button of all()) expect(button).toHaveClass("on")
  expect(faces()).toEqual(plain)
})
