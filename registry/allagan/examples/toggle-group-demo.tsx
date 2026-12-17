"use client"

import * as React from "react"
import {
  CookingPot,
  Crosshair,
  Fish,
  Gift,
  List,
  ListTree,
  Sparkle,
  Sparkles,
  Sun,
  TreeDeciduous,
  Wand,
} from "lucide-react"

import { StageNote, useStageNote } from "@/registry/allagan/examples/stage-note"
import { IconTile, type IconTone } from "@/registry/allagan/ui/icon-tile"
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@/registry/allagan/ui/toggle-group"
import { Window, WindowContent } from "@/registry/allagan/ui/window"

const ACTIONS: {
  name: string
  level: number
  cp: number
  tone: IconTone
  icon: React.ReactElement
}[] = [
  {
    name: "Groundwork",
    level: 72,
    cp: 18,
    tone: "earth",
    icon: <CookingPot />,
  },
  {
    name: "Delicate Synthesis",
    level: 76,
    cp: 32,
    tone: "light",
    icon: <CookingPot />,
  },
  {
    name: "Prudent Synthesis",
    level: 88,
    cp: 18,
    tone: "gold",
    icon: <Wand />,
  },
  { name: "Veneration", level: 15, cp: 18, tone: "wind", icon: <Sparkles /> },
]

const CATEGORIES: {
  value: string
  label: string
  count: number
  tone: IconTone
  icon: React.ReactElement
}[] = [
  { value: "fates", label: "FATEs", count: 0, tone: "dark", icon: <Sparkle /> },
  {
    value: "treasure-hunt",
    label: "Treasure Hunt",
    count: 0,
    tone: "gold",
    icon: <Gift />,
  },
  {
    value: "the-hunt",
    label: "The Hunt",
    count: 0,
    tone: "dps",
    icon: <Crosshair />,
  },
  {
    value: "gathering-forays",
    label: "Gathering Forays",
    count: 0,
    tone: "earth",
    icon: <Fish />,
  },
  {
    value: "deep-dungeons",
    label: "Deep Dungeons",
    count: 1,
    tone: "water",
    icon: <TreeDeciduous />,
  },
  {
    value: "field-operations",
    label: "Field Operations",
    count: 0,
    tone: "fire",
    icon: <Sun />,
  },
]

/*
 * Window text on a darker well. On the dark themes the theme colour already reads; on the pale
 * ones the well is mid-tone, so the ink is deepened (same hue) until it reads 4.5:1 there.
 */
const DEEPEN_ON_PALE = {
  count:
    "text-[oklch(from_var(--xiv-text)_calc(l_-_clamp(0,(0.6_-_l)_*_1000,1)_*_max(0,l_-_0.33))_c_h)]",
  card: "text-[oklch(from_var(--xiv-text-strong)_calc(l_-_clamp(0,(0.6_-_l)_*_1000,1)_*_max(0,l_-_0.38))_c_h)]",
}

/* The display mode the window draws: the reference's card view, under the tree button. */
const SHOWN_MODE = ["tree"]

function Count({ children }: { children: number }) {
  return (
    <span
      className={`text-center font-xiv-body text-[0.9375rem] leading-tight tabular-nums xiv-outline ${DEEPEN_ON_PALE.count}`}
    >
      {children}
    </span>
  )
}

