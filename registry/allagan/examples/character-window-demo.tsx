"use client"

import * as React from "react"
import {
  AxeIcon,
  BookIcon,
  BookOpenIcon,
  BowArrowIcon,
  CrosshairIcon,
  FeatherIcon,
  FishIcon,
  FlameIcon,
  FootprintsIcon,
  GemIcon,
  HammerIcon,
  HandFistIcon,
  HandIcon,
  HardHatIcon,
  NotebookTextIcon,
  PaletteIcon,
  PickaxeIcon,
  PlusIcon,
  QuestionMarkIcon,
  RotateCwIcon,
  ShieldHalfIcon,
  ShieldIcon,
  ShirtIcon,
  SliceIcon,
  SlashIcon,
  SparklesIcon,
  SquareStackIcon,
  StarIcon,
  SwordIcon,
  SwordsIcon,
  VenetianMaskIcon,
  WandIcon,
  WandSparklesIcon,
  WatchIcon,
} from "lucide-react"

import { StageNote, useStageNote } from "@/registry/allagan/examples/stage-note"
import { Button } from "@/registry/allagan/ui/button"
import {
  CharacterAttribute,
  CharacterAttributes,
  CharacterAttributesHeading,
  CharacterClass,
  CharacterEquipment,
  CharacterEquipmentColumn,
  CharacterEquipmentSlot,
  CharacterGearButton,
  CharacterGearSet,
  CharacterGearSetCaption,
  CharacterGearSets,
  CharacterGearSetsButton,
  CharacterGearToolbar,
  CharacterModel,
  CharacterParameter,
  CharacterParameters,
  CharacterProfile,
  CharacterWindow,
  ItemLevelIcon,
} from "@/registry/allagan/ui/character-window"
import {
  DutyFinderPanel,
  DutyFinderTab,
  DutyFinderTabs,
  DutyFinderTabsList,
} from "@/registry/allagan/ui/duty-finder"
import { IconTile } from "@/registry/allagan/ui/icon-tile"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/registry/allagan/ui/tabs"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/registry/allagan/ui/tooltip"
import { Window, WindowClose, WindowHeader } from "@/registry/allagan/ui/window"

/* A stand-in glyph: a lucide icon, or one of the line drawings below in the same style. */
type Glyph = React.ComponentType<React.SVGProps<SVGSVGElement>>

function LineGlyph({ children, ...props }: React.SVGProps<SVGSVGElement>) {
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
      {children}
    </svg>
  )
}

/* Legs: a waistband over two short columns. */
function PantsIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <LineGlyph {...props}>
      <path d="M6.5 3h11v4h-11zM6.5 7 5 21h5l2-9.5 2 9.5h5L17.5 7" />
    </LineGlyph>
  )
}

/* A necklace: a small stone hanging from a short arc. */
function NecklaceIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <LineGlyph {...props}>
      <path d="M5 3.5c.4 5.6 3.2 9 7 9s6.6-3.4 7-9M12 12.5v1.5" />
      <path d="m12 14.5-2.6 3.2L12 21l2.6-3.3z" fill="currentColor" />
    </LineGlyph>
  )
}

/* A ring: a band seen at an angle, its hole showing above the near side. */
function RingIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <LineGlyph {...props}>
      <ellipse cx="12" cy="13" rx="8.5" ry="6.5" />
      <ellipse cx="12" cy="11.5" rx="5.5" ry="3.5" />
    </LineGlyph>
  )
}

/* Lancer: the diagonal lance the Social table draws for Kain. */
function LanceIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <LineGlyph {...props}>
      <path d="M3 3l11 11M11.5 15.5l4-4" />
      <path d="M13.4 15.6l2.2-2.2L21 21z" fill="currentColor" />
    </LineGlyph>
  )
}

/* Reaper: a scythe, its crescent blade sweeping off the top of a long haft. */
function ScytheIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <LineGlyph {...props}>
      <path d="M7 22 16.5 3" />
      <path
        d="M16 4C11.5 1.8 6.4 2.6 3 6.4c3.8-1.4 8-1.2 12 .9z"
        fill="currentColor"
      />
    </LineGlyph>
  )
}

/* Viper: the crest accordion-demo draws, two cream fangs side by side with dark slits. */
function ViperCrestIcon(props: React.SVGProps<SVGSVGElement>) {
  const fang = React.useId()
  return (
    <svg viewBox="0 0 24 24" {...props}>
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

/*
 * The Disciples of the Hand, as crafting-demo draws their tabs after grok-crafting-log-recipe-menu-01:
 * filled silhouettes in the tile's ink.
 */
function FilledGlyph({ children, ...props }: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
      {children}
    </svg>
  )
}

/* Carpenter: the saw. */
function SawIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <FilledGlyph {...props}>
      <path d="M1.6 5.2 5.2 1.6l12.4 12.4-3.6 3.6Z" />
      <path
        fillRule="evenodd"
        d="M13.4 18.2 18.2 13.4 22 17.2a1.7 1.7 0 0 1 0 2.4L19.6 22a1.7 1.7 0 0 1-2.4 0Zm4.2-1.8-1.2 1.2 2.4 2.4 1.2-1.2Z"
      />
      <path d="M3 6.6 4 7.6 2.7 8.3Zm2.6 2.6 1 1-1.3.7Zm2.6 2.6 1 1-1.3.7Zm2.6 2.6 1 1-1.3.7Z" />
    </FilledGlyph>
  )
}

