"use client"

import {
  Playground,
  attrs,
  hiddenState,
  jsxText,
} from "@/app/_components/playground"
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
      states={{
        hp: {
          type: "number",
          prop: "value",
          of: "TargetBarHp",
          min: 0,
          max: 100,
          step: 0.1,
          default: 77,
          note: "The target's HP left. A hit leaves a brighter trail that drains away.",
        },
        targetHp: {
          type: "number",
          prop: "value",
          of: "TargetBarHp",
          min: 0,
          max: 100,
          default: 42,
          note: "The HP left of the target's own target, in the bar past the arrow.",
        },
        hidden: hiddenState,
      }}
      controls={{
        name: { type: "text", default: "Black Eft" },
        tone: {
          type: "select",
          options: ["enemy", "player"],
          default: "enemy",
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
      render={({
        hp,
        targetHp,
        hidden,
        name,
        tone,
        readout,
        marker,
        targetOfTarget,
      }) => (
        <TargetBar aria-label="Target" hidden={hidden}>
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
                <TargetBarHp value={targetHp} />
              </TargetBarTarget>
            </>
          ) : null}
        </TargetBar>
      )}
      code={({
        hp: raw,
        targetHp,
        hidden,
        name,
        tone,
        readout,
        marker,
        targetOfTarget,
      }) => {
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
    <TargetBarHp value={${targetHp}} />
  </TargetBarTarget>`
          : ""
        return `<TargetBar aria-label="Target"${attrs({ hidden })}>
  <TargetBarTarget${attrs({ tone }, { tone: "enemy" })}>
    <TargetBarHeader>
      ${readoutLine}${markerLine}
      <TargetBarName>${jsxText(name)}</TargetBarName>
    </TargetBarHeader>
    <TargetBarHp value={${hp}} />
  </TargetBarTarget>${tot}
</TargetBar>`
      }}
    />
  )
}
