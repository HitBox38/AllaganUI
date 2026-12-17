"use client"

import { Playground, attrs } from "@/app/_components/playground"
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
      controls={{
        value: { type: "number", min: 0, max: 20, default: 3 },
        max: { type: "number", min: 1, max: 20, default: 4 },
        tone: { type: "select", options: ["none", ...TONES], default: "none" },
        label: { type: "text", default: "Integrity" },
        showValue: { type: "boolean", default: true },
        indeterminate: { type: "boolean", default: false },
      }}
      render={({ value, max, tone, label, showValue, indeterminate }) => (
        <Progress
          value={indeterminate ? null : Math.min(value, max)}
          max={max}
          tone={tone === "none" ? undefined : tone}
          className="w-[14.375rem]"
        >
          {label ? <ProgressLabel>{label}</ProgressLabel> : null}
          {showValue ? <ProgressValue /> : null}
        </Progress>
      )}
      code={({ value, max, tone, label, showValue, indeterminate }) => {
        const props = attrs(
          {
            value: indeterminate ? null : Math.min(value, max),
            max,
            tone: tone === "none" ? undefined : tone,
            className: "w-[14.375rem]",
          },
          { max: 100 }
        )
        const children = [
          label ? `  <ProgressLabel>${label}</ProgressLabel>` : "",
          showValue ? "  <ProgressValue />" : "",
        ].filter(Boolean)
        return children.length
          ? `<Progress${props}>\n${children.join("\n")}\n</Progress>`
          : `<Progress${props} />`
      }}
    />
  )
}
