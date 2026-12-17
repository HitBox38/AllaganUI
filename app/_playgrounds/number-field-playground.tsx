"use client"

import { Playground, attrs } from "@/app/_components/playground"
import {
  NumberField,
  NumberFieldDecrement,
  NumberFieldGroup,
  NumberFieldIncrement,
  NumberFieldInput,
  NumberFieldScrubArea,
} from "@/registry/allagan/ui/number-field"

export default function NumberFieldPlayground() {
  return (
    <Playground
      controls={{
        defaultValue: { type: "number", min: 1, max: 100, default: 16 },
        min: { type: "number", min: 1, max: 50, default: 1 },
        max: { type: "number", min: 50, max: 100, default: 100 },
        step: { type: "number", min: 1, max: 10, default: 1 },
        label: { type: "text", default: "Lv." },
        disabled: { type: "boolean", default: false },
        readOnly: { type: "boolean", default: false },
      }}
      render={({ defaultValue, min, max, step, label, disabled, readOnly }) => (
        <NumberField
          /* Remount so a new default value or range starts over. */
          key={`${defaultValue}-${min}-${max}-${step}`}
          defaultValue={defaultValue}
          min={min}
          max={max}
          step={step}
          disabled={disabled}
          readOnly={readOnly}
        >
          {label ? <NumberFieldScrubArea>{label}</NumberFieldScrubArea> : null}
          <NumberFieldGroup>
            <NumberFieldInput aria-label="Armor minimum level" />
            <NumberFieldIncrement />
            <NumberFieldDecrement />
          </NumberFieldGroup>
        </NumberField>
      )}
      code={({ defaultValue, min, max, step, label, disabled, readOnly }) =>
        `<NumberField${attrs(
          { defaultValue, min, max, step, disabled, readOnly },
          { step: 1, disabled: false, readOnly: false }
        )}>\n${
          label
            ? `  <NumberFieldScrubArea>${label}</NumberFieldScrubArea>\n`
            : ""
        }  <NumberFieldGroup>\n    <NumberFieldInput aria-label="Armor minimum level" />\n    <NumberFieldIncrement />\n    <NumberFieldDecrement />\n  </NumberFieldGroup>\n</NumberField>`
      }
    />
  )
}
