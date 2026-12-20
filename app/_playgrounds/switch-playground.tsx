"use client"

import { Gamepad2, Mouse } from "lucide-react"

import {
  Playground,
  attrs,
  controlled,
  hiddenState,
  stateLine,
} from "@/app/_components/playground"
import { Switch } from "@/registry/allagan/ui/switch"

export default function SwitchPlayground() {
  return (
    <Playground
      states={{
        checked: {
          type: "boolean",
          default: false,
          note: "Which end is down and lit: the second one while true. Press the raised end and this follows.",
        },
        disabled: {
          type: "boolean",
          default: false,
          note: "Fades and greys the rocker and ignores presses.",
        },
        readOnly: {
          type: "boolean",
          default: false,
          note: "Looks the same and can be focused, but won't rock over.",
        },
        hidden: hiddenState,
      }}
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
        icons: { type: "boolean", default: true },
      }}
      render={(
        { checked, disabled, readOnly, hidden, orientation, size, icons },
        set
      ) => (
        <Switch
          orientation={orientation}
          size={size}
          checked={checked}
          onCheckedChange={(next) => set("checked", next)}
          disabled={disabled}
          readOnly={readOnly}
          hidden={hidden}
          aria-label="Mouse mode"
          uncheckedIcon={icons ? <Gamepad2 strokeWidth={1.25} /> : undefined}
          checkedIcon={icons ? <Mouse strokeWidth={1.25} /> : undefined}
        />
      )}
      code={({
        checked,
        disabled,
        readOnly,
        hidden,
        orientation,
        size,
        icons,
      }) => {
        const props = attrs(
          {
            orientation,
            size,
            ...controlled("checked", "onCheckedChange"),
            disabled,
            readOnly,
            hidden,
            "aria-label": "Mouse mode",
          },
          {
            orientation: "vertical",
            size: "default",
            disabled: false,
            readOnly: false,
          }
        )
        const state = stateLine("checked", checked)
        return icons
          ? `${state}<Switch${props}\n  uncheckedIcon={<Gamepad2 strokeWidth={1.25} />}\n  checkedIcon={<Mouse strokeWidth={1.25} />}\n/>`
          : `${state}<Switch${props} />`
      }}
    />
  )
}
