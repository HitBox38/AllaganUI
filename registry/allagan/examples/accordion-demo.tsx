"use client"

import * as React from "react"
import {
  ArrowDownUpIcon,
  ClubIcon,
  CrownIcon,
  QuestionMarkIcon,
  RefreshCwIcon,
  ScrollIcon,
  SearchIcon,
  SwordIcon,
  SwordsIcon,
  WavesIcon,
  ZapIcon,
} from "lucide-react"

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/registry/allagan/ui/accordion"
import { Badge } from "@/registry/allagan/ui/badge"
import { Button } from "@/registry/allagan/ui/button"
import { Checkbox } from "@/registry/allagan/ui/checkbox"
import { IconTile } from "@/registry/allagan/ui/icon-tile"
import {
  Window,
  WindowClose,
  WindowContent,
  WindowHeader,
  WindowTitle,
} from "@/registry/allagan/ui/window"

/*
 * The category art is bright in game (dungeons #397076 teal, guildhests
 * #44b8ab, trials #de814e), not a dark plate; only Duty Roulette sits on a
 * dark navy swirl with a pink "?".
 */
const ROULETTE = {
  background:
    "radial-gradient(circle at 45% 40%, #3c4f86, #1c2546 55%, #0a0d1c)",
}
const DUNGEON = {
  background:
    "radial-gradient(circle at 50% 35%, #9fe2e6, #3b8f9c 52%, #12404a)",
}

/*
 * The category glyphs and tones are duty-finder-demo's, so the two finders
 * draw the same art: Trials in the "dps" red, Raids in gold.
 */
const CATEGORIES = [
  {
    label: "Duty Roulette",
    tone: "dark",
    icon: QuestionMarkIcon,
    style: ROULETTE,
    glyph: "text-[#f6b2de]",
  },
  {
    label: "Dungeons",
    tone: "water",
    icon: WavesIcon,
    mark: "1",
    style: DUNGEON,
  },
  {
    label: "Dungeons",
    tone: "water",
    icon: WavesIcon,
    mark: "2",
    style: DUNGEON,
  },
  {
    label: "Guildhests",
    tone: "ice",
    icon: ScrollIcon,
    style: {
      background:
        "radial-gradient(circle at 50% 35%, #b8f2e8, #3fb3a6 55%, #0f4a44)",
    },
  },
  { label: "Trials", tone: "dps", icon: ZapIcon, mark: "1" },
  { label: "Trials", tone: "dps", icon: ZapIcon, mark: "2" },
  { label: "Raids", tone: "gold", icon: CrownIcon, mark: "1" },
  { label: "Raids", tone: "gold", icon: CrownIcon, mark: "2" },
  { label: "PvP", tone: "dps", icon: SwordsIcon },
  { label: "Gold Saucer", tone: "wind", icon: ClubIcon },
] as const

/*
 * The Viper crest: two fangs side by side, each flaring to a hook at its
 * outer top corner and tapering to a point below, with a dark slit, in cream on a maroon plate (#3f211d
 * in both Clear references).
 */
function ViperIcon(props: React.ComponentProps<"svg">) {
  const fang = React.useId()
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
      <g id={fang}>
        <path
          d="M5 2.8 10.4 4.4C10.9 9 10.4 15 9.2 21.6 7.8 17.4 6 13.4 5.4 10.2 4.9 7.6 4.8 5.2 5 2.8Z"
          fill="#ecd9b0"
          stroke="#2a1410"
          strokeWidth="0.5"
          strokeLinejoin="round"
        />
        <path
          d="M7.4 6.4C8.9 8.8 9.2 12 8.8 15.6 7.8 13 7.1 10.2 7.4 6.4Z"
          fill="#3a1d16"
        />
      </g>
      <use href={`#${fang}`} transform="matrix(-1 0 0 1 24 0)" />
    </svg>
  )
}

