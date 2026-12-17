"use client"

import { useEffect, useId, useRef, useState } from "react"
import { cn } from "cn"
import { Button as ButtonPrimitive } from "@ui-sdk/react/button"
import { Tabs, TabsList, TabsPanel, TabsTab } from "@ui-sdk/react/tabs"
import { Button } from "@/registry/allagan/ui/button"
import {
  ArrowUpIcon,
  BanIcon,
  BirdIcon,
  BookOpenIcon,
  CircleDotIcon,
  DiamondIcon,
  DropletIcon,
  FilePenLineIcon,
  FlagIcon,
  FootprintsIcon,
  GemIcon,
  HammerIcon,
  HexagonIcon,
  IdCardIcon,
  LayersIcon,
  LinkIcon,
  MapIcon,
  OctagonIcon,
  OrigamiIcon,
  PersonArmsSpreadIcon,
  PlusIcon,
  RabbitIcon,
  ScissorsIcon,
  SmileIcon,
  SparklesIcon,
  SquareIcon,
  SwordsIcon,
  TriangleIcon,
} from "lucide-react"

import { IconTile, type IconTone } from "@/registry/allagan/ui/icon-tile"
import { ScrollArea } from "@/registry/allagan/ui/scroll-area"
import { StageNote, useStageNote } from "@/registry/allagan/examples/stage-note"
import {
  Window,
  WindowClose,
  WindowHeader,
  WindowMeta,
  WindowTitle,
} from "@/registry/allagan/ui/window"

const CATEGORIES = [
  "Actions",
  "Role",
  "Traits",
  "Duties",
  "Performance",
  "Orders",
  "General",
  "Main Commands",
  "Extras",
]
type Glyph = React.ComponentType<React.SVGProps<SVGSVGElement>>

/*
 * The Orders tiles in the reference: a running chocobo (Companion), a sheet
 * with a quill (Squadron) and a dimmed winged creature (Pet: a Paladin has
 * none). The sidebar demo draws and names them the same way.
 */
const ORDERS: { label: string; icon: Glyph; disabled?: boolean }[] = [
  { label: "Companion Orders", icon: BirdIcon },
  { label: "Squadron Orders", icon: FilePenLineIcon },
  { label: "Pet Orders", icon: OrigamiIcon, disabled: true },
]

/* The Main Commands tiles carry the main menu's seven icons, so they are named for its
   categories; the sidebar demo draws the same stand-ins. */
const MAIN_COMMANDS: { label: string; icon?: Glyph; glyph?: string }[] = [
  { label: "Character", icon: IdCardIcon },
  { label: "Duty", glyph: "!" },
  { label: "Logs", icon: BookOpenIcon },
  { label: "Travel", icon: MapIcon },
  { label: "Party", icon: FlagIcon },
  { label: "Social", icon: SmileIcon },
  { label: "System", glyph: "XIV" },
]

/*
 * The General page's icons, shared with the sidebar demo, which recreates the
 * same window: keep the two tables identical. Checked against
 * lead-theme-dark-actions-traits.
 */

/*
 * Auto-attack: crossed blades inside a ring of two chasing arcs, as the
 * reference draws it, so it doesn't read as Limit Break's bare crossed blades.
 */
function AutoAttackIcon(props: React.ComponentProps<"svg">) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M20.5 11a8.5 8.5 0 0 0-14.6-5.2M3.5 13a8.5 8.5 0 0 0 14.6 5.2" />
      <path d="M5.9 2.4v3.4h3.4M18.1 21.6v-3.4h-3.4" />
      <path d="M8.8 8.8l6.4 6.4M15.2 8.8l-6.4 6.4" />
    </svg>
  )
}

/*
 * Target Forward and Target Back: a chunky cream block arrow with a dark rim,
 * as the reference draws them. Measured on its 36px tile: the shaft is 11.5
 * tall (y 13.5–25), the head 20 tall (y 9.25–29.25) and 14.5 long, and the
 * arrow runs x 5–31. Both are lit from the left: warm #d5b39d at the left end,
 * cream #fde0bb through the middle and grey #a59a90 at the right end, a little
 * paler at the top than at the foot.
 */
const ARROW = {
  forward: "M5 13.5H16.5V9.25L31 19.25 16.5 29.25V25H5Z",
  back: "M31 13.5H19.5V9.25L5 19.25 19.5 29.25V25H31Z",
}

