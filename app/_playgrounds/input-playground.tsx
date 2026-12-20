"use client"

import {
  Playground,
  attrs,
  controlled,
  hiddenState,
  stateLine,
} from "@/app/_components/playground"
import { Input } from "@/registry/allagan/ui/input"

export default function InputPlayground() {
  return (
    <Playground
      states={{
        value: {
          type: "text",
          default: "Ether",
          note: "The text in the field. Type in either one and the other follows.",
        },
        disabled: {
          type: "boolean",
          default: false,
          note: "Fades the field and takes it out of reach of the mouse and the keyboard.",
        },
        readOnly: {
          type: "boolean",
          default: false,
          note: "Keeps the text selectable but stops typing.",
        },
        invalid: {
          type: "boolean",
          prop: "aria-invalid",
          default: false,
          note: "Rings the field in red and reports the mistake to screen readers.",
        },
        hidden: hiddenState,
      }}
      controls={{
        variant: {
          type: "select",
          options: ["default", "chat"],
          default: "default",
        },
        placeholder: { type: "text", default: "Filtered Term" },
      }}
      render={(
        { value, disabled, readOnly, invalid, hidden, variant, placeholder },
        set
      ) => (
        <Input
          variant={variant}
          value={value}
          onValueChange={(next) => set("value", next)}
          placeholder={placeholder || undefined}
          disabled={disabled}
          readOnly={readOnly}
          aria-invalid={invalid || undefined}
          hidden={hidden}
          aria-label="Filtered Term"
          className="w-64"
        />
      )}
      code={({
        value,
        disabled,
        readOnly,
        invalid,
        hidden,
        variant,
        placeholder,
      }) =>
        `${stateLine("value", value)}<Input${attrs(
          {
            variant,
            ...controlled("value", "onValueChange"),
            placeholder,
            disabled,
            readOnly,
            "aria-invalid": invalid,
            hidden,
            "aria-label": "Filtered Term",
            className: "w-64",
          },
          {
            variant: "default",
            placeholder: "",
            disabled: false,
            readOnly: false,
            "aria-invalid": false,
          }
        )} />`
      }
    />
  )
}