const VIPER_PLATE = {
  background:
    "radial-gradient(circle at 50% 35%, #5c3329, #3f211d 55%, #1f0e0b)",
}

const DUNGEONS = [
  { name: "天然要害 サスタシャ浸食洞", level: 15 },
  { name: "地下霊殿 タムタラの墓所", level: 16 },
  { name: "封鎖坑道 カッパーベル銅山", level: 17 },
  { name: "魔獣領域 ハラタリ修練所", level: 20 },
  { name: "監獄廃墟 トトラクの千獄", level: 24 },
  { name: "名門屋敷 ハウケタ御用邸", level: 28 },
]

const EXPANSIONS = [
  { value: "heavensward", name: "蒼天のイシュガルド", range: "Lv 50 - 60" },
  { value: "stormblood", name: "紅蓮のリベレーター", range: "Lv 60 - 70" },
  { value: "shadowbringers", name: "漆黒のヴィランズ", range: "Lv 70 - 80" },
  { value: "endwalker", name: "暁月のフィナーレ", range: "Lv 80 - 90" },
  { value: "dawntrail", name: "黄金のレガシー", range: "Lv 90 - 100" },
]

/*
 * Colours the game draws differently per theme, read from the nearest theme's
 * own tokens so a named theme decides whatever class the root carries. PALE
 * is 1 on the pale themes (Light, Clear White, Clear Pink), from the
 * lightness of the window floor, and 0 on the dark ones. CLEAR is 1 on the
 * Clear themes and Classic FF, whose Duty Finder sub-bar is lettered white,
 * and 0 on Light and Dark.
 */
const PALE = "clamp(0, (l - 0.6) * 10, 1)"
const CLEAR = "clamp(0, (l - 0.5) * 10, 1)"
const onFloor = (l: string, c: string, h: string, alpha = "1") =>
  `oklch(from var(--xiv-window-bottom) ${l} ${c} ${h} / ${alpha})`
const onSubbar = (l: string, c: string, h: string, alpha = "1") =>
  `oklch(from var(--xiv-subbar-text) ${l} ${c} ${h} / ${alpha})`
/* A dark-lettered colour taken a step darker for the band, which sits below the floor; light lettering passes through. */
const deepen = (token: string, by: number) =>
  `oklch(from var(${token}) calc(l - clamp(0, (0.6 - l) * 10, 1) * ${by}) c h)`

/*
 * The profile band: a flat well a step below the floor in the dark themes
 * (#272627 on #2e2d2e in the Dark reference), and in the pale ones a shade
 * darker than the floor that deepens downward (#b7bbc4 to #adb1bc on #c1c4d3
 * in Clear White).
 */
const BAND = {
  backgroundImage: `linear-gradient(to bottom, ${onFloor(`calc(l * (0.86 + ${PALE} * 0.09))`, "c", "h")}, ${onFloor(`calc(l * (0.86 + ${PALE} * 0.06))`, "c", "h")})`,
}
/*
 * The item-level star, drawn as the Duty Finder draws it: five blunt arms
 * from one centre (up, out to either side and two legs down), not a pointed
 * star. Its gold is #e8c66e in the dark themes and a deeper gold on the pale
 * ones, edged in bronze in both.
 */
const ITEM_LEVEL_STAR =
  "M6 5.6V1.2M6 5.6 10.8 5M6 5.6 1.2 5M6 5.6 8.6 10.6M6 5.6 3.4 10.6"
const STAR = {
  color: onFloor(
    `calc(0.838 - ${PALE} * 0.086)`,
    `calc(0.114 + ${PALE} * 0.02)`,
    `calc(88.7 - ${PALE} * 7)`
  ),
}
/*
 * The chosen duty-type half. Dark draws it olive under white lettering
 * (#7a7359 under #efeeec in the Dark reference); the Clear themes amber under
 * cream (#a07c36 under #fff1c8 in both Clear White and Clear Green), here a
 * step darker so the text clears 4.5:1. Light takes the amber too. The amber
 * is the base, the olive covers it on the dark floors, and the amber covers
 * that again on the Clear themes.
 */
