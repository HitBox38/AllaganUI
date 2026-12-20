"use client"

import { Sword } from "lucide-react"

import {
  Playground,
  attrs,
  hiddenState,
  jsxText,
} from "@/app/_components/playground"
import { Button } from "@/registry/allagan/ui/button"

const VARIANTS = [
  "default",
  "secondary",
  "outline",
  "destructive",
  "lobby",
  "ghost",
  "slot",
  "link",
] as const
const SIZES = [
  "default",
  "xs",
  "sm",
  "lg",
  "icon",
  "icon-xs",
  "icon-sm",
  "icon-lg",
] as const

export default function ButtonPlayground() {
  return (
    <Playground
      states={{
        disabled: {
          type: "boolean",
          default: false,
          note: "Dims the pill and ignores clicks and the keyboard.",
        },
        pending: {
          type: "boolean",
          default: false,
          note: "Turns a ring where the label was while an answer is awaited. It keeps its focus and ignores presses.",
        },
        "aria-pressed": {
          type: "boolean",
          default: false,
          note: "Sinks the face, for a button that stays on.",
        },
        hidden: hiddenState,
      }}
      controls={{
        variant: { type: "select", options: VARIANTS, default: "default" },
        size: { type: "select", options: SIZES, default: "default" },
        label: { type: "text", default: "Commence" },
        icon: { type: "boolean", label: "Leading icon", default: false },
      }}
      render={({
        disabled,
        pending,
        "aria-pressed": pressed,
        hidden,
        variant,
        size,
        label,
        icon,
      }) => {
        const iconOnly = size.startsWith("icon")
        return (
          <Button
            variant={variant}
            size={size}
            disabled={disabled}
            pending={pending}
            aria-pressed={pressed || undefined}
            hidden={hidden}
            aria-label={iconOnly ? label : undefined}
          >
            {icon || iconOnly ? <Sword /> : null}
            {iconOnly ? null : label}
          </Button>
        )
      }}
      code={({
        disabled,
        pending,
        "aria-pressed": pressed,
        hidden,
        variant,
        size,
        label,
        icon,
      }) => {
        const iconOnly = size.startsWith("icon")
        const props = attrs(
          {
            variant,
            size,
            disabled,
            pending,
            "aria-pressed": pressed,
            hidden,
            "aria-label": iconOnly ? label : undefined,
          },
          { variant: "default", size: "default" }
        )
        const children = iconOnly
          ? "<Sword />"
          : `${icon ? "<Sword />\n  " : ""}${jsxText(label)}`
        return `<Button${props}>\n  ${children}\n</Button>`
      }}
    />
  )
}
