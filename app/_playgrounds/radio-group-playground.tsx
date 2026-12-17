"use client"

import { Playground, attrs } from "@/app/_components/playground"
import { RadioGroup, RadioGroupItem } from "@/registry/allagan/ui/radio-group"

/* The hotbar layouts from Character Configuration's Display page. */
const LAYOUTS = ["12x1", "6x2", "4x3", "3x4", "2x6", "1x12"] as const

const GROUP = "grid-flow-col gap-3"
const LABEL = "flex flex-col items-center gap-1 text-sm xiv-outline"

export default function RadioGroupPlayground() {
  return (
    <Playground
      controls={{
        defaultValue: {
          type: "select",
          label: "Default value",
          options: LAYOUTS,
          default: "12x1",
        },
        disabledItem: {
          type: "select",
          label: "Disabled item",
          options: [{ value: "none", label: "None" }, ...LAYOUTS],
          default: "none",
        },
        labels: { type: "boolean", label: "Visible labels", default: true },
        disabled: { type: "boolean", default: false },
      }}
      render={({ defaultValue, disabledItem, labels, disabled }) => (
        /* Keyed so a new default value takes effect; the radios stay usable. */
        <RadioGroup
          key={defaultValue}
          defaultValue={defaultValue}
          disabled={disabled}
          aria-label="Hotbar 1 layout"
          className={GROUP}
        >
          {LAYOUTS.map((layout) =>
            labels ? (
              <label key={layout} className={LABEL}>
                <RadioGroupItem
                  value={layout}
                  disabled={layout === disabledItem}
                />
                {layout}
              </label>
            ) : (
              <RadioGroupItem
                key={layout}
                value={layout}
                aria-label={layout}
                disabled={layout === disabledItem}
              />
            )
          )}
        </RadioGroup>
      )}
      code={({ defaultValue, disabledItem, labels, disabled }) => {
        const items = LAYOUTS.map((layout) => {
          const props = attrs(
            {
              value: layout,
              "aria-label": labels ? undefined : layout,
              disabled: layout === disabledItem,
            },
            { disabled: false }
          )
          return labels
            ? `  <label className="${LABEL}">\n    <RadioGroupItem${props} />\n    ${layout}\n  </label>`
            : `  <RadioGroupItem${props} />`
        })
        return [
          `<RadioGroup${attrs(
            {
              defaultValue,
              disabled,
              "aria-label": "Hotbar 1 layout",
              className: GROUP,
            },
            { disabled: false }
          )}>`,
          ...items,
          "</RadioGroup>",
        ].join("\n")
      }}
    />
  )
}