function BlockArrow({
  facing,
  className,
  ...props
}: React.ComponentProps<"svg"> & { facing: keyof typeof ARROW }) {
  const id = useId().replace(/[^\w-]/g, "")
  return (
    <svg viewBox="0 0 36 36" className={cn("size-full!", className)} {...props}>
      <defs>
        <linearGradient
          id={`${id}-x`}
          gradientUnits="userSpaceOnUse"
          x1="5"
          x2="31"
          y1="0"
          y2="0"
        >
          <stop offset="0.04" stopColor="#d5b39d" />
          <stop offset="0.17" stopColor="#e4c0a4" />
          <stop offset="0.4" stopColor="#fde0bb" />
          <stop offset="0.52" stopColor="#fbe2c0" />
          <stop offset="0.7" stopColor="#d0b8a2" />
          <stop offset="0.86" stopColor="#ad9e92" />
          <stop offset="1" stopColor="#a59a90" />
        </linearGradient>
        <linearGradient id={`${id}-y`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.2" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.14" />
        </linearGradient>
      </defs>
      <path
        d={ARROW[facing]}
        fill={`url(#${id}-x)`}
        stroke="#223037"
        strokeWidth="1.25"
        strokeLinejoin="round"
      />
      <path d={ARROW[facing]} fill={`url(#${id}-y)`} />
    </svg>
  )
}

const TargetForwardIcon = (props: React.ComponentProps<"svg">) => (
  <BlockArrow {...props} facing="forward" />
)
const TargetBackIcon = (props: React.ComponentProps<"svg">) => (
  <BlockArrow {...props} facing="back" />
)

/*
 * The target signs are neon outlines on a steel plate (#707a7f at the top to
 * #45535a at the foot in the reference, the same for all seven), each lit in
 * its own colour: a gold hexagon filled dark for Attack, a violet tether, a
 * crimson circle-slash and four blue signs. Ink is the glow's pale core.
 */
type Sign = { ink: string; glow: string; fill?: string }
const SIGN = {
  gold: { ink: "#ffe7a6", glow: "#d59a22", fill: "rgb(16 26 32 / 78%)" },
  violet: { ink: "#f2dcff", glow: "#a24fd6" },
  crimson: { ink: "#ffd6de", glow: "#e2365c" },
  blue: { ink: "#dcf6ff", glow: "#3aa4ee" },
} satisfies Record<string, Sign>

type Entry = {
  name: string
  tone: IconTone
  icon: Glyph
  /* A target sign: steel plate, neon glyph, corner arrow. */
  sign?: Sign
  /* A roulette: a dark creature with a pink "?" at its foot. */
  roulette?: boolean
}

const GENERAL: Entry[] = [
  { name: "Sprint", tone: "steel", icon: FootprintsIcon },
  { name: "Teleport", tone: "ice", icon: PersonArmsSpreadIcon },
  { name: "Return", tone: "lightning", icon: GemIcon },
  /* Crossed blades on a burst in the reference. */
  { name: "Limit Break", tone: "fire", icon: SwordsIcon },
  { name: "Auto-attack", tone: "fire", icon: AutoAttackIcon },
  { name: "Jump", tone: "gold", icon: ArrowUpIcon },
  { name: "Target Forward", tone: "steel", icon: TargetForwardIcon },
  { name: "Target Back", tone: "steel", icon: TargetBackIcon },
  { name: "Attack Target", tone: "steel", icon: HexagonIcon, sign: SIGN.gold },
  { name: "Bind Target", tone: "steel", icon: LinkIcon, sign: SIGN.violet },
  { name: "Ignore Target", tone: "steel", icon: BanIcon, sign: SIGN.crimson },
  { name: "Square Target", tone: "steel", icon: SquareIcon, sign: SIGN.blue },
  {
    name: "Circle Target",
    tone: "steel",
    icon: CircleDotIcon,
    sign: SIGN.blue,
  },
  { name: "Plus Target", tone: "steel", icon: PlusIcon, sign: SIGN.blue },
  {
    name: "Triangle Target",
    tone: "steel",
    icon: TriangleIcon,
    sign: SIGN.blue,
  },
  /* A chocobo for mounts and a small creature for minions, each behind a "?". */
  { name: "Mount Roulette", tone: "wind", icon: BirdIcon, roulette: true },
  { name: "Minion Roulette", tone: "water", icon: RabbitIcon, roulette: true },
  { name: "Repair", tone: "gold", icon: HammerIcon },
  { name: "Materia Extraction", tone: "earth", icon: DiamondIcon },
  { name: "Advanced Materia Melding", tone: "lightning", icon: GemIcon },
  { name: "Dye", tone: "earth", icon: DropletIcon },
  { name: "Cast Glamour", tone: "wind", icon: SparklesIcon },
  { name: "Glamour Plate", tone: "lightning", icon: LayersIcon },
  { name: "Desynthesis", tone: "earth", icon: ScissorsIcon },
  /* The ninth row, whose icon tops show below Desynthesis in the reference. */
  { name: "Aetherial Reduction", tone: "ice", icon: GemIcon },
  { name: "Decipher", tone: "earth", icon: MapIcon },
  { name: "Duty Action I", tone: "gold", icon: OctagonIcon },
]

/* The small cream arrow at the lower right of a target sign: 39% of the tile wide, 8% in from its edge. */
function SignArrow() {
  return (
    <span
      aria-hidden="true"
      className="mr-[7%] mb-[13%] flex w-[39%] place-self-end"
    >
      <svg
        viewBox="0 0 14 10"
        className="w-full overflow-visible drop-shadow-[0_1px_1px_rgb(0_0_0/70%)]"
      >
        <path
          d="M.6 3.2H7V.6L13.4 5 7 9.4V6.8H.6Z"
          fill="#fff2da"
          stroke="#3b3934"
          strokeWidth="0.7"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  )
}

/* An entry's icon, as the sidebar demo draws it. */
function ActionIcon({ tone, icon: Icon, sign, roulette }: Entry) {
  return (
    <IconTile
      tone={tone}
      className={cn(
        roulette &&
          "text-[#201820] [&>svg]:size-[64%] [&>svg]:-translate-x-[12%] [&>svg]:drop-shadow-[0_0_1px_rgb(255_255_255/35%)]"
      )}
      icon={
        <Icon
          aria-hidden="true"
          fill={sign?.fill ?? (roulette ? "currentColor" : "none")}
          style={
            sign
              ? {
                  color: sign.ink,
                  filter: `drop-shadow(0 0 1.5px ${sign.glow}) drop-shadow(0 0 0.5px ${sign.glow})`,
                }
              : undefined
          }
        />
      }
    >
      {sign ? <SignArrow /> : null}
      {roulette ? (
        <span
          aria-hidden="true"
          className="mr-[10%] mb-[2%] place-self-end text-[1rem] leading-none font-black text-[#ffd9ef] [text-shadow:0_0_2px_#c42f7c,0_0_1px_#7a1048,0_1px_1px_#000]"
        >
          ?
        </span>
      ) : null}
    </IconTile>
  )
}

/* The Paladin job crest beside the level: a narrow shield round a sword, sampled at 1.17× the
   PALADIN cap height and about 0.62 as wide as it is tall in lead-theme-dark-actions-traits. */
function PaladinCrest() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 12 18"
      className="h-[1.0625rem] w-[0.7rem] text-xiv-gold drop-shadow-[0_1px_0_rgb(0_0_0/80%)]"
    >
      <path
        d="M1 1.2h10v7.3c0 4-2.5 7-5 8.5-2.5-1.5-5-4.5-5-8.5z"
        fill="currentColor"
        fillOpacity="0.22"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
      <path
        d="M6 3.2v10.6M3.6 5.6h4.8"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </svg>
  )
}

