"use client"

import { GlobeIcon } from "lucide-react"

import { Playground, attrs } from "@/app/_components/playground"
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
      controls={{
        variant: { type: "select", options: VARIANTS, default: "default" },
        label: { type: "text", default: "LT" },
        icon: { type: "boolean", label: "Leading icon", default: false },
      }}
      render={({ variant, label, icon }) => (
        <Badge variant={variant}>
          {icon ? <GlobeIcon aria-hidden="true" /> : null}
          {label}
        </Badge>
      )}
      code={({ variant, label, icon }) =>
        `<Badge${attrs({ variant }, { variant: "default" })}>\n  ${
          icon ? '<GlobeIcon aria-hidden="true" />\n  ' : ""
        }${label}\n</Badge>`
      }
    />
  )
}