/* Blacksmith: the anvil. */
function CrafterAnvilIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <FilledGlyph {...props}>
      <path d="M1.5 7.2c2.2.1 4-.2 5.5-.9H21.5v3.6h-3.1c-1.7 0-2.8 1-2.8 2.7v2.2h2.2v1.4l1.6 2.1H4.6l1.6-2.1v-1.4h2.2v-2.2c0-1.7-1-2.7-2.6-2.7-1.8 0-3.3-.9-4.3-2.7Z" />
    </FilledGlyph>
  )
}

/* Armorer: the helm in profile. */
function HelmIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <FilledGlyph {...props}>
      <path
        fillRule="evenodd"
        d="M6.8 21.5 6.2 18.4 3.3 16.6 4.6 14.4 3.2 12.2C3.6 7 7.4 3.6 12.3 3.6c1.1-1.5 3-2.3 5-2-1 .6-1.6 1.4-1.8 2.5 2.9 1.3 4.8 4.3 4.8 7.9 0 3.6-1.5 6.2-3.9 7.7l.2 1.8ZM4.6 10.6h8.1v1.5H4.4ZM6.4 14.1l1.2-.6.6 1.2-1.2.6Zm2.4-.3 1.2-.6.6 1.2-1.2.6Zm.4 2.4 1.2-.6.6 1.2-1.2.6Z"
      />
    </FilledGlyph>
  )
}

/* Goldsmith: the tiara. */
function TiaraIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <FilledGlyph {...props}>
      <path
        fillRule="evenodd"
        d="M2 18.6c1.6-5.5 4.7-8.3 7.1-6.6.6-2.6 1.6-4.7 2.9-6.4 1.3 1.7 2.3 3.8 2.9 6.4 2.4-1.7 5.5 1.1 7.1 6.6-6.4-2.2-13.6-2.2-20 0Zm10-9.4a1.6 1.6 0 1 0 0 3.2 1.6 1.6 0 0 0 0-3.2Z"
      />
      <circle cx="12" cy="3.9" r="1.3" />
      <circle cx="5" cy="11.4" r="1" />
      <circle cx="19" cy="11.4" r="1" />
      <path d="M2.4 19.6c6.3-2.1 12.9-2.1 19.2 0l-.4 1.6c-6-1.9-12.4-1.9-18.4 0Z" />
    </FilledGlyph>
  )
}

/* Leatherworker: the stretched hide. */
function HideIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <FilledGlyph {...props}>
      <path
        fillRule="evenodd"
        d="M3.2 2.6c3 1.4 14.6 1.4 17.6 0-1.2 3.3-1.2 15.5 0 18.8-3-1.4-14.6-1.4-17.6 0 1.2-3.3 1.2-15.5 0-18.8ZM7 6.6h2.6v2.6H7Zm3.7 0h2.6v2.6h-2.6Zm3.7 0H17v2.6h-2.6ZM7 10.7h2.6v2.6H7Zm3.7 0h2.6v2.6h-2.6Zm3.7 0H17v2.6h-2.6ZM7 14.8h2.6v2.6H7Zm3.7 0h2.6v2.6h-2.6Zm3.7 0H17v2.6h-2.6Z"
      />
    </FilledGlyph>
  )
}

/* Weaver: the spindle and thread. */
function SpindleIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <FilledGlyph {...props}>
      <path
        fillRule="evenodd"
        d="M4.4 2.2c5.6.8 13.3 7.8 17.4 19.4C10.3 17.6 3.6 9.9 4.4 2.2Zm4.6 4.3-.8.9 6.6 6.2.8-.9Zm-1.6 3-.8.9 6.6 6.2.8-.9Zm4.8-5.6-.8.9 6.6 6.2.8-.9Z"
      />
      <path
        fill="none"
        stroke="currentColor"
        strokeWidth="1.1"
        strokeLinecap="round"
        d="M9.2 15.4c-3.1-.6-6 .7-6.1 2.8 0 1.9 2.8 2.6 4.9 1.5 1.7-.9 3.4-.6 4.3.9"
      />
    </FilledGlyph>
  )
}

