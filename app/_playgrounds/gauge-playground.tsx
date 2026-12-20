"use client"

import {
  Playground,
  attrs,
  hiddenState,
  jsxText,
} from "@/app/_components/playground"
import {
  GAUGE_TONES,
  Gauge,
  GaugeLabel,
  GaugeValue,
  type GaugeTone,
} from "@/registry/allagan/ui/gauge"

const TONES = Object.keys(GAUGE_TONES) as GaugeTone[]

export default function GaugePlayground() {
  return (
    <Playground
      states={{
        value: {
          type: "number",
          min: 0,
          max: 100,
          default: 72,
          note: "How full the bar is. A drop leaves a pale trail that drains away; on exp a gain lights up instead.",
        },
        hidden: hiddenState,
      }}
      controls={{
        tone: { type: "select", options: TONES, default: "hp" },
        variant: {
          type: "select",
          options: ["framed", "glow", "line"],
          default: "framed",
        },
        size: {
          type: "select",
          options: ["xs", "sm", "default", "lg"],
          default: "default",
        },
        label: { type: "text", default: "HP" },
        showValue: { type: "boolean", default: true },
      }}
      render={({ value, hidden, tone, variant, size, label, showValue }) => (
        <Gauge
          value={value}
          tone={tone}
          variant={variant}
          size={size}
          hidden={hidden}
          className="w-56"
        >
          <div className="flex items-baseline justify-between">
            <GaugeLabel>{label}</GaugeLabel>
            {showValue ? <GaugeValue /> : null}
          </div>
        </Gauge>
      )}
      code={({ value, hidden, tone, variant, size, label, showValue }) =>
        `<Gauge${attrs(
          { value, tone, variant, size, hidden },
          { tone: "hp", variant: "framed", size: "default" }
        )}>\n  <div className="flex items-baseline justify-between">\n    <GaugeLabel>${jsxText(label)}</GaugeLabel>${
          showValue ? "\n    <GaugeValue />" : ""
        }\n  </div>\n</Gauge>`
      }
    />
  )
}
