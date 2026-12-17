"use client"

import { Playground, attrs } from "@/app/_components/playground"
import {
  TargetBar,
  TargetBarArrow,
  TargetBarHeader,
  TargetBarHp,
  TargetBarLevel,
  TargetBarMarker,
  TargetBarName,
  TargetBarPercent,
  TargetBarTarget,
} from "@/registry/allagan/ui/target-bar"

const MARKERS = [
  { value: "", label: "None" },
  { value: "A", label: "A" },
  { value: "B", label: "B" },
  { value: "C", label: "C" },
] as const

export default function TargetBarPlayground() {
  return (
    <Playground
      controls={{
        name: { type: "text", default: "Black Eft" },
        tone: {
          type: "select",
          options: ["enemy", "player"],
          default: "enemy",
        },
        hp: {
          type: "number",
          label: "HP %",
          min: 0,
          max: 100,
          step: 0.1,
          default: 77,
        },
        readout: {
          type: "select",
          options: [
            { value: "level", label: "Level" },
            { value: "percent", label: "HP percentage" },
          ],
          default: "level",
        },
        marker: { type: "select", options: MARKERS, default: "A" },
        targetOfTarget: { type: "boolean", default: true },
      }}
      render={({ name, tone, hp, readout, marker, targetOfTarget }) => (
        <TargetBar aria-label="Target">
          <TargetBarTarget tone={tone}>
            <TargetBarHeader>
              {readout === "level" ? (
                <TargetBarLevel>6</TargetBarLevel>
              ) : (
                <TargetBarPercent value={hp} />
              )}
              <TargetBarMarker>{marker}</TargetBarMarker>
              <TargetBarName>{name}</TargetBarName>
            </TargetBarHeader>
            <TargetBarHp value={hp} />
          </TargetBarTarget>
          {targetOfTarget ? (
            <>
              <TargetBarArrow />
              <TargetBarTarget
                tone="player"
                variant="target-of-target"
                aria-label="Target of target"
              >
                <TargetBarHeader>
                  <TargetBarName>Square Enix</TargetBarName>
                </TargetBarHeader>
                <TargetBarHp value={42} />
              </TargetBarTarget>
            </>
          ) : null}
        </TargetBar>
      )}
      code={({ name, tone, hp: raw, readout, marker, targetOfTarget }) => {
        const hp = Number(raw.toFixed(1))
        const readoutLine =
          readout === "level"
            ? "<TargetBarLevel>6</TargetBarLevel>"
            : `<TargetBarPercent value={${hp}} />`
        const markerLine = marker
          ? `\n      <TargetBarMarker>${marker}</TargetBarMarker>`
          : ""
        const tot = targetOfTarget
          ? `
  <TargetBarArrow />
  <TargetBarTarget tone="player" variant="target-of-target" aria-label="Target of target">
    <TargetBarHeader>
      <TargetBarName>Square Enix</TargetBarName>
    </TargetBarHeader>
    <TargetBarHp value={42} />
  </TargetBarTarget>`
          : ""
        return `<TargetBar aria-label="Target">
  <TargetBarTarget${attrs({ tone }, { tone: "enemy" })}>
    <TargetBarHeader>
      ${readoutLine}${markerLine}
      <TargetBarName>${name}</TargetBarName>
    </TargetBarHeader>
    <TargetBarHp value={${hp}} />
  </TargetBarTarget>${tot}
</TargetBar>`
      }}
    />
  )
}
