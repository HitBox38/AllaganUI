"use client"

import {
  Playground,
  attrs,
  controlled,
  hiddenState,
  jsxText,
  stateLine,
} from "@/app/_components/playground"
import {
  NumberField,
  NumberFieldDecrement,
  NumberFieldGroup,
  NumberFieldIncrement,
  NumberFieldInput,
  NumberFieldScrubArea,
} from "@/registry/allagan/ui/number-field"

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value))

export default function NumberFieldPlayground() {
  return (
    <Playground
      framed
      states={{
        value: {
          type: "number",
          min: 1,
          max: 100,
          default: 16,
          note: "The number in the box. The buttons, typing and dragging the label set it too.",
        },
        disabled: {
          type: "boolean",
          default: false,
          note: "Fades the box and its buttons and ignores the mouse and the keyboard.",
        },
        readOnly: {
          type: "boolean",
          default: false,
          note: "Keeps the number selectable but stops typing, dragging and both buttons.",
        },
        incrementDisabled: {
          type: "boolean",
          prop: "disabled",
          of: "NumberFieldIncrement",
          default: false,
          note: "Sinks the plus button alone, as it looks at the highest value.",
        },
        invalid: {
          type: "boolean",
          prop: "aria-invalid",
          of: "NumberFieldInput",
          default: false,
          note: "Rings the box in red and reports the mistake to screen readers.",
        },
        hidden: hiddenState,
      }}
      controls={{
        min: { type: "number", min: 1, max: 50, default: 1 },
        max: { type: "number", min: 50, max: 100, default: 100 },
        step: { type: "number", min: 1, max: 10, default: 1 },
        label: { type: "text", default: "Lv." },
      }}
      render={(
        {
          value,
          disabled,
          readOnly,
          incrementDisabled,
          invalid,
          hidden,
          min,
          max,
          step,
          label,
        },
        set
      ) => (
        <NumberField
          value={clamp(value, min, max)}
          onValueChange={(next, details) => {
            /* Emptying the box asks for null, which the state slider can't show: the last number stays. */
            if (next === null) details.cancel()
            else set("value", next)
          }}
          min={min}
          max={max}
          step={step}
          disabled={disabled}
          readOnly={readOnly}
          hidden={hidden}
        >
          {label ? <NumberFieldScrubArea>{label}</NumberFieldScrubArea> : null}
          <NumberFieldGroup>
            <NumberFieldInput
              aria-label="Armor minimum level"
              aria-invalid={invalid || undefined}
            />
            <NumberFieldIncrement disabled={incrementDisabled} />
            <NumberFieldDecrement />
          </NumberFieldGroup>
        </NumberField>
      )}
      code={({
        value,
        disabled,
        readOnly,
        incrementDisabled,
        invalid,
        hidden,
        min,
        max,
        step,
        label,
      }) =>
        `${stateLine("value", clamp(value, min, max), "number | null")}<NumberField${attrs(
          {
            ...controlled("value", "onValueChange"),
            min,
            max,
            step,
            disabled,
            readOnly,
            hidden,
          },
          { step: 1, disabled: false, readOnly: false }
        )}>\n${
          label
            ? `  <NumberFieldScrubArea>${jsxText(label)}</NumberFieldScrubArea>\n`
            : ""
        }  <NumberFieldGroup>\n    <NumberFieldInput aria-label="Armor minimum level"${attrs({ "aria-invalid": invalid })} />\n    <NumberFieldIncrement${attrs({ disabled: incrementDisabled })} />\n    <NumberFieldDecrement />\n  </NumberFieldGroup>\n</NumberField>`
      }
    />
  )
}
