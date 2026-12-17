"use client"

import * as React from "react"
import {
  ArrowUpIcon,
  BanIcon,
  BirdIcon,
  BookOpenIcon,
  CameraIcon,
  ChevronsRightIcon,
  CircleDashedIcon,
  CircleDotDashedIcon,
  CircleDotIcon,
  CircleIcon,
  CrossIcon,
  CrownIcon,
  DiamondIcon,
  DropletIcon,
  FilePenLineIcon,
  FlagIcon,
  FlameIcon,
  FootprintsIcon,
  GemIcon,
  HammerIcon,
  HandHeartIcon,
  HandIcon,
  HeartPlusIcon,
  HexagonIcon,
  IdCardIcon,
  LayersIcon,
  LinkIcon,
  MapIcon,
  MedalIcon,
  MegaphoneIcon,
  OctagonIcon,
  OrigamiIcon,
  PersonArmsSpreadIcon,
  PlusIcon,
  RabbitIcon,
  ScissorsIcon,
  SettingsIcon,
  ShieldAlertIcon,
  ShieldCheckIcon,
  ShieldEllipsisIcon,
  ShieldHalfIcon,
  ShieldIcon,
  ShieldOffIcon,
  ShieldPlusIcon,
  ShieldUserIcon,
  SmileIcon,
  SparkleIcon,
  SparklesIcon,
  SquareArrowDownLeftIcon,
  SquareIcon,
  StarIcon,
  SunIcon,
  SwordIcon,
  SwordsIcon,
  TriangleIcon,
  UmbrellaIcon,
  UndoIcon,
  UsersIcon,
  WandSparklesIcon,
} from "lucide-react"

import { cn } from "cn"

import { Button } from "@/registry/allagan/ui/button"
import { IconTile, type IconTone } from "@/registry/allagan/ui/icon-tile"
import { ScrollArea } from "@/registry/allagan/ui/scroll-area"
import {
  Sidebar,
  SidebarContent,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
} from "@/registry/allagan/ui/sidebar"
import {
  Window,
  WindowClose,
  WindowHeader,
  WindowMeta,
  WindowTitle,
} from "@/registry/allagan/ui/window"

type Glyph = React.ComponentType<React.SVGProps<SVGSVGElement>>

/*
 * The General page's icons, shared with the window demo, which recreates the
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
  const id = React.useId().replace(/[^\w-]/g, "")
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

/* An entry's icon, as the window demo draws it. */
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

/*
 * The reference's Orders tiles, in its order: a running chocobo (Companion),
 * a sheet with a quill (Squadron) and a dimmed winged creature (Pet: a
 * Paladin has no pet). No reference shows the panels themselves; they hold
 * only commands known to be there, and Companion Orders is left empty rather
 * than guessed.
 */
const ORDERS: {
  label: string
  icon: Glyph
  entries: Entry[]
  disabled?: boolean
}[] = [
  { label: "Companion Orders", icon: BirdIcon, entries: [] },
  {
    label: "Squadron Orders",
    icon: FilePenLineIcon,
    entries: [
      { name: "Engage", tone: "fire", icon: SwordsIcon },
      { name: "Disengage", tone: "water", icon: UndoIcon },
      { name: "Re-engage", tone: "gold", icon: SwordIcon },
      /* Limit Break's own mark, the crossed blades. */
      { name: "Execute Limit Break", tone: "fire", icon: SwordsIcon },
    ],
  },
  { label: "Pet Orders", icon: OrigamiIcon, entries: [], disabled: true },
]

/*
 * No reference shows these pages: the Paladin's job actions and traits through
 * level 100, from the official job guide
 * (https://na.finalfantasyxiv.com/jobguide/paladin/). The actions run in the
 * order they are learned, and an upgrade takes the slot of the action it
 * replaces, as the Actions & Traits window keeps it: Royal Authority where
 * Rage of Halone was, Expiacion for Spirits Within, Holy Sheltron for
 * Sheltron, Guardian for Sentinel and Imperator for Requiescat. The replaced
 * names aren't listed. Actions that another action changes into
 * (Supplication, Blade of Truth) are listed as the guide lists them. The
 * icons are stand-ins.
 */