/*
 * A command tile: lacquer red with a gold glyph. In the game each opens its
 * list of commands. Forced colours drop the shadow ring and the dimming
 * filter, so the tile keeps a system-coloured border there: thicker on the
 * ringed first tile, GrayText when unavailable.
 */
function CommandTile({
  label,
  icon,
  glyph,
  bezel = false,
  disabled = false,
  onClick,
}: {
  label: string
  icon?: Glyph
  glyph?: string
  /* The reference rings the first tile of each group in the frame's bronze. */
  bezel?: boolean
  /* Unavailable to this job: the reference draws the third Orders tile dark. */
  disabled?: boolean
  onClick?: () => void
}) {
  return (
    <ButtonPrimitive
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "size-[1.375rem] overflow-hidden rounded-[0.1875rem] outline-none",
        bezel
          ? "shadow-[0_0_0_2px_var(--xiv-frame-lo),inset_0_1px_0_rgb(255_255_255/25%)] forced-colors:border-[3px]"
          : "shadow-[0_0_0_1px_rgb(0_0_0/80%),inset_0_1px_0_rgb(255_255_255/25%)] forced-colors:border",
        "hover:brightness-125 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-(--ring) focus-visible:outline-solid forced-colors:border-[ButtonText] forced-colors:focus-visible:outline-[Highlight] data-disabled:brightness-[0.45] data-disabled:saturate-[0.7] forced-colors:data-disabled:border-[GrayText] forced-colors:data-disabled:text-[GrayText]"
      )}
    >
      <IconTile
        tone="lacquer"
        icon={icon}
        className="text-[#f4d58a] [&>svg]:size-[62%]"
      >
        {glyph ? (
          <span
            aria-hidden="true"
            className={cn(
              "leading-none font-black",
              glyph === "!" ? "text-[1rem]" : "text-[0.5625rem]"
            )}
          >
            {glyph}
          </span>
        ) : null}
      </IconTile>
    </ButtonPrimitive>
  )
}

