"use client"

import { GlobeIcon } from "lucide-react"

import {
  Playground,
  attrs,
  hiddenState,
  jsxText,
} from "@/app/_components/playground"
import { Badge } from "@/registry/allagan/ui/badge"

/* The badgeVariants keys, with what each draws in the game. */
const VARIANTS = [
  { value: "default", label: "default (LT plaque)" },
  { value: "secondary", label: "secondary (World pill)" },
  { value: "outline", label: "outline (count box)" },
  { value: "destructive", label: "destructive" },
  { value: "tag", label: "tag ([Loot])" },
  { value: "ghost", label: "ghost" },
  { value: "link", label: "link" },
] as const

export default function BadgePlayground() {
  return (
    <Playground
      states={{
        hidden: hiddenState,
      }}
      controls={{
        variant: { type: "select", options: VARIANTS, default: "default" },
        label: { type: "text", default: "LT" },
        icon: { type: "boolean", label: "Leading icon", default: false },
      }}
      render={({ hidden, variant, label, icon }) => (
        <Badge variant={variant} hidden={hidden}>
          {icon ? <GlobeIcon aria-hidden="true" /> : null}
          {label}
        </Badge>
      )}
      code={({ hidden, variant, label, icon }) =>
        `<Badge${attrs({ variant, hidden }, { variant: "default" })}>\n  ${
          icon ? '<GlobeIcon aria-hidden="true" />\n  ' : ""
        }${jsxText(label)}\n</Badge>`
      }
    />
  )
}
