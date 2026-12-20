"use client"

import {
  Playground,
  attrs,
  hiddenState,
  jsxText,
} from "@/app/_components/playground"
import { Spinner } from "@/registry/allagan/ui/spinner"

const SIZES = [
  { value: "size-4", label: "16px" },
  { value: "size-6", label: "24px" },
  { value: "size-[1.6875rem]", label: "27px" },
  { value: "size-10", label: "40px" },
] as const

/* strokeWidth 4.8 of the 12-unit radius is the default 40% band. */
const DEFAULT_THICKNESS = 4.8

export default function SpinnerPlayground() {
  return (
    <Playground
      framed
      states={{
        hidden: {
          ...hiddenState,
          note: "Takes it away once the data is ready. While it shows, screen readers read its label.",
        },
      }}
      controls={{
        size: { type: "select", options: SIZES, default: "size-[1.6875rem]" },
        strokeWidth: {
          type: "number",
          label: "Band thickness",
          min: 1,
          max: 12,
          step: 0.2,
          default: 5.4,
        },
        label: { type: "text", default: "Preparing data..." },
      }}
      render={({ hidden, size, strokeWidth, label }) => {
        const thickness = Math.round(strokeWidth * 10) / 10
        return (
          <div hidden={hidden} className="flex items-center gap-2.5">
            <Spinner
              className={size}
              strokeWidth={
                thickness === DEFAULT_THICKNESS ? undefined : thickness
              }
              aria-label={label || undefined}
            />
            {label ? (
              <span className="text-[0.8125rem] text-xiv-text-strong xiv-outline">
                {label}
              </span>
            ) : null}
          </div>
        )
      }}
      code={({ hidden, size, strokeWidth, label }) => {
        const thickness = Math.round(strokeWidth * 10) / 10
        const spinner = `<Spinner${attrs(
          {
            className: size,
            strokeWidth: thickness,
            "aria-label": label || undefined,
          },
          { className: "size-4", strokeWidth: DEFAULT_THICKNESS }
        )} />`
        const wrapper = `<div${attrs({ hidden })} className="flex items-center gap-2.5">`
        if (label)
          return `${wrapper}\n  ${spinner}\n  <span className="text-[0.8125rem] text-xiv-text-strong xiv-outline">\n    ${jsxText(label)}\n  </span>\n</div>`
        return hidden ? `${wrapper}\n  ${spinner}\n</div>` : spinner
      }}
    />
  )
}
