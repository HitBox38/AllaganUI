"use client"

import {
  Playground,
  attrs,
  hiddenState,
  jsxText,
} from "@/app/_components/playground"
import {
  LimitBreak,
  LimitBreakLabel,
  type LimitBreakBarCount,
} from "@/registry/allagan/ui/limit-break"

/* One bar solo or in a light party, two in some duties, three in a full party. */
const PARTIES = [
  { value: "1", label: "1 bar (light party)" },
  { value: "2", label: "2 bars" },
  { value: "3", label: "3 bars (full party)" },
] as const

export default function LimitBreakPlayground() {
  return (
    <Playground
      states={{
        value: {
          type: "number",
          min: 0,
          max: 3,
          step: 0.05,
          default: 1,
          note: "The charge, counted in bars. Each bar fills blue and turns gold when full; it stops at the number of bars.",
        },
        hidden: hiddenState,
      }}
      controls={{
        bars: { type: "select", options: PARTIES, default: "1" },
        label: { type: "text", default: "Limit Break" },
        showLabel: { type: "boolean", default: true },
      }}
      render={({ value, hidden, bars, label, showLabel }) => (
        <LimitBreak
          value={value}
          bars={Number(bars) as LimitBreakBarCount}
          aria-label={showLabel ? undefined : label}
          hidden={hidden}
        >
          {showLabel ? <LimitBreakLabel>{label}</LimitBreakLabel> : null}
        </LimitBreak>
      )}
      code={({ value, hidden, bars, label, showLabel }) => {
        // The meter clamps the charge to the bar count.
        const count = Number(bars)
        const props = attrs(
          { value: Math.min(value, count), bars: count, hidden },
          { bars: 1 }
        )
        return showLabel
          ? `<LimitBreak${props}>\n  <LimitBreakLabel>${jsxText(label)}</LimitBreakLabel>\n</LimitBreak>`
          : `<LimitBreak${props}${attrs({ "aria-label": label })} />`
      }}
    />
  )
}