const AMBER = [
  ["0.569", "0.094", "81.4", "0 1px"],
  ["0.540", "0.093", "80", "1px"],
  ["0.518", "0.093", "78.7", "45%"],
  ["0.489", "0.088", "80.2", "85%"],
  ["0.473", "0.083", "80.4", ""],
] as const
const OLIVE = [
  ["0.435", "0.025", ""],
  ["0.604", "0.035", "45%"],
  ["0.483", "0.028", "85%"],
  ["0.393", "0.023", ""],
] as const
const CHOSEN_TAB = {
  backgroundImage: [
    `linear-gradient(to bottom, ${AMBER.map(([l, c, h, at]) => `${onSubbar(l, c, h, CLEAR)} ${at}`).join(", ")})`,
    `linear-gradient(to bottom, ${OLIVE.map(([l, c, at]) => `${onFloor(l, c, "84.5", `calc(1 - ${PALE})`)} ${at}`).join(", ")})`,
    `linear-gradient(to bottom, ${AMBER.map(([l, c, h, at]) => `oklch(${l} ${c} ${h}) ${at}`).join(", ")})`,
  ].join(", "),
  color: onSubbar(
    `calc(0.976 - ${CLEAR} * 0.018)`,
    `calc(${CLEAR} * 0.057)`,
    `calc(89.9 + ${CLEAR} * 3.3)`
  ),
}
const CHOSEN_ICON = {
  color: onSubbar(
    `calc(0.834 + ${CLEAR} * 0.091)`,
    `calc(0.158 - ${CLEAR} * 0.077)`,
    `calc(89 + ${CLEAR} * 2.3)`
  ),
}

/*
 * The section pill inside a category: ❖ Dungeons, ❖ Trials. Dark and Light
 * draw it taupe with near-black text (#77716a in the Dark reference); the
 * Clear themes and Classic FF shade it from their own header colour with
 * white text (#a6aab6 under white in Clear White, green in Clear Green).
 */
function DutyGroup({ children }: { children: React.ReactNode }) {
  return (
    <h4 className="flex h-5 items-center gap-1 rounded-[0.1875rem] bg-[linear-gradient(to_right,var(--xiv-subbar-from),var(--xiv-subbar-to))] px-2 text-[0.75rem] font-bold text-xiv-subbar-text shadow-[inset_0_1px_0_rgb(255_255_255/12%)] [text-shadow:var(--xiv-subbar-shadow)]">
      <span aria-hidden="true">❖</span>
      {children}
    </h4>
  )
}

