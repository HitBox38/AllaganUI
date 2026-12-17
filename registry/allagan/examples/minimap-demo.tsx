"use client"

import * as React from "react"

import {
  AreaMap,
  AreaMapArea,
  AreaMapMarker,
  AreaMapPin,
  AreaMapQuill,
  AreaMapSubzone,
  AreaMapTerrain,
  AreaMapTool,
  AreaMapTools,
  AreaMapView,
  AreaMapWing,
  AreaMapZone,
  AreaMapZones,
  AreaMapZoom,
  Minimap,
  MinimapControls,
  MinimapCoordinates,
  MinimapMap,
  MinimapMarker,
  MinimapPin,
  MinimapPlayer,
  MinimapSettings,
  MinimapTerrain,
  MinimapWeather,
  MinimapZoom,
  MinimapZoomIn,
  MinimapZoomOut,
} from "@/registry/allagan/ui/minimap"
import { Button } from "@/registry/allagan/ui/button"
import { StageNote, useStageNote } from "@/registry/allagan/examples/stage-note"

const HEADING = -38

/* The minimap's pins, on the Gridania HUD: west, east, and one on the player. */
const MINIMAP_PINS = [
  { x: 10, y: 42, tone: "msq" },
  { x: 86, y: 38, tone: "complete" },
  { x: 51, y: 49, tone: "quest" },
] as const

/* The Urqopacha map's quest areas, as on neon-minimap-map-patch70-01 (share of the map). */
const AREAS = [
  { x: 71.5, y: 51.5, size: 17 },
  { x: 33, y: 63.3, size: 10.8 },
  { x: 50.1, y: 87, size: 16.6 },
]
/* Pin heads at (33.5, 198.7) and (297.2, 213.1) of the 493 × 425 window. */
const PINS = [
  { x: 5.7, y: 45.4 },
  { x: 59.65, y: 49 },
]

/*
 * The maps are images to assistive tech, so each is described from the
 * marker data above: counts and compass directions from the map's centre,
 * never names the screenshots don't show.
 */
const POINTS = [
  "north",
  "northeast",
  "east",
  "southeast",
  "south",
  "southwest",
  "west",
  "northwest",
]
const compass = (degrees: number) =>
  POINTS[Math.round((((degrees % 360) + 360) % 360) / 45) % 8]
function bearing({ x, y }: { x: number; y: number }) {
  if (Math.hypot(x - 50, y - 50) < 12) return "near the centre"
  return compass((Math.atan2(x - 50, 50 - y) * 180) / Math.PI)
}
function listed(words: string[]) {
  return words.length < 2
    ? words.join("")
    : `${words.slice(0, -1).join(", ")} and ${words[words.length - 1]}`
}
function counted(points: { x: number; y: number }[], noun: string) {
  return `${points.length} ${noun}${points.length === 1 ? "" : "s"}: ${listed(points.map(bearing))}.`
}
const MINIMAP_DESCRIPTION = `Facing ${compass(HEADING)}. ${counted([...MINIMAP_PINS], "quest marker")}`
const MAP_DESCRIPTION = `${counted(AREAS, "quest area")} ${counted(PINS, "map pin")}`

/*
 * no reference: from the game. The names are the tools' tooltips; the burst
 * and eye tools are lit in the screenshot. Gathering keeps the reference's
 * glyph, eight short rays round an open centre (x 10–31, y 78–98 on
 * neon-minimap-map-patch70-01), not a pick. Map Markers shows or hides the
 * pins and quest areas. The others would change layers this example has no
 * data for, so they keep the screenshot's state and say why.
 */
const TOOLS = [
  {
    key: "currents",
    label: "Aether Currents",
    glyph: "drop",
    pressed: false,
    note: "This example's map has no aether currents to show.",
  },
  {
    key: "gathering",
    label: "Gathering",
    glyph: "sun",
    pressed: true,
    note: "This example's map has no gathering points to hide.",
  },
  { key: "markers", label: "Map Markers", glyph: "eye" },
  {
    key: "text",
    label: "Place Names",
    glyph: "text",
    pressed: false,
    note: "This example's map has no place names to show.",
  },
  {
    key: "lock",
    label: "Lock Orientation",
    glyph: "lock",
    pressed: false,
    note: "This example's map doesn't rotate, so there's nothing to lock.",
  },
] as const satisfies readonly {
  key: string
  label: string
  glyph: string
  pressed?: boolean
  note?: string
}[]