export default function ToggleGroupDemo() {
  /* Outside the game composition: what the example can't show. */
  const [note, post, revision] = useStageNote()
  return (
    <div className="flex flex-col">
      <div className="flex flex-col items-center gap-8">
        <Window className="w-[33rem]">
          <WindowContent className="gap-0 p-0">
            <ul className="grid grid-cols-2 gap-x-7 gap-y-3 px-[22px] pt-1.5 pb-24">
              {ACTIONS.map((action) => (
                <li
                  key={action.name}
                  className="flex h-[3.25rem] items-center gap-3.5 rounded-md bg-(--xiv-inset) px-[5px] shadow-[inset_0_1px_0_rgb(255_255_255/5%)]"
                >
                  <IconTile
                    tone={action.tone}
                    icon={action.icon}
                    className="size-10 shrink-0 rounded-[4px] shadow-[0_0_0_1px_rgb(0_0_0/70%),inset_0_1px_0_rgb(255_255_255/35%)]"
                  />
                  <div
                    className={`flex flex-col text-[0.9375rem] leading-4 xiv-outline ${DEEPEN_ON_PALE.card}`}
                  >
                    <span>{action.name}</span>
                    <span>
                      Lv. {action.level} CP: {action.cp}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
            <div aria-hidden="true" className="xiv-rule" />
            <div className="flex items-center justify-end gap-3 px-2.5 py-2">
              <span
                id="display-mode"
                className="xiv-wide text-[0.975rem] xiv-glow-orange"
              >
                Display Mode
              </span>
              {/*
               * Only the mode on screen is pressed. The list view isn't drawn,
               * so asking for it keeps the card view's Tree pressed and says why.
               */}
              <ToggleGroup
                value={SHOWN_MODE}
                onValueChange={(value) => {
                  if (value.includes("list")) {
                    post(
                      "The list view isn't in this example. Only the reference's card view is."
                    )
                  }
                }}
                deselectable={false}
                aria-labelledby="display-mode"
              >
                <ToggleGroupItem value="list" aria-label="List view">
                  <List strokeWidth={3} />
                </ToggleGroupItem>
                <ToggleGroupItem value="tree" aria-label="Tree view">
                  <ListTree strokeWidth={2.5} />
                </ToggleGroupItem>
              </ToggleGroup>
            </div>
          </WindowContent>
        </Window>

        <Window className="w-fit">
          <WindowContent className="px-2 py-2">
            <ToggleGroup
              variant="outline"
              size="lg"
              defaultValue={["other"]}
              deselectable={false}
              aria-label="Party Finder categories"
            >
              {CATEGORIES.map((category) => (
                <div
                  key={category.value}
                  className="flex w-[2.4375rem] flex-col items-center gap-px rounded-md bg-(--xiv-rule-dark) pt-[3px]"
                >
                  <ToggleGroupItem
                    value={category.value}
                    aria-label={category.label}
                    className="size-[2.125rem] min-h-0 min-w-0 p-0"
                  >
                    {/*
                     * Resting category art is coloured but muted (tile medians #4b5777–#886551, art highlights near #aaaaaa); the
                     * chosen one lights up. In forced colours the art goes and the glyph takes the item's system colour.
                     */}
                    <IconTile
                      tone={category.tone}
                      icon={category.icon}
                      className="size-full rounded-[4px] shadow-[inset_0_0_0_1px_rgb(0_0_0/45%),inset_0_0_5px_1px_rgb(0_0_0/55%)] brightness-[0.72] saturate-[0.6] transition-[filter] duration-100 group-hover/toggle:brightness-[0.85] group-data-pressed/toggle:brightness-100 group-data-pressed/toggle:saturate-100 forced-colors:filter-none forced-colors:[background:none]! forced-colors:group-data-pressed/toggle:text-[HighlightText]"
                    />
                  </ToggleGroupItem>
                  <Count>{category.count}</Count>
                </div>
              ))}
              <div className="flex flex-col items-center gap-px rounded-md bg-(--xiv-rule-dark) px-[3px] pt-[3px]">
                <ToggleGroupItem
                  value="other"
                  className="h-[2.125rem] min-h-0 w-[4.5rem] text-[1rem]"
                >
                  Other
                </ToggleGroupItem>
                <Count>{18}</Count>
              </div>
            </ToggleGroup>
          </WindowContent>
        </Window>
      </div>
      <StageNote revision={revision}>{note}</StageNote>
    </div>
  )
}
