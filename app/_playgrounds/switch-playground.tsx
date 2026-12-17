"use client"

import { Gamepad2, Mouse } from "lucide-react"

import { Playground, attrs } from "@/app/_components/playground"
import { Switch } from "@/registry/allagan/ui/switch"

export default function SwitchPlayground() {
  return (
    <Playground
      controls={{
        orientation: {
          type: "select",
          options: ["vertical", "horizontal"],
          default: "vertical",
        },
        size: {
          type: "select",
          options: ["sm", "default", "lg"],
          default: "lg",
        },
        defaultChecked: { type: "boolean", default: false },
        icons: { type: "boolean", default: true },
        disabled: { type: "boolean", default: false },
        readOnly: { type: "boolean", default: false },
      }}
      render={({
        orientation,
        size,
        defaultChecked,
        icons,
        disabled,
        readOnly,
      }) => (
        <Switch
          /* Remount so a new default state shows. */
          key={String(defaultChecked)}
          orientation={orientation}
          size={size}
          defaultChecked={defaultChecked}
          disabled={disabled}
          readOnly={readOnly}
          aria-label="Mouse mode"
          uncheckedIcon={icons ? <Gamepad2 strokeWidth={1.25} /> : undefined}
          checkedIcon={icons ? <Mouse strokeWidth={1.25} /> : undefined}
        />
      )}
      code={({
        orientation,
        size,
        defaultChecked,
        icons,
        disabled,
        readOnly,
      }) => {
        const props = attrs(
          {
            orientation,
            size,
            defaultChecked,
            disabled,
            readOnly,
            "aria-label": "Mouse mode",
          },
          {
            orientation: "vertical",
            size: "default",
            defaultChecked: false,
            disabled: false,
            readOnly: false,
          }
        )
        return icons
          ? `<Switch${props}\n  uncheckedIcon={<Gamepad2 strokeWidth={1.25} />}\n  checkedIcon={<Mouse strokeWidth={1.25} />}\n/>`
          : `<Switch${props} />`
      }}
    />
  )
}