/*
 * A category heading. The chosen one is gold on the amber wash at the
 * selected text's lightness, the Sidebar's active heading mix (4.5:1 at the
 * wash's brightest stop in every theme). The others lift on hover and focus
 * only where they are light lettering on a dark floor (×1.2 in lightness);
 * on the pale themes a lift would lower their contrast, so the focus outline
 * alone marks them. In forced colours the chosen heading takes the system's
 * selected-item colours.
 */
const navItem = cn(
  "block w-full rounded-l-full pl-1.5 text-left xiv-heading text-[1.16rem] leading-[1.4rem] outline-none select-none xiv-outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--ring) focus-visible:outline-solid",
  "[--heading-lift:oklch(from_var(--xiv-heading)_calc(l_*_(1_+_clamp(0,_(l_-_0.55)_*_100,_1)_*_0.2))_c_h)] not-data-[selected]:hover:text-(--heading-lift) not-data-[selected]:focus-visible:text-(--heading-lift)",
  "data-[selected]:xiv-selected data-[selected]:text-[oklch(from_color-mix(in_oklch,var(--xiv-heading),var(--xiv-selected-text)_88%)_l_calc(c*1.5)_h)]",
  "forced-colors:focus-visible:outline-[Highlight] forced-colors:data-[selected]:bg-[SelectedItem] forced-colors:data-[selected]:bg-none forced-colors:data-[selected]:text-[SelectedItemText] forced-colors:data-[selected]:[forced-color-adjust:none]"
)

const pane =
  "min-h-0 flex-1 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-(--ring) forced-colors:focus-visible:outline-[Highlight]"