const ACTIONS: Entry[] = [
  { name: "Fast Blade", tone: "steel", icon: SwordIcon },
  { name: "Fight or Flight", tone: "fire", icon: FlameIcon },
  { name: "Riot Blade", tone: "steel", icon: SwordsIcon },
  { name: "Total Eclipse", tone: "dark", icon: CircleIcon },
  { name: "Shield Bash", tone: "earth", icon: ShieldIcon },
  { name: "Iron Will", tone: "tank", icon: ShieldIcon },
  { name: "Release Iron Will", tone: "tank", icon: ShieldOffIcon },
  { name: "Shield Lob", tone: "water", icon: ShieldHalfIcon },
  { name: "Royal Authority", tone: "gold", icon: CrownIcon },
  { name: "Expiacion", tone: "fire", icon: SwordsIcon },
  { name: "Holy Sheltron", tone: "tank", icon: ShieldEllipsisIcon },
  { name: "Guardian", tone: "tank", icon: ShieldIcon },
  { name: "Prominence", tone: "gold", icon: SunIcon },
  { name: "Cover", tone: "tank", icon: ShieldUserIcon },
  { name: "Circle of Scorn", tone: "fire", icon: CircleDashedIcon },
  { name: "Hallowed Ground", tone: "light", icon: ShieldCheckIcon },
  { name: "Bulwark", tone: "tank", icon: ShieldPlusIcon },
  { name: "Goring Blade", tone: "dps", icon: SwordIcon },
  { name: "Divine Veil", tone: "light", icon: SparklesIcon },
  { name: "Clemency", tone: "healer", icon: HeartPlusIcon },
  { name: "Intervention", tone: "water", icon: HandHeartIcon },
  { name: "Holy Spirit", tone: "light", icon: SparkleIcon },
  { name: "Intervene", tone: "steel", icon: ChevronsRightIcon },
  { name: "Imperator", tone: "gold", icon: CrownIcon },
  { name: "Passage of Arms", tone: "light", icon: UmbrellaIcon },
  { name: "Holy Circle", tone: "light", icon: CircleDotDashedIcon },
  { name: "Atonement", tone: "gold", icon: SwordIcon },
  { name: "Supplication", tone: "gold", icon: SwordsIcon },
  { name: "Sepulchre", tone: "gold", icon: CrossIcon },
  { name: "Confiteor", tone: "light", icon: StarIcon },
  { name: "Blade of Faith", tone: "light", icon: WandSparklesIcon },
  { name: "Blade of Truth", tone: "light", icon: SparklesIcon },
  { name: "Blade of Valor", tone: "light", icon: StarIcon },
  { name: "Blade of Honor", tone: "light", icon: SwordIcon },
]

/*
 * The Paladin's traits, in the job guide's order (same source as above): the
 * twenty job traits, then the guide's two role traits, Enhanced Rampart and
 * Enhanced Reprisal.
 */
const TRAITS: Entry[] = [
  { name: "Tank Mastery", tone: "tank", icon: ShieldIcon },
  { name: "Oath Mastery", tone: "tank", icon: ShieldAlertIcon },
  { name: "Enhanced Fight or Flight", tone: "fire", icon: FlameIcon },
  { name: "Chivalry", tone: "gold", icon: MedalIcon },
  { name: "Rage of Halone Mastery", tone: "gold", icon: CrownIcon },
  { name: "Divine Magic Mastery", tone: "light", icon: SparkleIcon },
  { name: "Enhanced Prominence", tone: "gold", icon: SunIcon },
  { name: "Enhanced Sheltron", tone: "tank", icon: ShieldHalfIcon },
  { name: "Sword Oath", tone: "steel", icon: SwordIcon },
  { name: "Enhanced Requiescat", tone: "light", icon: StarIcon },
  { name: "Sheltron Mastery", tone: "tank", icon: ShieldEllipsisIcon },
  { name: "Enhanced Intervention", tone: "water", icon: HandHeartIcon },
  { name: "Divine Magic Mastery II", tone: "light", icon: SparklesIcon },
  { name: "Melee Mastery", tone: "steel", icon: SwordsIcon },
  { name: "Spirits Within Mastery", tone: "fire", icon: SwordsIcon },
  { name: "Enhanced Divine Veil", tone: "light", icon: SparklesIcon },
  { name: "Sentinel Mastery", tone: "tank", icon: ShieldIcon },
  { name: "Melee Mastery II", tone: "steel", icon: SwordsIcon },
  { name: "Requiescat Mastery", tone: "gold", icon: CrownIcon },
  { name: "Enhanced Blade of Valor", tone: "light", icon: StarIcon },
  { name: "Enhanced Rampart", tone: "tank", icon: ShieldIcon },
  { name: "Enhanced Reprisal", tone: "dps", icon: SwordIcon },
]