/* Alchemist: the alembic. */
function AlembicIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <FilledGlyph {...props}>
      <path
        fillRule="evenodd"
        d="M10.3 3.4h3.2v2.8c2.9 1.1 4.9 3.7 4.9 6.6 0 .4 0 .8-.1 1.2H5.7c-.1-.4-.1-.8-.1-1.2 0-2.9 2-5.5 4.7-6.6Zm1.6 5.8a1.4 1.4 0 1 0 0 2.8 1.4 1.4 0 0 0 0-2.8Z"
      />
      <path d="m13 4.2 7.1-3.2.6 1.2-7.1 3.2Z" />
      <path d="M5.2 15.1h13.6c-.5 1.6-2 2.6-3.6 2.8l1.3 2.6h-2.4l-1-2.2h-2.2l-1 2.2H7.5l1.3-2.6c-1.6-.2-3.1-1.2-3.6-2.8Z" />
    </FilledGlyph>
  )
}

/* Culinarian: the loaf. */
function LoafIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <FilledGlyph {...props}>
      <path
        fillRule="evenodd"
        d="M1.8 14.6c0-4.6 4.6-7.8 10.2-7.8s10.2 3.2 10.2 7.8c0 1.9-1.4 3.2-3.3 3.2H5.1c-1.9 0-3.3-1.3-3.3-3.2Zm5.9-5.2-1.2.6 1.6 3.3 1.2-.6Zm4.2-.9-1.3.4 1.1 3.5 1.3-.4Zm4.6.4-1.3.2.6 3.6 1.3-.2Z"
      />
    </FilledGlyph>
  )
}

/* Botanist: a sickle, its crescent blade curving up and over from a short haft, in the same filled style. */
function SickleIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <FilledGlyph {...props}>
      <path d="M9.6 14.4C7.9 8.4 11.3 3 17.2 2.5c2.5-.2 4.4.9 4.9 2.6-1.6-.9-3.5-1.1-5.4-.5-4 1.2-6.1 5-5.4 9.3Z" />
      <path d="M8.7 13.3 11.3 15.9 4.6 22.6a1.84 1.84 0 0 1-2.6-2.6Z" />
    </FilledGlyph>
  )
}

/* Dancer: a pair of rings, the chakrams. */
function ChakramsIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <LineGlyph {...props}>
      <circle cx="8.5" cy="9.5" r="5.5" />
      <circle cx="15.5" cy="14.5" r="5.5" />
    </LineGlyph>
  )
}

type GearSlot = {
  slot: string
  label: string
  /* Heard after the label, to tell the two rings apart. */
  hand?: string
  /* No art: an empty slot. */
  icon?: Glyph
  /* `null`: a slot with no condition bar. */
  condition: number | null
}

/* Every slot is at full condition, as in both references. */
const LEFT_GEAR: GearSlot[] = [
  { slot: "head", label: "Head", icon: HardHatIcon, condition: 1 },
  { slot: "body", label: "Body", icon: ShirtIcon, condition: 1 },
  { slot: "hands", label: "Hands", icon: HandIcon, condition: 1 },
  { slot: "legs", label: "Legs", icon: PantsIcon, condition: 1 },
  { slot: "feet", label: "Feet", icon: FootprintsIcon, condition: 1 },
]

/*
 * The off hand heads the right column, above the accessories; a Gladiator carries a shield there. Both
 * ring slots are labelled "Ring" on this window; screen readers also hear which hand each is for. The
 * soul crystal ends the column with no condition bar, as in grok-character-window-jobs-01; a level 15
 * Gladiator has no job stone yet, so it is empty.
 */
const RIGHT_GEAR: GearSlot[] = [
  { slot: "off-hand", label: "Off Hand", icon: ShieldIcon, condition: 1 },
  { slot: "earrings", label: "Earrings", icon: GemIcon, condition: 1 },
  { slot: "necklace", label: "Necklace", icon: NecklaceIcon, condition: 1 },
  { slot: "bracelets", label: "Bracelets", icon: WatchIcon, condition: 1 },
  {
    slot: "ring-1",
    label: "Ring",
    hand: "right",
    icon: RingIcon,
    condition: 1,
  },
  { slot: "ring-2", label: "Ring", hand: "left", icon: RingIcon, condition: 1 },
  { slot: "soul-crystal", label: "Soul Crystal", condition: null },
]

type JobTone = "tank" | "healer" | "dps" | "craft"
type JobGroupData = {
  role: string
  tone: JobTone
  icon: Glyph
  /* Level ("-" until unlocked), name, stand-in icon. */
  jobs: [string, string, Glyph][]
}

/*
 * Classes/Jobs, laid out as in grok-character-window-jobs-01: Tank and Healer on the left; Melee,
 * Physical Ranged and Magical Ranged DPS on the right; then the jobs the current game adds. This
 * character is a level 15 Gladiator: a class shows under its own name until its job is unlocked
 * (Gladiator, not Paladin), jobs with no class show under the job's name, and every level but
 * Gladiator's is "-".
 */