/*
 * Glyphs on a 12px grid, drawn 1:1 in the 16px tools and mapped from
 * neon-minimap-map-patch70-01: a 10 × 8 frame, an arrow with an 8px head on a
 * 3px shaft, a 8 × 12 drop with a round hole low down, and a padlock whose
 * shackle is open on the left over an 8 × 6 body with a square keyhole.
 */
const GLYPHS: Record<string, React.ReactNode> = {
  size: (
    <path
      d="M1.5 2.5h9v7h-9z"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
    />
  ),
  up: <path d="M6 .2 10 7.2H7.5V12h-3V7.2H2z" fill="currentColor" />,
  drop: (
    <path
      d="M6 0C7.8 3 10 5.4 10 8.2a4 4 0 0 1-8 0C2 5.4 4.2 3 6 0zm0 6.3a1.8 1.8 0 1 0 0 3.6 1.8 1.8 0 0 0 0-3.6z"
      fill="currentColor"
      fillRule="evenodd"
    />
  ),
  sun: (
    <path
      d="M6 .8v2.4M6 8.8v2.4M.8 6h2.4M8.8 6h2.4M2.3 2.3l1.7 1.7M8 8l1.7 1.7M2.3 9.7 4 8M8 4l1.7-1.7"
      stroke="currentColor"
      strokeWidth="1.2"
      strokeLinecap="round"
    />
  ),
  eye: (
    <>
      <path
        d="M.8 6C2.4 3.4 4 2.4 6 2.4S9.6 3.4 11.2 6C9.6 8.6 8 9.6 6 9.6S2.4 8.6.8 6z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.2"
      />
      <circle cx="6" cy="6" r="1.8" fill="currentColor" />
    </>
  ),
  /* A slab-serif T, 8 × 10px, as the reference draws it. */
  text: (
    <path
      d="M2 1.5h8v3H9v-1H7v6.5h1.2v1.5H3.8V10H5V3.5H3v1H2z"
      fill="currentColor"
    />
  ),
  lock: (
    <>
      <path
        d="M2 5h8v6.5H2zM5 7.2v2h2v-2z"
        fill="currentColor"
        fillRule="evenodd"
      />
      <path
        d="M3.6 3.2v-.5a2.4 2.3 0 0 1 4.8 0V5.4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.3"
      />
    </>
  ),
}

function Glyph({ name }: { name: string }) {
  return (
    <svg viewBox="0 0 12 12" aria-hidden="true">
      {GLYPHS[name]}
    </svg>
  )
}