/* The Main Commands grid repeats the main menu's seven categories. */
const MAIN_COMMANDS: { label: string; icon?: Glyph; glyph?: string }[] = [
  { label: "Character", icon: IdCardIcon },
  { label: "Duty", glyph: "!" },
  { label: "Logs", icon: BookOpenIcon },
  { label: "Travel", icon: MapIcon },
  { label: "Party", icon: FlagIcon },
  { label: "Social", icon: SmileIcon },
  { label: "System", glyph: "XIV" },
]

/* The tank role actions, in the order a Paladin learns them. */
const ROLE: Entry[] = [
  { name: "Rampart", tone: "tank", icon: ShieldIcon },
  { name: "Low Blow", tone: "dps", icon: HandIcon },
  { name: "Provoke", tone: "fire", icon: MegaphoneIcon },
  { name: "Interject", tone: "lightning", icon: BanIcon },
  { name: "Reprisal", tone: "dps", icon: SwordIcon },
  { name: "Arm's Length", tone: "steel", icon: HandIcon },
  { name: "Shirk", tone: "wind", icon: UndoIcon },
]

/* Extras, as the Actions & Traits window lists them. */
const EXTRAS: Entry[] = [
  { name: "Group Pose", tone: "dps", icon: UsersIcon },
  { name: "Idling Camera", tone: "ice", icon: CameraIcon },
  { name: "Command Panel", tone: "gold", icon: SquareArrowDownLeftIcon },
]

/*
 * The main menu's categories, with the commands the main menu lists in each:
 * the same lists as the main-menu, dropdown-menu and menubar demos.
 * Character and System copy their crops. No reference shows Duty, Logs, Party
 * or Social, and the Travel crop is cut off above Mount Speed: those follow
 * the official manual's "Navigating the Game Screen"
 * (https://na.finalfantasyxiv.com/game_manual/view/, updated 12/01/2026), in
 * its order. A level 100 Paladin has every entry, so none is dimmed here.
 */
const COMMANDS: Record<string, string[]> = {
  Character: [
    "Stance",
    "Actions & Traits",
    "Adventurer Plate",
    "Portraits",
    "Currency",
    "Character",
    "Armoury Chest",
    "Inventory",
    "Chocobo Saddlebag",
    "Companion",
    "Mount Guide",
    "Minion Guide",
    "Facewear",
    "Fashion Accessories",
    "Blue Magic Spellbook",
    "PvP Profile",
    "Gold Saucer",
    "Achievements",
  ],
  Duty: [
    "Recommendations",
    "Collection",
    "Key Items",
    "Journal",
    "Duty Finder",
    "Raid Finder",
    "V&C Dungeon Finder",
    "Duty Support",
    "Trust",
    "Duty Recorder",
    "New Game+",
    "Hall of the Novice",
    "Timers",
  ],
  Logs: [
    "Hunting Log",
    "Sightseeing Log",
    "Crafting Log",
    "Gathering Log",
    "Fishing Log",
    "Fish Guide",
    "Orchestrion List",
    "Challenge Log",
  ],
  Travel: [
    "Aether Currents",
    "Mount Speed",
    "Shared FATE",
    "Map",
    "Teleport",
    "Return",
  ],
  Party: [
    "Party Members",
    "Party Finder",
    "Signs",
    "Waymarks",
    "Strategy Board",
    "Record Ready Check",
    "Ready Check",
    "Countdown",
  ],
  Social: [
    "Player Search",
    "Fellowship Finder",
    "Emotes",
    "Free Company",
    "Housing",
    "PvP Team",
    "Linkshells",
    "Cross-world Linkshell",
    "Fellowships",
    "Friend List",
    "Contacts",
    "Blacklist",
    "Mute List",
    "Term Filter",
  ],
  System: [
    "Support Desk",
    "Official Sites",
    "Playguide",
    "Active Help",
    "Character Configuration",
    "System Configuration",
    "HUD Layout",
    "User Macros",
    "Keybind",
    "Configuration Sharing",
    "License",
    "Log Out",
    "Exit Game",
  ],
}