const DOW_DOM: JobGroupData[][] = [
  [
    {
      role: "Tank",
      tone: "tank",
      icon: ShieldIcon,
      jobs: [
        ["15", "Gladiator", SwordsIcon],
        ["-", "Marauder", AxeIcon],
        ["-", "Dark Knight", SwordIcon],
        ["-", "Gunbreaker", ShieldHalfIcon],
      ],
    },
    {
      role: "Healer",
      tone: "healer",
      icon: PlusIcon,
      jobs: [
        ["-", "Conjurer", WandIcon],
        ["-", "Scholar", BookOpenIcon],
        ["-", "Astrologian", StarIcon],
        ["-", "Sage", FeatherIcon],
      ],
    },
    /*
     * Blue Mage is the game's one limited job, and the Classes/Jobs tab files it apart from the five role
     * groups, under Limited Jobs. grok-character-window-jobs-01 predates it; the group closes the shorter
     * left column.
     */
    {
      role: "Limited Jobs",
      tone: "dps",
      icon: VenetianMaskIcon,
      jobs: [["-", "Blue Mage", VenetianMaskIcon]],
    },
  ],
  [
    {
      role: "Melee DPS",
      tone: "dps",
      icon: SwordIcon,
      jobs: [
        ["-", "Pugilist", HandFistIcon],
        ["-", "Lancer", LanceIcon],
        ["-", "Rogue", SliceIcon],
        ["-", "Samurai", SlashIcon],
        ["-", "Reaper", ScytheIcon],
        ["-", "Viper", ViperCrestIcon],
      ],
    },
    {
      role: "Physical Ranged DPS",
      tone: "dps",
      icon: BowArrowIcon,
      jobs: [
        ["-", "Archer", BowArrowIcon],
        ["-", "Machinist", CrosshairIcon],
        ["-", "Dancer", ChakramsIcon],
      ],
    },
    {
      role: "Magical Ranged DPS",
      tone: "dps",
      icon: WandSparklesIcon,
      jobs: [
        ["-", "Thaumaturge", FlameIcon],
        ["-", "Arcanist", BookIcon],
        ["-", "Red Mage", GemIcon],
        ["-", "Pictomancer", PaletteIcon],
      ],
    },
  ],
]

/* DotL/DotH: the Land on the left, the Hand on the right, each in the game's order. The Hand's glyphs are the crafting log's tab glyphs. */
const DOL_DOH: JobGroupData[] = [
  {
    role: "Disciples of the Land",
    tone: "craft",
    icon: PickaxeIcon,
    jobs: [
      ["-", "Miner", PickaxeIcon],
      ["-", "Botanist", SickleIcon],
      ["-", "Fisher", FishIcon],
    ],
  },
  {
    role: "Disciples of the Hand",
    tone: "craft",
    icon: HammerIcon,
    jobs: [
      ["-", "Carpenter", SawIcon],
      ["-", "Blacksmith", CrafterAnvilIcon],
      ["-", "Armorer", HelmIcon],
      ["-", "Goldsmith", TiaraIcon],
      ["-", "Leatherworker", HideIcon],
      ["-", "Weaver", SpindleIcon],
      ["-", "Alchemist", AlembicIcon],
      ["-", "Culinarian", LoafIcon],
    ],
  },
]

/* Job icon stand-ins: a gold-rimmed square tinted by role, with a cream glyph, as in the reference. */
const JOB_TILES: Record<JobTone, string> = {
  tank: "linear-gradient(to bottom, #3f61ad, #182a58)",
  healer: "linear-gradient(to bottom, #3f7f3a, #16391a)",
  dps: "linear-gradient(to bottom, #8f3e2c, #3c140d)",
  craft: "linear-gradient(to bottom, #6e5c3a, #2e2414)",
}
const ROLE_MARKS: Record<JobTone, string> = {
  tank: "text-[#7fa6ff]",
  healer: "text-[#7fd87a]",
  dps: "text-[#ff8a72]",
  craft: "text-[#e2c27a]",
}

