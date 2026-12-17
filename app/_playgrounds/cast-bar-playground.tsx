"use client"

import { Playground, attrs } from "@/app/_components/playground"
import {
  CastBar,
  CastBarInterrupted,
  CastBarName,
  CastBarTime,
} from "@/registry/allagan/ui/cast-bar"

export default function CastBarPlayground() {
  return (
    <Playground
      controls={{
        variant: {
          type: "select",
          options: ["enemy", "player"],
          default: "enemy",
        },
        value: {
          type: "number",
          label: "Progress",
          min: 0,
          max: 100,
          default: 25,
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
        interruptible: { type: "boolean", default: true },
        interrupted: { type: "boolean", default: false },
      }}
      stageClassName="min-h-56"
      render={({
        variant,
        value,
        action,
        castTime,
        interruptible,
        interrupted,
      }) => {
        const player = variant === "player"
        return (
          <div className="flex flex-col items-center gap-10">
            <CastBar
              variant={variant}
              value={value}
              interruptible={interruptible}
              interrupted={interrupted}
            >
              <CastBarName>{action}</CastBarName>
              {player ? (
                <CastBarTime seconds={castTime * (1 - value / 100)} />
              ) : null}
            </CastBar>
            {interrupted && !player ? <CastBarInterrupted /> : null}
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
      }) => {
        const player = variant === "player"
        const props = attrs(
          { variant, value, interruptible, interrupted },
          { variant: "enemy", interruptible: false, interrupted: false }
        )
        const time = player
          ? `\n  <CastBarTime seconds={${Number((castTime * (1 - value / 100)).toFixed(2))}} />`
          : ""
        const bar = `<CastBar${props}>\n  <CastBarName>${action}</CastBarName>${time}\n</CastBar>`
        return interrupted && !player ? `${bar}\n<CastBarInterrupted />` : bar
      }}
    />
  )
}