const CATEGORIES = [
  "Actions",
  "Role",
  "Traits",
  "Duties",
  "Performance",
] as const

type View =
  | (typeof CATEGORIES)[number]
  | "General"
  | "Extras"
  | `orders:${string}`
  | `main:${string}`

const LISTS: Record<string, Entry[]> = {
  Actions: ACTIONS,
  Role: ROLE,
  Traits: TRAITS,
  Duties: [],
  Performance: [],
  General: GENERAL,
  Extras: EXTRAS,
}

function entriesFor(view: View): Entry[] {
  if (view in LISTS) return LISTS[view]
  if (view.startsWith("orders:")) {
    return ORDERS.find((order) => order.label === view.slice(7))?.entries ?? []
  }
  const command = view.slice(5)
  const meta = MAIN_COMMANDS.find((item) => item.label === command)
  return (COMMANDS[command] ?? []).map((name) => ({
    name,
    tone: "lacquer",
    icon: meta?.icon ?? SettingsIcon,
  }))
}

/*
 * The Paladin crest beside the job name: a flat-topped shield edged in gold
 * with a bar under its top and a line down its middle, about 15 by 19px.
 */
function PaladinCrest({ className, ...props }: React.ComponentProps<"svg">) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinejoin="round"
      className={className}
      {...props}
    >
      <path
        d="M4.5 2.75h15v7.75c0 5-3.2 8.7-7.5 10.75-4.3-2.05-7.5-5.75-7.5-10.75z"
        fill="rgb(0 0 0 / 35%)"
      />
      <path d="M5.25 5.6h13.5M12 5.6v15" />
    </svg>
  )
}

function CommandTile({ icon: Icon, glyph }: { icon?: Glyph; glyph?: string }) {
  return (
    <IconTile
      tone="lacquer"
      icon={Icon ? <Icon aria-hidden="true" /> : undefined}
      className="text-[#ecc165]"
    >
      <span
        aria-hidden="true"
        className={cn(
          "leading-none font-black",
          glyph === "!" ? "text-[1rem]" : "text-[0.625rem]"
        )}
      >
        {glyph}
      </span>
    </IconTile>
  )
}

