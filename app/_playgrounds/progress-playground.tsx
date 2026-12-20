"use client"

import {
  Playground,
  attrs,
  hiddenState,
  jsxText,
} from "@/app/_components/playground"
import { GAUGE_TONES, type GaugeTone } from "@/registry/allagan/ui/gauge"
import {
  Progress,
  ProgressLabel,
  ProgressValue,
} from "@/registry/allagan/ui/progress"

const TONES = Object.keys(GAUGE_TONES) as GaugeTone[]

export default function ProgressPlayground() {
  return (
    <Playground
      framed
      states={{
        value: {
          type: "number",
          min: 0,
          max: 20,
          default: 3,
          note: "How much of max is done: the fill and the count after it.",
        },
        indeterminate: {
          type: "boolean",
          prop: "value={null}",
          default: false,
          note: "Work is under way but nobody knows how far: a shine sweeps the bar in place of the fill.",
        },
        hidden: hiddenState,
      }}
      controls={{
        max: { type: "number", min: 1, max: 20, default: 4 },
        tone: { type: "select", options: ["none", ...TONES], default: "none" },
        label: { type: "text", default: "Integrity" },
        showValue: { type: "boolean", default: true },
      }}
      render={({
        value,
        indeterminate,
        hidden,
        max,
        tone,
        label,
        showValue,
      }) => (
        <Progress
          value={indeterminate ? null : Math.min(value, max)}
          max={max}
          tone={tone === "none" ? undefined : tone}
          hidden={hidden}
          className="w-[14.375rem] max-w-full"
        >
          {label ? <ProgressLabel>{label}</ProgressLabel> : null}
          {showValue ? <ProgressValue /> : null}
        </Progress>
      )}
      code={({ value, indeterminate, hidden, max, tone, label, showValue }) => {
        const props = attrs(
          {
            value: indeterminate ? null : Math.min(value, max),
            max,
            tone: tone === "none" ? undefined : tone,
            hidden,
            className: "w-[14.375rem] max-w-full",
          },
          { max: 100 }
        )
        const children = [
          label ? `  <ProgressLabel>${jsxText(label)}</ProgressLabel>` : "",
          showValue ? "  <ProgressValue />" : "",
        ].filter(Boolean)
        return children.length
          ? `<Progress${props}>\n${children.join("\n")}\n</Progress>`
          : `<Progress${props} />`
      }}
    />
  )
}