export default function MinimapDemo() {
  /* North stays up, as on the Gridania HUD; the cog turns the map with the camera instead. */
  const [rotate, setRotate] = React.useState(false)
  const [mapOpen, setMapOpen] = React.useState(true)
  const [zoom, setZoom] = React.useState(1)
  const [markers, setMarkers] = React.useState(true)
  const [note, post, revision] = useStageNote()
  /* Reopening moves focus into the Map, to its close button. */
  const mapRef = React.useRef<HTMLElement>(null)
  const reopened = React.useRef(false)
  React.useEffect(() => {
    if (mapOpen && reopened.current)
      mapRef.current
        ?.querySelector<HTMLButtonElement>("[data-window-close]")
        ?.focus()
  }, [mapOpen])
  return (
    <div className="flex flex-col">
      <div className="flex shrink-0 items-start gap-8">
        <Minimap className="shrink-0 [--minimap-size:13rem]">
          <MinimapMap
            rotation={rotate ? -HEADING : 0}
            description={MINIMAP_DESCRIPTION}
          >
            <MinimapTerrain />
            {/* The quest pin sits on the player and hides the arrow; only the view cone shows. */}
            <MinimapMarker x={51} y={50}>
              <MinimapPlayer
                heading={HEADING}
                className="size-3 [&>svg]:size-3"
              />
            </MinimapMarker>
            {MINIMAP_PINS.map((pin) => (
              <MinimapMarker key={pin.tone} x={pin.x} y={pin.y}>
                <MinimapPin tone={pin.tone} />
              </MinimapMarker>
            ))}
          </MinimapMap>
          <MinimapControls>
            <MinimapWeather aria-label="Clear Skies" role="img" />
            <MinimapZoom>
              <MinimapZoomIn />
              <MinimapZoomOut />
            </MinimapZoom>
            {/* no reference: from the game. The cog locks or frees the map's rotation. */}
            <MinimapSettings
              aria-label="Rotate minimap with camera"
              aria-pressed={rotate}
              onClick={() => setRotate((value) => !value)}
            />
          </MinimapControls>
          <MinimapCoordinates x={12.6} y={13.2} />
        </Minimap>
        {mapOpen ? (
          <AreaMap
            ref={mapRef}
            aria-label="Map"
            onClose={() => {
              /* The Map's notes go with it. */
              post("")
              setMapOpen(false)
            }}
          >
            <AreaMapView
              zoom={zoom}
              aria-label="Urqopacha map"
              description={
                markers ? MAP_DESCRIPTION : "Map markers are hidden."
              }
            >
              <AreaMapTerrain />
              {markers ? (
                <>
                  {AREAS.map((area) => (
                    <React.Fragment key={area.x}>
                      <AreaMapArea {...area} />
                      <AreaMapMarker x={area.x} y={area.y}>
                        <AreaMapQuill />
                      </AreaMapMarker>
                    </React.Fragment>
                  ))}
                  {PINS.map((pin) => (
                    <AreaMapMarker key={pin.x} {...pin}>
                      <AreaMapPin />
                    </AreaMapMarker>
                  ))}
                </>
              ) : null}
            </AreaMapView>
            <AreaMapZones>
              <AreaMapZone
                aria-label="Yok Tural areas"
                label="Yok Tural"
                onClick={() =>
                  post(
                    "Opens the list of Yok Tural's areas. Not part of this example."
                  )
                }
              />
              <AreaMapZone
                aria-label="Urqopacha maps"
                label="Urqopacha"
                onClick={() =>
                  post(
                    "Opens the list of Urqopacha's maps. Not part of this example."
                  )
                }
              >
                <AreaMapWing />
              </AreaMapZone>
              <AreaMapSubzone />
              <AreaMapSubzone />
            </AreaMapZones>
            <AreaMapTools>
              {/* The reference doesn't show these two tools' tooltips, so they're named by their glyphs. */}
              <AreaMapTool
                aria-label="Rectangle"
                onClick={() =>
                  post(
                    "Switches the Map to its other window size. Not part of this example."
                  )
                }
              >
                <Glyph name="size" />
              </AreaMapTool>
              <AreaMapTool
                aria-label="Up arrow"
                onClick={() =>
                  post(
                    "Opens the Yok Tural region map. Not part of this example."
                  )
                }
              >
                <Glyph name="up" />
              </AreaMapTool>
              {/*
               * Only Map Markers changes the view; the rest keep their state and
               * post why. From Gathering down, the reference spaces the tools 8px
               * apart, not 6px (face tops at 56, 80, 104, 128, 152 of the window).
               */}
              {TOOLS.map((tool, index) => (
                <AreaMapTool
                  key={tool.key}
                  className={index > 0 ? "mt-0.5" : undefined}
                  aria-label={tool.label}
                  aria-pressed={"pressed" in tool ? tool.pressed : markers}
                  onClick={() => {
                    if ("note" in tool) {
                      post(tool.note)
                      return
                    }
                    setMarkers((on) => !on)
                    post("")
                  }}
                >
                  <Glyph name={tool.glyph} />
                </AreaMapTool>
              ))}
              <AreaMapZoom
                zoom={zoom}
                min={0.4}
                max={1.45}
                step={0.15}
                onZoomChange={setZoom}
              />
            </AreaMapTools>
          </AreaMap>
        ) : (
          // Mounts only after Close, so focus lands here instead of on the page.
          <Button
            autoFocus
            onClick={() => {
              reopened.current = true
              setMapOpen(true)
            }}
          >
            Map
          </Button>
        )}
      </div>
      <StageNote revision={revision}>{note}</StageNote>
    </div>
  )
}