export default function WindowDemo() {
  /* Close hides the window and focus moves to the main-menu entry that opens it again;
     reopening moves focus back into the window. */
  const [open, setOpen] = useState(true)
  const [page, setPage] = useState("General")
  /* Outside the game composition: what a command tile would open. */
  const [note, post, revision] = useStageNote()
  const reopened = useRef(false)
  const closeRef = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (open && reopened.current) closeRef.current?.focus()
  }, [open])
  return (
    <div
      className="flex shrink-0 flex-col items-start"
      // At narrow widths the stage pans: keep whatever takes focus in view.
      onFocus={(event) => {
        if (event.currentTarget.contains(event.target))
          event.target.scrollIntoView({ block: "nearest", inline: "nearest" })
      }}
    >
      {open ? (
        <Window className="h-[27.75rem] w-[53.75rem] shrink-0">
          <WindowHeader>
            <WindowTitle>Actions &amp; Traits</WindowTitle>
            <WindowMeta className="items-center gap-1.5 pr-1">
              <span className="font-xiv-numeric text-[0.75rem] tracking-wide xiv-outline">
                LEVEL 100
              </span>
              <PaladinCrest />
              <span className="xiv-heading text-xl leading-none text-xiv-gold xiv-outline">
                Paladin
              </span>
            </WindowMeta>
            {/* A command's note belongs to the window: closing it clears the note. */}
            <WindowClose
              ref={closeRef}
              onClick={() => {
                post("")
                setOpen(false)
              }}
            />
          </WindowHeader>
          <Tabs
            value={page}
            onValueChange={(value) => {
              // A command's note belongs to the category it was posted from.
              post("")
              setPage(String(value))
            }}
            orientation="vertical"
            className="flex min-h-0 flex-1"
          >
            {/*
             * Each category switches the pane, as in the game. Only General's list is in the
             * references; the other pages say so. The command tiles sit
             * between the categories on screen but outside the tab list, which holds only
             * tabs: the list is display: contents, and `order` places the tiles.
             */}
            <div className="flex w-[11rem] shrink-0 flex-col items-start pt-1 pr-3 pl-2.5">
              <TabsList aria-label="Categories" className="contents">
                {CATEGORIES.map((item, index) => (
                  <TabsTab
                    key={item}
                    value={item}
                    style={{ order: index * 2 }}
                    className={cn(
                      navItem,
                      item === "General" && "mt-1",
                      item === "Extras" && "mt-1.5"
                    )}
                  >
                    {item}
                  </TabsTab>
                ))}
              </TabsList>
              <div
                role="group"
                aria-label="Orders"
                style={{ order: CATEGORIES.indexOf("Orders") * 2 + 1 }}
                className="grid w-fit grid-cols-3 gap-x-[1.6875rem] gap-y-[3px] py-1 pl-3"
              >
                {ORDERS.map(({ label, icon, disabled }, index) => (
                  <CommandTile
                    key={label}
                    label={label}
                    icon={icon}
                    bezel={index === 0}
                    disabled={disabled}
                    onClick={() =>
                      post(`Opens ${label}. Not part of this example.`)
                    }
                  />
                ))}
              </div>
              <div
                role="group"
                aria-label="Main Commands"
                style={{ order: CATEGORIES.indexOf("Main Commands") * 2 + 1 }}
                className="grid w-fit grid-cols-3 gap-x-[1.6875rem] gap-y-[3px] py-1 pl-3"
              >
                {MAIN_COMMANDS.map(({ label, icon, glyph }, index) => (
                  <CommandTile
                    key={label}
                    label={label}
                    icon={icon}
                    glyph={glyph}
                    bezel={index === 0}
                    onClick={() =>
                      post(
                        `Opens the ${label} commands. Not part of this example.`
                      )
                    }
                  />
                ))}
              </div>
            </div>
            <div aria-hidden="true" className="-mt-px xiv-rule-vertical" />
            <TabsPanel value="General" className={cn(pane, "flex")}>
              <ScrollArea className="mb-4 min-h-0 flex-1">
                <ul
                  aria-label="General"
                  className="grid grid-cols-[repeat(3,13.5rem)] content-start gap-y-3 pt-1 pb-10 pl-6"
                >
                  {GENERAL.map((entry) => (
                    <li
                      key={entry.name}
                      className="flex h-9 items-center gap-2.5"
                    >
                      <span className="size-9 shrink-0 overflow-hidden rounded-[0.3125rem] shadow-[0_0_0_1px_rgb(0_0_0/85%),0_1px_2px_rgb(0_0_0/60%)]">
                        <ActionIcon {...entry} />
                      </span>
                      <span className="text-[0.875rem] leading-[1.05rem] text-xiv-text xiv-outline">
                        {entry.name}
                      </span>
                    </li>
                  ))}
                </ul>
              </ScrollArea>
            </TabsPanel>
            {/* No reference shows the other pages: each takes focus with its ring and says so. */}
            {CATEGORIES.filter((item) => item !== "General").map((item) => (
              <TabsPanel key={item} value={item} className={pane}>
                <p className="pt-2 pl-6 text-[0.875rem] text-xiv-label xiv-outline">
                  The {item} page isn&apos;t part of this example.
                </p>
              </TabsPanel>
            ))}
          </Tabs>
        </Window>
      ) : (
        <Button
          autoFocus
          onClick={() => {
            reopened.current = true
            setOpen(true)
          }}
        >
          Actions &amp; Traits
        </Button>
      )}
      <StageNote revision={revision}>{note}</StageNote>
    </div>
  )
}
