"use client"

import {
  Playground,
  attrs,
  controlled,
  hiddenState,
  stateLine,
} from "@/app/_components/playground"
import { RadioGroup, RadioGroupItem } from "@/registry/allagan/ui/radio-group"

/* The hotbar layouts from Character Configuration's Display page. */
const LAYOUTS = ["12x1", "6x2", "4x3", "3x4", "2x6", "1x12"] as const

const GROUP = "grid-flow-col gap-1.5 sm:gap-3"
const LABEL = "flex flex-col items-center gap-1 text-sm xiv-outline"

export default function RadioGroupPlayground() {
  return (
    <Playground
      framed
      states={{
        value: {
          type: "select",
          options: LAYOUTS,
          default: "12x1",
          note: "The radio that holds the gold orb. Choose one in the group and this follows.",
        },
        disabled: {
          type: "boolean",
          default: false,
          note: "Fades every radio and ignores the mouse and the keyboard.",
        },
        readOnly: {
          type: "boolean",
          default: false,
          note: "Looks the same and can be focused, but the choice no longer moves.",
        },
        disabledItem: {
          type: "select",
          prop: "disabled",
          of: "RadioGroupItem",
          options: [{ value: "none", label: "None" }, ...LAYOUTS],
          default: "none",
          note: "Fades the radio picked here; the arrow keys skip it.",
        },
        hidden: hiddenState,
      }}
      controls={{
        labels: { type: "boolean", label: "Visible labels", default: true },
      }}
      render={(
        { value, disabled, readOnly, disabledItem, hidden, labels },
        set
      ) => (
        <RadioGroup
          value={value}
          onValueChange={(next) => {
            const layout = LAYOUTS.find((option) => option === next)
            if (layout) set("value", layout)
          }}
          disabled={disabled}
          readOnly={readOnly}
          hidden={hidden}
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
      code={({ value, disabled, readOnly, disabledItem, hidden, labels }) => {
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
          `${stateLine("value", value, "string | null")}<RadioGroup${attrs(
            {
              ...controlled("value", "onValueChange"),
              disabled,
              readOnly,
              hidden,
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
