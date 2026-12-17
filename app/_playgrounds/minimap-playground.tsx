"use client"

import type * as React from "react"

import { Playground, attrs } from "@/app/_components/playground"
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

export default function MinimapPlayground() {
  return (
    <Playground
      controls={{
        zoom: { type: "number", min: 1, max: 3, step: 0.5, default: 1 },
        heading: {
          type: "number",
          label: "Heading (°)",
          min: -180,
          max: 180,
          default: -38,
        },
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
      render={({ zoom, heading, rotate, size, pins, area }) => (
        /* Remounted when the zoom control changes, so its buttons still work. */
        <Minimap
          key={zoom}
          defaultZoom={zoom}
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
            <MinimapSettings />
          </MinimapControls>
          <MinimapCoordinates x={12.6} y={13.2} />
        </Minimap>
      )}
      code={({ zoom, heading, rotate, size, pins, area }) => {
        const root = attrs(
          {
            defaultZoom: zoom,
            className: size === 11 ? undefined : `[--minimap-size:${size}rem]`,
          },
          { defaultZoom: 1 }
        )
        const map = attrs(
          { rotation: rotate ? -heading : undefined },
          { rotation: 0 }
        )
        return `<Minimap${root}>\n  <MinimapMap${map}>\n    <MinimapTerrain />${
          area ? "\n    <MinimapArea x={30} y={66} radius={14} />" : ""
        }\n    <MinimapMarker x={51} y={50}>\n      <MinimapPlayer${attrs(
          { heading },
          { heading: 0 }
        )} />\n    </MinimapMarker>${
          pins
            ? "\n    {pins.map((pin) => (\n      <MinimapMarker key={pin.tone} x={pin.x} y={pin.y}>\n        <MinimapPin tone={pin.tone} />\n      </MinimapMarker>\n    ))}"
            : ""
        }\n  </MinimapMap>\n  <MinimapControls>\n    <MinimapWeather aria-label="Clear Skies" role="img" />\n    <MinimapZoom>\n      <MinimapZoomIn />\n      <MinimapZoomOut />\n    </MinimapZoom>\n    <MinimapSettings />\n  </MinimapControls>\n  <MinimapCoordinates x={12.6} y={13.2} />\n</Minimap>`
      }}
    />
  )
}