/* A role group: grey heading with its role mark over a rule, then rows of job icon, gold level, name and a thin EXP track. */
function JobGroup({ role, tone, icon: RoleIcon, jobs }: JobGroupData) {
  return (
    <section className="flex flex-col gap-1">
      <h3 className="flex items-center gap-1.5 border-b border-xiv-label/30 text-[0.875rem] leading-6 font-normal text-xiv-label xiv-outline">
        <RoleIcon
          aria-hidden="true"
          strokeWidth={2.75}
          className={`size-3.5 drop-shadow-[0_1px_1px_rgb(0_0_0/80%)] ${ROLE_MARKS[tone]}`}
        />
        {role}
      </h3>
      <ul className="flex flex-col gap-[0.1875rem]">
        {jobs.map(([level, job, JobIcon]) => (
          <li
            key={job}
            className="grid grid-cols-[1.5rem_1.375rem_1fr] items-center gap-1.5"
          >
            <span className="size-6 overflow-hidden rounded-[0.2rem] shadow-[0_0_0_1px_#000]">
              <IconTile
                icon={<JobIcon />}
                style={{ background: JOB_TILES[tone] }}
                className="text-[#f2dfb0] shadow-[inset_0_0_0_1px_#b8955a] [&>svg]:size-[62%]"
              />
            </span>
            <span className="text-center font-xiv-title text-[1.5rem] leading-none text-xiv-gold xiv-outline">
              {level}
            </span>
            <span className="flex min-w-0 flex-col">
              <span className="truncate text-[0.875rem] leading-[1.125rem] text-xiv-text-strong xiv-outline">
                {job}
              </span>
              <span
                aria-hidden="true"
                className="h-[3px] w-[5.5rem] rounded-full bg-black/35 shadow-[inset_0_1px_1px_rgb(0_0_0/50%)]"
              />
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}

/* The character in the preview: a soft, shaded head-and-shoulders silhouette lit from above. */
function ModelSilhouette() {
  return (
    <svg
      viewBox="0 0 60 70"
      aria-hidden="true"
      preserveAspectRatio="xMidYMax meet"
      className="absolute inset-x-0 bottom-0 mx-auto h-[82%] w-full"
    >
      <defs>
        <radialGradient id="character-model-fill" cx="0.45" cy="0.25" r="0.85">
          <stop offset="0" stopColor="#6a6e76" />
          <stop offset="0.55" stopColor="#474a50" />
          <stop offset="1" stopColor="#2e3034" />
        </radialGradient>
        <radialGradient id="character-model-spot" cx="0.5" cy="0.35" r="0.6">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.07" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse
        cx="30"
        cy="30"
        rx="30"
        ry="30"
        fill="url(#character-model-spot)"
      />
      <path
        d="M30 8c6.6 0 11 5.2 11 12.4 0 5.6-2.6 10.6-6.4 13v4.4c0 1.4.9 2.6 2.2 3.1l9.8 3.6c4.8 1.8 8 6.4 8.4 11.5L56 70H4l1-14c.4-5.1 3.6-9.7 8.4-11.5l9.8-3.6c1.3-.5 2.2-1.7 2.2-3.1v-4.4C21.6 31 19 26 19 20.4 19 13.2 23.4 8 30 8Z"
        fill="url(#character-model-fill)"
        stroke="rgb(255 255 255 / 14%)"
        strokeWidth="0.5"
      />
    </svg>
  )
}

/* A control with only an icon, named by the floating white label the game shows on hover. */
function Labelled({
  label,
  detail,
  children,
}: {
  label: string
  /* Heard after the label but not shown, to tell apart two controls with the same label. */
  detail?: string
  children: React.ReactElement
}) {
  return (
    <Tooltip type="label">
      <TooltipTrigger render={children} />
      <TooltipContent sideOffset={2} className="text-[1.125rem]">
        {label}
        {detail ? <span className="sr-only"> ({detail})</span> : null}
      </TooltipContent>
    </Tooltip>
  )
}

/* Gear art stand-ins sit on the game's olive-grey item plate. */
const GEAR_PLATE = {
  background:
    "linear-gradient(to bottom, #84837f, #5a5d52 30%, #5a5d52 85%, #52524a)",
}
const gearArt = "text-[#ddd3bb]"

/* The demo keeps this many gear sets; the game keeps far more. Save stops, and says so, when the list is full. */
const GEAR_SET_CAPACITY = 5
const GEAR_SET_LEVEL = "12"

/* Notes about destinations outside this example, shown under the scene only after activation. */
const OPENS = {
  glamour: "Opens Glamour Plates. Not part of this example.",
  portraits: "Opens Portraits. Not part of this example.",
  armoury: "Opens the Armoury Chest. Not part of this example.",
  help: "Opens the Gear Set List help. Not part of this example.",
  full: `The gear set list is full: this example keeps ${GEAR_SET_CAPACITY} gear sets.`,
}

/*
 * A rounded, recessed frame for the pages no reference shows, saying so: the window's panel recess,
 * which keeps its label and the ring legible on the pale themes too. The page takes focus, as it holds
 * nothing focusable, and shows the tabs' ring round the frame.
 */
const emptyPage =
  "grid min-h-72 flex-1 place-items-center rounded-[0.5rem] bg-[color-mix(in_srgb,var(--xiv-window-bottom)_80%,var(--xiv-outline))] px-6 text-center text-[0.9375rem] text-xiv-label shadow-[inset_0_0_0_1px_rgb(0_0_0/35%),inset_0_1px_0_1px_rgb(255_255_255/4%)] xiv-outline"

/* Whether an element is fully inside the stage that pans it, or the viewport without one. */
function inView(element: HTMLElement | null) {
  if (!element) return false
  const box = element.getBoundingClientRect()
  const area = element
    .closest("[data-slot=stage]")
    ?.getBoundingClientRect() ?? {
    left: 0,
    top: 0,
    right: window.innerWidth,
    bottom: window.innerHeight,
  }
  return (
    box.left >= area.left &&
    box.top >= area.top &&
    box.right <= area.right &&
    box.bottom <= area.bottom
  )
}

/*
 * On a stage that shows only part of the scene, a control reached with the keyboard is scrolled fully into
 * view, also when the stage has panned it half out of sight.
 */
function revealFocus(event: React.FocusEvent<HTMLElement>) {
  const target = event.target
  if (!event.currentTarget.contains(target)) return
  if (!target.matches(":focus-visible")) return
  target.scrollIntoView({ block: "nearest", inline: "nearest" })
}

export default function CharacterWindowDemo() {
  const [open, setOpen] = React.useState(true)
  /*
   * At rest the scene is neon-character-window-gearset-uiguide-01: the pointer on the Gear Set List
   * button, its label up, the list itself closed. The button opens the list beside the window, as in
   * neon-character-window-equip-uiguide-02.
   */
  const [gearSetsOpen, setGearSetsOpen] = React.useState(false)
  const gearSetsTrigger = React.useRef<HTMLButtonElement>(null)
  const gearSetsRef = React.useRef<HTMLElement>(null)
  /* The button's label is up at rest, as in the reference, unless the stage is too narrow to show the button. */
  const [gearSetsHint, setGearSetsHint] = React.useState(false)
  const gearSetsId = React.useId()
  const equipHintId = React.useId()
  const [gearSets, setGearSets] = React.useState(["Gladiateur"])
  /*
   * The row the list has chosen (browsing) and the set being worn are separate. Nothing is worn
   * ("No gear set is chosen."), so no row is chosen either until the pointer or the keyboard picks one.
   */
  const [chosen, setChosen] = React.useState<string | null>(null)
  const [equipped, setEquipped] = React.useState<number | null>(null)
  const [note, post, revision] = useStageNote()
  const rootRef = React.useRef<HTMLDivElement>(null)
  const reopened = React.useRef(false)

  const full = gearSets.length >= GEAR_SET_CAPACITY

  /* Reopening moves focus into the window, to its close button. */
  React.useEffect(() => {
    if (!open || !reopened.current) return
    reopened.current = false
    rootRef.current
      ?.querySelector<HTMLElement>(
        "[data-slot=character-window] [data-window-close]"
      )
      ?.focus()
  }, [open])

  React.useLayoutEffect(() => {
    if (open) setGearSetsHint(inView(gearSetsTrigger.current))
  }, [open])

  /*
   * Opening the Gear Set List brings its window into view and moves focus into it, to the list: the
   * chosen set if it can take focus, else the list's tab stop, else the first set that isn't disabled.
   * Each is looked up on its own, so reopening on a chosen set 2 never lands on set 1 (Enter would
   * equip the wrong set).
   */
  React.useEffect(() => {
    const list = gearSetsRef.current
    if (!gearSetsOpen || !list) return
    list.scrollIntoView({ block: "nearest", inline: "nearest" })
    const usable = ":not([aria-disabled=true])"
    const target =
      list.querySelector<HTMLElement>(
        `[role=option][aria-selected=true]${usable}`
      ) ??
      list.querySelector<HTMLElement>(`[role=option][tabindex="0"]${usable}`) ??
      list.querySelector<HTMLElement>(`[role=option]${usable}`)
    target?.focus({ preventScroll: true })
  }, [gearSetsOpen])

  /* Closing the Gear Set List takes its notes with it and hands focus back to the button that opens it. */
  const closeGearSets = () => {
    gearSetsTrigger.current?.focus()
    setGearSetsOpen(false)
    if (note === OPENS.help || note === OPENS.full) post("")
  }

  const equip = (value: string) => {
    setChosen(value)
    setEquipped(Number(value) - 1)
  }

  /* Saving stores the gear you're wearing as a new set, which you are then wearing; the game names it after the class. */
  const save = () => {
    if (full) return
    const value = String(gearSets.length + 1)
    setGearSets((sets) => [...sets, "Gladiator"])
    setChosen(value)
    setEquipped(gearSets.length)
    if (gearSets.length + 1 >= GEAR_SET_CAPACITY) post(OPENS.full)
  }

  if (!open) {
    /* Mounted only after a close, so closing hands focus to it. */
    return (
      <Button
        autoFocus
        onClick={() => {
          reopened.current = true
          post("")
          setOpen(true)
        }}
        className="self-start"
      >
        Character
      </Button>
    )
  }

  const worn = equipped === null ? null : gearSets[equipped]

  return (
    <div
      ref={rootRef}
      className="flex w-max shrink-0 flex-col"
      onFocusCapture={revealFocus}
    >
      <div className="flex items-start gap-3">
        <CharacterWindow
          name="Warrior Light"
          className="w-[50rem]"
          onClose={() => {
            post("")
            setOpen(false)
          }}
        >
          {/* The tabs switch the left half; the gear and the character stay on the right, as in grok-character-window-jobs-01. */}
          <Tabs defaultValue="attributes" className="px-3 pt-2">
            <TabsList aria-label="Character">
              <TabsTrigger value="attributes">Attributes</TabsTrigger>
              <TabsTrigger value="profile">Profile</TabsTrigger>
              <TabsTrigger value="classes">Classes/Jobs</TabsTrigger>
              <TabsTrigger value="reputation">Reputation</TabsTrigger>
            </TabsList>
            <CharacterProfile>
              <div className="flex min-w-0 flex-col">
                {/* The reference's page: its three visible tabs (Profile, Classes/Jobs, Reputation) are all the inactive grey (#595859), so the open one is Attributes, off the crop's left edge. */}
                <TabsContent value="attributes" className="flex flex-col">
                  <CharacterParameters className="grid-cols-1 pr-[2.375rem]">
                    <CharacterParameter
                      label="MP"
                      tone="mp"
                      value="10000"
                      max="10000"
                    />
                  </CharacterParameters>
                  <div aria-hidden="true" className="mt-[1.6875rem] xiv-rule" />
                  <CharacterAttributes className="mt-0.5">
                    <CharacterAttribute
                      label="Intelligence"
                      value="25"
                      highlight
                    />
                    <CharacterAttribute label="Mind" value="43" />
                    <CharacterAttributesHeading className="mt-[2.125rem]">
                      Defensive Properties
                    </CharacterAttributesHeading>
                    <CharacterAttribute label="Defense" value="173" />
                    <CharacterAttribute label="Magic Defense" value="173" />
                    {/* The crop ends on this heading, cut off at "…ntal Properties" (INDEX.md), at the same pitch below Magic Defense as Defensive Properties below Mind. None of its rows are in the crop, so none are drawn. */}
                    <CharacterAttributesHeading className="mt-[2.125rem]">
                      Mental Properties
                    </CharacterAttributesHeading>
                  </CharacterAttributes>
                </TabsContent>
                {/* No reference shows the Profile page: its frame says so. */}
                <TabsContent
                  value="profile"
                  className="flex flex-col rounded-[0.5rem]"
                >
                  <p className={emptyPage}>
                    The Profile page isn&apos;t part of this example.
                  </p>
                </TabsContent>
                {/* The DoW/DoM and DotL/DotH halves under a gold-rimmed two-part bar, as in grok-character-window-jobs-01. Kept mounted, so the half you chose survives a trip to another tab. */}
                <TabsContent value="classes" keepMounted>
                  <DutyFinderTabs defaultValue="dow" className="gap-2.5">
                    <DutyFinderTabsList aria-label="Disciplines">
                      <DutyFinderTab value="dow">
                        <SwordIcon aria-hidden="true" />
                        DoW/DoM
                      </DutyFinderTab>
                      <DutyFinderTab value="dol">
                        <PickaxeIcon aria-hidden="true" />
                        DotL/DotH
                      </DutyFinderTab>
                    </DutyFinderTabsList>
                    <DutyFinderPanel
                      value="dow"
                      className="grid grid-cols-2 items-start gap-x-4"
                    >
                      {DOW_DOM.map((column, index) => (
                        <div key={index} className="flex flex-col gap-3">
                          {column.map((group) => (
                            <JobGroup key={group.role} {...group} />
                          ))}
                        </div>
                      ))}
                    </DutyFinderPanel>
                    <DutyFinderPanel
                      value="dol"
                      className="grid grid-cols-2 items-start gap-x-4"
                    >
                      {DOL_DOH.map((group) => (
                        <JobGroup key={group.role} {...group} />
                      ))}
                    </DutyFinderPanel>
                  </DutyFinderTabs>
                </TabsContent>
                {/* No reference shows this page: its frame says so. */}
                <TabsContent
                  value="reputation"
                  className="flex flex-col rounded-[0.5rem]"
                >
                  <p className={emptyPage}>
                    The Reputation page isn&apos;t part of this example.
                  </p>
                </TabsContent>
              </div>
              <div className="flex flex-col gap-2.5">
                <CharacterGearToolbar>
                  <Labelled label="Glamour Plates">
                    <CharacterGearButton onClick={() => post(OPENS.glamour)}>
                      {/* The glamour figure is pale blue (#9fd8ff) on the dark faces; on the pale ones the same blue taken deep enough to read. */}
                      <SparklesIcon className="text-[oklch(from_var(--xiv-button-bottom)_calc(0.85_-_clamp(0,(l_-_0.62)*1000,0.45))_0.09_235)]" />
                    </CharacterGearButton>
                  </Labelled>
                  <Labelled label="Portraits">
                    <CharacterGearButton onClick={() => post(OPENS.portraits)}>
                      <SquareStackIcon />
                    </CharacterGearButton>
                  </Labelled>
                  <Tooltip
                    type="label"
                    open={gearSetsHint}
                    onOpenChange={setGearSetsHint}
                  >
                    <TooltipTrigger
                      render={
                        <CharacterGearButton
                          ref={gearSetsTrigger}
                          aria-expanded={gearSetsOpen}
                          aria-controls={gearSetsOpen ? gearSetsId : undefined}
                          onClick={() =>
                            gearSetsOpen
                              ? closeGearSets()
                              : setGearSetsOpen(true)
                          }
                        />
                      }
                    >
                      <NotebookTextIcon />
                    </TooltipTrigger>
                    <TooltipContent sideOffset={2} className="text-[1.125rem]">
                      Gear Set List
                    </TooltipContent>
                  </Tooltip>
                  <CharacterGearSetCaption>
                    {worn === null || equipped === null ? (
                      "No gear set is chosen."
                    ) : (
                      /* The game's caption for a worn set: number, name and item level, as "8 SAM (★290)" in grok-character-window-jobs-01. */
                      <>
                        {equipped + 1} {worn} (
                        <ItemLevelIcon className="align-[-0.05em]" />
                        <span className="sr-only">item level </span>
                        {GEAR_SET_LEVEL})
                      </>
                    )}
                  </CharacterGearSetCaption>
                </CharacterGearToolbar>
                <CharacterClass
                  level="15"
                  icon={<SwordsIcon />}
                  weapon={
                    <Labelled label="Main Hand">
                      <CharacterEquipmentSlot
                        dot={false}
                        onClick={() => post(OPENS.armoury)}
                      >
                        <IconTile
                          icon={SwordIcon}
                          style={GEAR_PLATE}
                          className={gearArt}
                        />
                      </CharacterEquipmentSlot>
                    </Labelled>
                  }
                >
                  Gladiator
                </CharacterClass>
                <CharacterEquipment className="mt-1.5">
                  <CharacterEquipmentColumn>
                    {LEFT_GEAR.map(({ slot, label, icon, condition }) => (
                      <Labelled key={slot} label={label}>
                        <CharacterEquipmentSlot
                          condition={condition}
                          onClick={() => post(OPENS.armoury)}
                        >
                          <IconTile
                            icon={icon}
                            style={GEAR_PLATE}
                            className={gearArt}
                          />
                        </CharacterEquipmentSlot>
                      </Labelled>
                    ))}
                  </CharacterEquipmentColumn>
                  <CharacterModel itemLevel="0012">
                    <ModelSilhouette />
                  </CharacterModel>
                  <CharacterEquipmentColumn>
                    {RIGHT_GEAR.map(
                      ({ slot, label, hand, icon, condition }) => (
                        <Labelled key={slot} label={label} detail={hand}>
                          <CharacterEquipmentSlot
                            side="right"
                            condition={condition}
                            onClick={() => post(OPENS.armoury)}
                          >
                            {icon ? (
                              <IconTile
                                icon={icon}
                                style={GEAR_PLATE}
                                className={gearArt}
                              />
                            ) : null}
                          </CharacterEquipmentSlot>
                        </Labelled>
                      )
                    )}
                  </CharacterEquipmentColumn>
                </CharacterEquipment>
              </div>
            </CharacterProfile>
          </Tabs>
        </CharacterWindow>
        {gearSetsOpen ? (
          <Window
            ref={gearSetsRef}
            id={gearSetsId}
            aria-label="Gear Set List"
            className="w-[22rem] shrink-0 self-stretch"
          >
            <WindowHeader>
              <Labelled label="Save current gear set">
                <CharacterGearSetsButton
                  disabled={full}
                  focusableWhenDisabled
                  onClick={save}
                >
                  <PlusIcon />
                </CharacterGearSetsButton>
              </Labelled>
              {/* Dimmed in neon-character-window-equip-uiguide-02 even with set 1 worn: it lights only once the gear you wear differs from the chosen set, which can't happen in this example. */}
              <CharacterGearSetsButton aria-label="Update gear set" disabled>
                <RotateCwIcon />
              </CharacterGearSetsButton>
              {/* The game's ? opens its help window; focus stays on the button. */}
              <Labelled label="Help">
                <CharacterGearSetsButton
                  className="ml-auto"
                  onClick={() => post(OPENS.help)}
                >
                  <QuestionMarkIcon />
                </CharacterGearSetsButton>
              </Labelled>
              <WindowClose onClick={closeGearSets} />
            </WindowHeader>
            <span id={equipHintId} hidden>
              Enter or a double-click equips the chosen set.
            </span>
            <CharacterGearSets
              aria-label="Gear sets"
              aria-describedby={equipHintId}
              value={chosen}
              onValueChange={(value) => setChosen(value)}
              className="px-1.5 pt-1 pb-3"
            >
              {gearSets.map((name, index) => (
                <CharacterGearSet
                  key={index}
                  value={String(index + 1)}
                  number={index + 1}
                  icon={<SwordsIcon />}
                  itemLevel={GEAR_SET_LEVEL}
                  equipped={equipped === index}
                  onDoubleClick={() => equip(String(index + 1))}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") equip(String(index + 1))
                  }}
                >
                  {name}
                </CharacterGearSet>
              ))}
            </CharacterGearSets>
          </Window>
        ) : null}
      </div>
      {/* Outside the game composition: empty at rest, so captures don't change. */}
      <StageNote revision={revision} className="scroll-mb-2">
        {note}
      </StageNote>
    </div>
  )
}
