"use client"

import {
  CloudLightningIcon,
  FlameIcon,
  GemIcon,
  HeartIcon,
  ShieldIcon,
  SparklesIcon,
  SunIcon,
  SwordIcon,
  SwordsIcon,
} from "lucide-react"

import { Playground, attrs, hiddenState } from "@/app/_components/playground"
import {
  ICON_TONES,
  IconTile,
  type IconTone,
} from "@/registry/allagan/ui/icon-tile"

const TONES = Object.keys(ICON_TONES) as IconTone[]

/* Stand-in art: lucide icons, by the name the code imports. */
const ICONS = {
  FlameIcon,
  SwordIcon,
  SwordsIcon,
  ShieldIcon,
  HeartIcon,
  SparklesIcon,
  SunIcon,
  GemIcon,
  CloudLightningIcon,
}
type IconName = keyof typeof ICONS

const SIZES = [
  { value: "size-8", label: "32px" },
  { value: "size-10", label: "40px" },
  { value: "size-12", label: "48px" },
  { value: "size-16", label: "64px" },
] as const

/* The bevelled action frame the tile sits in, as in the demo. */
const FRAME =
  "overflow-hidden rounded-[0.3125rem] shadow-[0_0_0_1px_rgb(0_0_0/85%),0_1px_2px_rgb(0_0_0/60%)]"

const holder = (size: string, frame: boolean) =>
  `inline-block ${size}${frame ? ` ${FRAME}` : ""}`

export default function IconTilePlayground() {
  return (
    <Playground
      states={{ hidden: hiddenState }}
      controls={{
        tone: { type: "select", options: TONES, default: "fire" },
        icon: {
          type: "select",
          options: Object.keys(ICONS) as IconName[],
          default: "FlameIcon",
        },
        size: { type: "select", options: SIZES, default: "size-10" },
        frame: { type: "boolean", label: "Bevelled frame", default: true },
      }}
      render={({ hidden, tone, icon, size, frame }) => (
        <span hidden={hidden} className={holder(size, frame)}>
          <IconTile tone={tone} icon={ICONS[icon]} />
        </span>
      )}
      code={({ hidden, tone, icon, size, frame }) =>
        `<span${attrs({ hidden })} className="${holder(size, frame)}">\n  <IconTile${attrs(
          { tone },
          { tone: "steel" }
        )} icon={${icon}} />\n</span>`
      }
    />
  )
}
