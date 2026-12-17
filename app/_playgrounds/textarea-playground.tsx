"use client"

import { Playground, attrs } from "@/app/_components/playground"
import { Textarea } from "@/registry/allagan/ui/textarea"

export default function TextareaPlayground() {
  return (
    <Playground
      controls={{
        defaultValue: { type: "text", default: "Nice to meet you." },
        placeholder: { type: "text", default: "Comment" },
        rows: { type: "number", min: 1, max: 6, default: 2 },
        disabled: { type: "boolean", default: false },
        readOnly: { type: "boolean", default: false },
        invalid: { type: "boolean", default: false },
      }}
      render={({
        defaultValue,
        placeholder,
        rows,
        disabled,
        readOnly,
        invalid,
      }) => (
        <Textarea
          /* Remount so a new default value shows. */
          key={defaultValue}
          defaultValue={defaultValue}
          placeholder={placeholder || undefined}
          rows={rows}
          disabled={disabled}
          readOnly={readOnly}
          aria-invalid={invalid || undefined}
          aria-label="Comment"
          className="w-80"
        />
      )}
      code={({
        defaultValue,
        placeholder,
        rows,
        disabled,
        readOnly,
        invalid,
      }) =>
        `<Textarea${attrs(
          {
            defaultValue,
            placeholder,
            rows,
            disabled,
            readOnly,
            "aria-invalid": invalid,
            "aria-label": "Comment",
            className: "w-80",
          },
          {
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
