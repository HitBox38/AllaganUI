"use client"

import type * as React from "react"

import {
  Playground,
  attrs,
  controlled,
  hiddenState,
  stateLine,
} from "@/app/_components/playground"
import {
  Minimap,
  MinimapArea,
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

/* The minimap's pins on the Gridania HUD: west, east, and one by the player. */
const PINS = [
  { x: 10, y: 42, tone: "msq" },
  { x: 86, y: 38, tone: "complete" },
  { x: 62, y: 70, tone: "quest" },
] as const
const PINS_SOURCE = `const pins = [
${PINS.map(({ x, y, tone }) => `  { x: ${x}, y: ${y}, tone: "${tone}" },`).join("\n")}
] as const

`

export default function MinimapPlayground() {
  return (
    <Playground
      states={{
        zoom: {
          type: "number",
          min: 1,
          max: 3,
          step: 0.5,
          default: 1,
          note: "How close the map is. The + and - buttons set it too, and stop working at either end.",
        },
        heading: {
          type: "number",
          of: "MinimapPlayer",
          min: -180,
          max: 180,
          default: -38,
          note: "Which way the player's arrow and view cone point, in degrees.",
        },
        settingsDisabled: {
          type: "boolean",
          prop: "disabled",
          of: "MinimapSettings",
          default: false,
          note: "Dims the cog and ignores clicks. The zoom buttons take the same prop.",
        },
        hidden: hiddenState,
      }}
      controls={{
        rotate: {
          type: "boolean",
          label: "Rotate with camera",
          default: false,
        },
        size: {
          type: "number",
          label: "Size (rem)",
          min: 8,
          max: 16,
          step: 0.5,
          default: 13,
        },
        pins: { type: "boolean", label: "Quest pins", default: true },
        area: { type: "boolean", label: "Quest area", default: false },
      }}
      stageClassName="min-h-80"
      render={(
        { zoom, heading, settingsDisabled, hidden, rotate, size, pins, area },
        set
      ) => (
        <Minimap
          zoom={zoom}
          onZoomChange={(next) => set("zoom", next)}
          hidden={hidden}
          style={{ "--minimap-size": `${size}rem` } as React.CSSProperties}
        >
          <MinimapMap rotation={rotate ? -heading : 0}>
            <MinimapTerrain />
            {area ? <MinimapArea x={30} y={66} radius={14} /> : null}
            <MinimapMarker x={51} y={50}>
              <MinimapPlayer heading={heading} />
            </MinimapMarker>
            {pins
              ? PINS.map((pin) => (
                  <MinimapMarker key={pin.tone} x={pin.x} y={pin.y}>
                    <MinimapPin tone={pin.tone} />
                  </MinimapMarker>
                ))
              : null}
          </MinimapMap>
          <MinimapControls>
            <MinimapWeather aria-label="Clear Skies" role="img" />
            <MinimapZoom>
              <MinimapZoomIn />
              <MinimapZoomOut />
            </MinimapZoom>
            <MinimapSettings disabled={settingsDisabled} />
          </MinimapControls>
          <MinimapCoordinates x={12.6} y={13.2} />
        </Minimap>
      )}
      code={({
        zoom,
        heading,
        settingsDisabled,
        hidden,
        rotate,
        size,
        pins,
        area,
      }) => {
        const root = attrs({
          ...controlled("zoom", "onZoomChange"),
          hidden,
          className: size === 11 ? undefined : `[--minimap-size:${size}rem]`,
        })
        const map = attrs(
          { rotation: rotate ? -heading : undefined },
          { rotation: 0 }
        )
        return `${stateLine("zoom", zoom)}${pins ? PINS_SOURCE : ""}<Minimap${root}>\n  <MinimapMap${map}>\n    <MinimapTerrain />${
          area ? "\n    <MinimapArea x={30} y={66} radius={14} />" : ""
        }\n    <MinimapMarker x={51} y={50}>\n      <MinimapPlayer${attrs(
          { heading },
          { heading: 0 }
        )} />\n    </MinimapMarker>${
          pins
            ? "\n    {pins.map((pin) => (\n      <MinimapMarker key={pin.tone} x={pin.x} y={pin.y}>\n        <MinimapPin tone={pin.tone} />\n      </MinimapMarker>\n    ))}"
            : ""
        }\n  </MinimapMap>\n  <MinimapControls>\n    <MinimapWeather aria-label="Clear Skies" role="img" />\n    <MinimapZoom>\n      <MinimapZoomIn />\n      <MinimapZoomOut />\n    </MinimapZoom>\n    <MinimapSettings${attrs({ disabled: settingsDisabled })} />\n  </MinimapControls>\n  <MinimapCoordinates x={12.6} y={13.2} />\n</Minimap>`
      }}
    />
  )
}
