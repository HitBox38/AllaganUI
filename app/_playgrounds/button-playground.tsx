"use client"

import { Sword } from "lucide-react"

import { Playground, attrs } from "@/app/_components/playground"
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
      controls={{
        variant: { type: "select", options: VARIANTS, default: "default" },
        size: { type: "select", options: SIZES, default: "default" },
        label: { type: "text", default: "Commence" },
        icon: { type: "boolean", label: "Leading icon", default: false },
        disabled: { type: "boolean", default: false },
      }}
      render={({ variant, size, label, icon, disabled }) => {
        const iconOnly = size.startsWith("icon")
        return (
          <Button
            variant={variant}
            size={size}
            disabled={disabled}
            aria-label={iconOnly ? label : undefined}
          >
            {icon || iconOnly ? <Sword /> : null}
            {iconOnly ? null : label}
          </Button>
        )
      }}
      code={({ variant, size, label, icon, disabled }) => {
        const iconOnly = size.startsWith("icon")
        const props = attrs(
          {
            variant,
            size,
            disabled,
            "aria-label": iconOnly ? label : undefined,
          },
          { variant: "default", size: "default", disabled: false }
        )
        const children = iconOnly
          ? "<Sword />"
          : `${icon ? "<Sword />\n  " : ""}${label}`
        return `<Button${props}>\n  ${children}\n</Button>`
      }}
    />
  )
}
