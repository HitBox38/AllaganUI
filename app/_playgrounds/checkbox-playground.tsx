"use client"

import {
  Playground,
  attrs,
  controlled,
  hiddenState,
  jsxText,
  stateLine,
} from "@/app/_components/playground"
import { Checkbox } from "@/registry/allagan/ui/checkbox"

const CHECKED = ["false", "true", "indeterminate"] as const

const checkedValue = (value: (typeof CHECKED)[number]) =>
  value === "indeterminate" ? value : value === "true"

export default function CheckboxPlayground() {
  return (
    <Playground
      framed
      states={{
        checked: {
          type: "select",
          options: CHECKED,
          default: "true",
          note: "Fills the box, or marks a group that is only partly on. Click the box and this follows.",
        },
        disabled: {
          type: "boolean",
          default: false,
          note: "Dims the box and ignores clicks and the keyboard.",
        },
        hidden: hiddenState,
      }}
      controls={{
        label: { type: "text", default: "Enable action change." },
      }}
      render={({ checked, disabled, hidden, label }, set) => (
        <label
          hidden={hidden}
          className="flex items-center gap-2 text-[0.9375rem] xiv-outline"
        >
          <Checkbox
            checked={checkedValue(checked)}
            onCheckedChange={(next) =>
              set("checked", next === "indeterminate" ? next : `${next}`)
            }
            disabled={disabled}
          />
          {label}
        </label>
      )}
      code={({ checked, disabled, hidden, label }) =>
        `${stateLine("checked", checkedValue(checked), 'boolean | "indeterminate"')}<label${attrs(
          {
            hidden,
          }
        )} className="flex items-center gap-2 text-[0.9375rem] xiv-outline">\n  <Checkbox${attrs(
          { ...controlled("checked", "onCheckedChange"), disabled }
        )} />\n  ${jsxText(label)}\n</label>`
      }
    />
  )
}
