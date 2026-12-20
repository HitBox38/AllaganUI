"use client"

import {
  Playground,
  attrs,
  hiddenState,
  jsxText,
} from "@/app/_components/playground"
import {
  CastBar,
  CastBarInterrupted,
  CastBarName,
  CastBarTime,
} from "@/registry/allagan/ui/cast-bar"

export default function CastBarPlayground() {
  return (
    <Playground
      states={{
        value: {
          type: "number",
          min: 0,
          max: 100,
          default: 25,
          note: "How far the cast has got. A full bar flares once as the action goes off.",
        },
        interruptible: {
          type: "boolean",
          default: true,
          note: "A faint ring around an enemy's cast that you can stop. The player's bar never draws it.",
        },
        interrupted: {
          type: "boolean",
          default: false,
          note: "The cast was stopped: the bar flashes red and its fill greys out.",
        },
        hidden: hiddenState,
      }}
      controls={{
        variant: {
          type: "select",
          options: ["enemy", "player"],
          default: "enemy",
        },
        action: { type: "text", default: "Thunder" },
        castTime: {
          type: "number",
          label: "Cast time (player)",
          min: 0.5,
          max: 5,
          step: 0.5,
          default: 2.5,
        },
      }}
      stageClassName="min-h-56"
      render={({
        variant,
        value,
        action,
        castTime,
        interruptible,
        interrupted,
        hidden,
      }) => {
        const player = variant === "player"
        return (
          <div className="flex flex-col items-center gap-10">
            <CastBar
              variant={variant}
              value={value}
              interruptible={interruptible}
              interrupted={interrupted}
              hidden={hidden}
            >
              <CastBarName>{action}</CastBarName>
              {player ? (
                <CastBarTime seconds={castTime * (1 - value / 100)} />
              ) : null}
            </CastBar>
            {interrupted && !player ? (
              <CastBarInterrupted hidden={hidden} />
            ) : null}
          </div>
        )
      }}
      code={({
        variant,
        value,
        action,
        castTime,
        interruptible,
        interrupted,
        hidden,
      }) => {
        const player = variant === "player"
        const props = attrs(
          { variant, value, interruptible, interrupted, hidden },
          { variant: "enemy", interruptible: false, interrupted: false }
        )
        const time = player
          ? `\n  <CastBarTime seconds={${Number((castTime * (1 - value / 100)).toFixed(2))}} />`
          : ""
        const bar = `<CastBar${props}>\n  <CastBarName>${jsxText(action)}</CastBarName>${time}\n</CastBar>`
        return interrupted && !player
          ? `<>\n  ${bar.replaceAll("\n", "\n  ")}\n  <CastBarInterrupted${attrs({ hidden })} />\n</>`
          : bar
      }}
    />
  )
}