export default function AccordionDemo() {
  const [open, setOpen] = React.useState(true)
  const closeRef = React.useRef<HTMLButtonElement>(null)
  const reopened = React.useRef(false)

  React.useEffect(() => {
    if (open && reopened.current) closeRef.current?.focus()
  }, [open])

  if (!open) {
    return (
      <Button
        autoFocus
        onClick={() => {
          reopened.current = true
          setOpen(true)
        }}
      >
        Contents Finder
      </Button>
    )
  }

  return (
    <Window className="w-[31rem] shrink-0">
      <WindowHeader>
        <WindowTitle className="mr-0">CONTENTS FINDER</WindowTitle>
        <span className="mr-auto self-end pb-px text-[0.75rem] text-xiv-title xiv-outline">
          コンテンツファインダー
        </span>
        <WindowClose ref={closeRef} onClick={() => setOpen(false)} />
      </WindowHeader>
      <WindowContent className="gap-2 px-2.5 pt-1.5 pb-2.5">
        <div
          style={BAND}
          className="flex items-end justify-between rounded-[0.25rem] px-2.5 pt-1 pb-1.5 shadow-[inset_0_1px_0_color-mix(in_oklab,var(--xiv-window-bottom)_65%,var(--xiv-frame-shadow)),inset_0_0_0_1px_rgb(0_0_0/15%)]"
        >
          <div className="flex flex-col gap-0.5">
            <span className="xiv-wide text-[0.8125rem] leading-none tracking-[0.15em] text-xiv-message xiv-outline">
              Level 100
            </span>
            <span className="flex items-center gap-1.5">
              <IconTile
                icon={<ViperIcon />}
                style={VIPER_PLATE}
                className="size-6 rounded-[0.1875rem] shadow-[inset_0_0_0_1px_#8c6a4a,0_0_0_1px_rgb(0_0_0/55%)] [&>svg]:size-[92%] [&>svg]:drop-shadow-[0_0_1px_rgb(0_0_0/60%)]"
              />
              <span
                style={{ color: deepen("--xiv-heading", 0.1) }}
                className="xiv-heading text-[1.25rem] leading-none uppercase"
              >
                Viper
              </span>
              <span
                style={{ color: deepen("--xiv-heading", 0.1) }}
                className="-ml-1 self-end text-[0.6875rem] xiv-outline"
              >
                ヴァイパー
              </span>
            </span>
          </div>
          <div className="flex flex-col items-end gap-0.5">
            <span
              style={{ color: deepen("--xiv-item-level", 0.08) }}
              className="flex items-center gap-1 xiv-wide text-[0.8125rem] leading-none tracking-[0.15em] xiv-outline"
            >
              <svg
                viewBox="0 0 12 12"
                aria-hidden="true"
                style={STAR}
                className="size-3 overflow-visible"
              >
                <path
                  d={ITEM_LEVEL_STAR}
                  fill="none"
                  stroke="#4a3010"
                  strokeWidth="3.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d={ITEM_LEVEL_STAR}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              Item Level 740
            </span>
            <span className="flex items-center gap-1.5 font-xiv-title text-[1.375rem] leading-none text-xiv-message xiv-outline">
              ROLE
              <IconTile
                tone="dps"
                icon={<SwordIcon aria-hidden="true" />}
                className="size-6 rounded-[0.1875rem]"
              />
              DPS
            </span>
          </div>
        </div>
        {/*
         * The duty type tabs and category icons are a still picture of the
         * finder's state: this demo is about the expansion lists below them.
         */}
        <p className="sr-only">Duty type: Regular Duty</p>
        <div
          aria-hidden="true"
          className="flex overflow-hidden rounded-[0.25rem] shadow-[0_0_0_1px_rgb(0_0_0/60%),0_0_0_2px_color-mix(in_oklab,var(--xiv-frame-hi)_55%,transparent)]"
        >
          <span
            style={CHOSEN_TAB}
            className="flex h-6 flex-1 items-center gap-2 px-3 text-[0.8125rem] shadow-[inset_0_-1px_0_rgb(255_236_190/35%)] [text-shadow:0_1px_1px_rgb(0_0_0/85%),0_0_2px_rgb(0_0_0/55%)]"
          >
            <SearchIcon
              style={CHOSEN_ICON}
              className="size-3"
              strokeWidth={3}
            />
            通常コンテンツ
          </span>
          <span className="flex h-6 flex-1 items-center gap-2 bg-[linear-gradient(to_bottom,var(--xiv-tab-top)_0_1px,color-mix(in_oklab,var(--xiv-tab-top),var(--xiv-tab-mid))_1px,color-mix(in_oklab,var(--xiv-tab-mid)_80%,var(--xiv-tab-bottom))_9px,var(--xiv-tab-bottom)_9px,color-mix(in_oklab,var(--xiv-tab-mid)_65%,var(--xiv-tab-bottom)))] px-3 text-[0.8125rem] text-(--xiv-tab-text) [text-shadow:0_1px_1px_var(--xiv-tab-text-shadow)]">
            <SearchIcon className="size-3" strokeWidth={3} />
            高難易度コンテンツ
          </span>
        </div>
        {/*
         * The finder's categories, a picture of its state: each tile is named,
         * and the second Dungeons tile is the current one.
         */}
        <div className="flex items-center gap-1">
          <ul aria-label="Duty categories" className="flex gap-1.5">
            {CATEGORIES.map(({ label, tone, icon: Icon, ...rest }, index) => (
              <li
                key={`${label}-${index}`}
                role="img"
                aria-label={"mark" in rest ? `${label} ${rest.mark}` : label}
                aria-current={index === 1 ? "true" : undefined}
                data-selected={index === 1 || undefined}
                className="relative size-[1.875rem] overflow-hidden rounded-[0.3125rem] shadow-[0_0_0_1px_rgb(0_0_0/80%)] data-selected:shadow-[0_0_0_1px_#3a2a0c,0_0_0_2px_#f0d68a,0_0_6px_1px_rgb(240_214_138/75%)] forced-colors:data-selected:outline-2 forced-colors:data-selected:outline-offset-1 forced-colors:data-selected:outline-[Highlight] forced-colors:data-selected:outline-solid"
              >
                <IconTile
                  tone={tone}
                  icon={<Icon />}
                  style={"style" in rest ? rest.style : undefined}
                  className={"glyph" in rest ? rest.glyph : undefined}
                />
                {"mark" in rest ? (
                  <span className="absolute right-0.5 bottom-0 font-xiv-numeric text-[0.625rem] leading-none text-white [text-shadow:0_0_2px_#000,0_0_1px_#000]">
                    {rest.mark}
                  </span>
                ) : null}
              </li>
            ))}
          </ul>
          <span
            aria-hidden="true"
            className="ml-auto grid size-5 place-items-center xiv-button-face rounded-full [&>svg]:size-3"
          >
            <ArrowDownUpIcon />
          </span>
          <span
            aria-hidden="true"
            className="grid size-5 place-items-center xiv-button-face rounded-full [&>svg]:size-3"
          >
            <RefreshCwIcon />
          </span>
        </div>
        {/*
         * A category bar is wider than a phone's stage. When the keyboard
         * reaches one, the stage pans to its start, so the label shows rather
         * than only the level range ("nearest" would align its far edge).
         */}
        <div
          className="-mr-1 h-[14.25rem] xiv-scrollbar overflow-y-auto pr-1.5"
          onFocusCapture={(event) => {
            const target = event.target as HTMLElement
            if (target.matches("[data-slot=accordion-trigger]:focus-visible")) {
              target.scrollIntoView({ block: "nearest", inline: "start" })
            }
          }}
        >
          <Accordion defaultValue={["arr"]}>
            <AccordionItem value="arr">
              <AccordionTrigger>
                新生エオルゼア
                <span className="ml-auto">Lv 01 - 50</span>
              </AccordionTrigger>
              <AccordionContent>
                <DutyGroup>ダンジョン (新生エオルゼア)</DutyGroup>
                <ul className="flex flex-col">
                  {DUNGEONS.map((duty) => (
                    <li
                      key={duty.name}
                      className="flex h-[1.5625rem] items-center gap-2 pl-1.5"
                    >
                      <Checkbox
                        aria-label={duty.name}
                        className="rounded-none"
                      />
                      <span className="xiv-outline">{duty.name}</span>
                      <span className="ml-auto xiv-outline">
                        Lv{duty.level}
                      </span>
                      <Badge variant="outline">0</Badge>
                    </li>
                  ))}
                </ul>
              </AccordionContent>
            </AccordionItem>
            {EXPANSIONS.map((expansion) => (
              <AccordionItem key={expansion.value} value={expansion.value}>
                <AccordionTrigger>
                  {expansion.name}
                  <span className="ml-auto">{expansion.range}</span>
                </AccordionTrigger>
                <AccordionContent>
                  <DutyGroup>ダンジョン ({expansion.name})</DutyGroup>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </WindowContent>
    </Window>
  )
}
