"use client"

import { Playground, attrs } from "@/app/_components/playground"
import { Checkbox } from "@/registry/allagan/ui/checkbox"

const STATES = [
  { value: "unchecked", label: "Unchecked" },
  { value: "checked", label: "Checked" },
  { value: "indeterminate", label: "Indeterminate" },
] as const

const initial = (state: (typeof STATES)[number]["value"]) =>
  state === "checked"
    ? true
    : state === "indeterminate"
      ? ("indeterminate" as const)
      : undefined

export default function CheckboxPlayground() {
  return (
    <Playground
      controls={{
        defaultChecked: {
          type: "select",
          label: "Default state",
          options: STATES,
          default: "checked",
        },
        label: { type: "text", default: "Enable action change." },
        disabled: { type: "boolean", default: false },
      }}
      render={({ defaultChecked, label, disabled }) => (
        <label className="flex items-center gap-2 text-[0.9375rem] xiv-outline">
          {/* Keyed so a new default state takes effect; the box stays clickable. */}
          <Checkbox
            key={defaultChecked}
            defaultChecked={initial(defaultChecked)}
            disabled={disabled}
          />
          {label}
        </label>
      )}
      code={({ defaultChecked, label, disabled }) =>
        `<label className="flex items-center gap-2 text-[0.9375rem] xiv-outline">\n  <Checkbox${attrs(
          { defaultChecked: initial(defaultChecked), disabled },
          { disabled: false }
        )} />\n  ${label}\n</label>`
      }
    />
  )
}
