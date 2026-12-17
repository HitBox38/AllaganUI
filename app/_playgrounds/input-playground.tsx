"use client"

import { Playground, attrs } from "@/app/_components/playground"
import { Input } from "@/registry/allagan/ui/input"

export default function InputPlayground() {
  return (
    <Playground
      controls={{
        variant: {
          type: "select",
          options: ["default", "chat"],
          default: "default",
        },
        defaultValue: { type: "text", default: "Ether" },
        placeholder: { type: "text", default: "Filtered Term" },
        disabled: { type: "boolean", default: false },
        readOnly: { type: "boolean", default: false },
        invalid: { type: "boolean", default: false },
      }}
      render={({
        variant,
        defaultValue,
        placeholder,
        disabled,
        readOnly,
        invalid,
      }) => (
        <Input
          /* Remount so a new default value shows. */
          key={defaultValue}
          variant={variant}
          defaultValue={defaultValue}
          placeholder={placeholder || undefined}
          disabled={disabled}
          readOnly={readOnly}
          aria-invalid={invalid || undefined}
          aria-label="Filtered Term"
          className="w-64"
        />
      )}
      code={({
        variant,
        defaultValue,
        placeholder,
        disabled,
        readOnly,
        invalid,
      }) =>
        `<Input${attrs(
          {
            variant,
            defaultValue,
            placeholder,
            disabled,
            readOnly,
            "aria-invalid": invalid,
            "aria-label": "Filtered Term",
            className: "w-64",
          },
          {
            variant: "default",
            defaultValue: "",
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