export default function SidebarDemo() {
  const [open, setOpen] = React.useState(true)
  const [view, setView] = React.useState<View>("General")
  const [command, setCommand] = React.useState("Character")
  // The reference rings the first Orders tile, Companion, as the one chosen.
  const [order, setOrder] = React.useState("Companion Orders")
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
        Actions &amp; Traits
      </Button>
    )
  }

  const showCommand = (label: string) => {
    setCommand(label)
    setView(`main:${label}`)
  }

  const showOrder = (label: string) => {
    setOrder(label)
    setView(`orders:${label}`)
  }

  /*
   * Only the page on screen is the current page. The ring on the remembered
   * Orders and Main Commands tiles, and the wash on their group heading, are
   * visual state: they keep the game's look without claiming to be current.
   */
  const current = (shown: boolean) => (shown ? ("page" as const) : false)

  const entries = entriesFor(view)
  const page = view.startsWith("orders:")
    ? view.slice(7)
    : view.startsWith("main:")
      ? view.slice(5)
      : view

  return (
    <Window className="h-[27.75rem] w-[54rem] shrink-0">
      <WindowHeader className="gap-0.5 pt-0">
        <WindowTitle>Actions &amp; Traits</WindowTitle>
        <WindowMeta>
          <span className="font-xiv-numeric text-[0.75rem] tracking-wide text-xiv-text xiv-outline">
            LEVEL 100
          </span>
          <PaladinCrest className="size-[1.375rem] self-center text-xiv-gold" />
          <span className="xiv-heading text-lg text-xiv-gold">Paladin</span>
        </WindowMeta>
        <WindowClose ref={closeRef} onClick={() => setOpen(false)} />
      </WindowHeader>
      <SidebarProvider
        className="min-h-0 flex-1"
        style={{ "--sidebar-width": "11.0625rem" } as React.CSSProperties}
      >
        {/* The game's category column never folds. */}
        <Sidebar collapsible="none">
          <SidebarContent className="pt-1">
            <SidebarMenu className="pl-1">
              {CATEGORIES.map((label) => (
                <SidebarMenuItem key={label}>
                  <SidebarMenuButton
                    isActive={view === label}
                    onClick={() => setView(label)}
                  >
                    {label}
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
              <SidebarMenuItem>
                <SidebarMenuButton
                  isActive={view.startsWith("orders:")}
                  aria-current={false}
                  onClick={() => showOrder(order)}
                >
                  Orders
                </SidebarMenuButton>
                <SidebarMenuSub>
                  {ORDERS.map(({ label, icon, disabled }) => (
                    <SidebarMenuSubItem key={label}>
                      <SidebarMenuSubButton
                        size="icon"
                        render={<button />}
                        aria-label={label}
                        aria-disabled={disabled ? "true" : undefined}
                        isActive={order === label}
                        aria-current={current(view === `orders:${label}`)}
                        onClick={disabled ? undefined : () => showOrder(label)}
                      >
                        <CommandTile icon={icon} />
                      </SidebarMenuSubButton>
                    </SidebarMenuSubItem>
                  ))}
                </SidebarMenuSub>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton
                  isActive={view === "General"}
                  onClick={() => setView("General")}
                >
                  General
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton
                  isActive={view.startsWith("main:")}
                  aria-current={false}
                  onClick={() => showCommand(command)}
                >
                  Main Commands
                </SidebarMenuButton>
                <SidebarMenuSub>
                  {MAIN_COMMANDS.map(({ label, icon, glyph }) => (
                    <SidebarMenuSubItem key={label}>
                      <SidebarMenuSubButton
                        size="icon"
                        render={<button />}
                        aria-label={label}
                        isActive={command === label}
                        aria-current={current(view === `main:${label}`)}
                        onClick={() => showCommand(label)}
                      >
                        <CommandTile icon={icon} glyph={glyph} />
                      </SidebarMenuSubButton>
                    </SidebarMenuSubItem>
                  ))}
                </SidebarMenuSub>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton
                  isActive={view === "Extras"}
                  onClick={() => setView("Extras")}
                >
                  Extras
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarContent>
        </Sidebar>
        <SidebarInset className="pb-3">
          <ScrollArea className="min-h-0 flex-1">
            {entries.length > 0 ? (
              <ul
                aria-label={page}
                className="grid grid-cols-3 content-start gap-y-2.5 pt-1.5 pr-3 pb-2 pl-6"
              >
                {entries.map((entry) => (
                  <li
                    key={entry.name}
                    className="flex h-[2.375rem] items-center gap-2.5"
                  >
                    {/* The bevel lies over the art, so the art can't hide it. */}
                    <span
                      className={cn(
                        "relative size-[2.375rem] shrink-0 overflow-hidden rounded-[0.25rem] shadow-[0_0_0_1px_rgb(0_0_0/80%)] after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] after:shadow-[inset_0_1px_0_rgb(255_255_255/35%),inset_0_-2px_3px_rgb(0_0_0/45%)]",
                        entry.tone === "lacquer" &&
                          "[&>[data-slot=icon-tile]]:text-[#ecc165]"
                      )}
                    >
                      <ActionIcon {...entry} />
                    </span>
                    <span className="w-32 text-[0.875rem] leading-[1.05] text-xiv-text xiv-outline">
                      {entry.name}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              // No reference shows this page's entries: say so rather than leave a blank pane.
              <p className="pt-2 pl-6 text-[0.875rem] text-xiv-label xiv-outline">
                The {page} page isn&apos;t part of this example.
              </p>
            )}
          </ScrollArea>
        </SidebarInset>
      </SidebarProvider>
    </Window>
  )
}
