"use client"

import { Playground, attrs } from "@/app/_components/playground"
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
      controls={{
        value: { type: "number", min: 0, max: 100, default: 72 },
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
      render={({ value, tone, variant, size, label, showValue }) => (
        <Gauge
          value={value}
          tone={tone}
          variant={variant}
          size={size}
          className="w-56"
        >
          <div className="flex items-baseline justify-between">
            <GaugeLabel>{label}</GaugeLabel>
            {showValue ? <GaugeValue /> : null}
          </div>
        </Gauge>
      )}
      code={({ value, tone, variant, size, label, showValue }) =>
        `<Gauge${attrs(
          { value, tone, variant, size },
          { tone: "hp", variant: "framed", size: "default" }
        )}>\n  <div className="flex items-baseline justify-between">\n    <GaugeLabel>${label}</GaugeLabel>${
          showValue ? "\n    <GaugeValue />" : ""
        }\n  </div>\n</Gauge>`
      }
    />
  )
}
