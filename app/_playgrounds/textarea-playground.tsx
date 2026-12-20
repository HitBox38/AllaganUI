"use client"

import {
  Playground,
  attrs,
  controlled,
  hiddenState,
  stateLine,
} from "@/app/_components/playground"
import { Textarea } from "@/registry/allagan/ui/textarea"

export default function TextareaPlayground() {
  return (
    <Playground
      states={{
        value: {
          type: "text",
          default: "Nice to meet you.",
          note: "The text in the box. Type in either one and the other follows.",
        },
        disabled: {
          type: "boolean",
          default: false,
          note: "Fades the box and takes it out of reach of the mouse and the keyboard.",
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
          note: "Rings the box in red and reports the mistake to screen readers.",
        },
        hidden: hiddenState,
      }}
      controls={{
        placeholder: { type: "text", default: "Comment" },
        rows: { type: "number", min: 1, max: 6, default: 2 },
      }}
      render={(
        { value, disabled, readOnly, invalid, hidden, placeholder, rows },
        set
      ) => (
        <Textarea
          value={value}
          onValueChange={(next) => set("value", next)}
          placeholder={placeholder || undefined}
          rows={rows}
          disabled={disabled}
          readOnly={readOnly}
          aria-invalid={invalid || undefined}
          hidden={hidden}
          aria-label="Comment"
          className="w-80"
        />
      )}
      code={({
        value,
        disabled,
        readOnly,
        invalid,
        hidden,
        placeholder,
        rows,
      }) =>
        `${stateLine("value", value)}<Textarea${attrs(
          {
            ...controlled("value", "onValueChange"),
            placeholder,
            rows,
            disabled,
            readOnly,
            "aria-invalid": invalid,
            hidden,
            "aria-label": "Comment",
            className: "w-80",
          },
          {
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
