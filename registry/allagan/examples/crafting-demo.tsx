"use client"

import * as React from "react"
import { Button as ButtonPrimitive } from "@ui-sdk/react/button"
import { createMenuController } from "@ui-sdk/react/menu"
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  EggIcon,
  FileTextIcon,
  FlaskRoundIcon,
  GemIcon,
  HistoryIcon,
  LayersIcon,
  LeafIcon,
  MountainIcon,
  NotepadTextIcon,
  PackageCheckIcon,
  PackageIcon,
  RefreshCwIcon,
  SearchIcon,
  SettingsIcon,
  ShieldIcon,
  SparklesIcon,
} from "lucide-react"

import { Button } from "@/registry/allagan/ui/button"
import { Checkbox } from "@/registry/allagan/ui/checkbox"
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
} from "@/registry/allagan/ui/context-menu"
import {
  CraftingLog,
  CraftingLogCharacteristics,
  CraftingLogClass,
  CraftingLogClassList,
  CraftingLogCrafter,
  CraftingLogCrystal,
  CraftingLogEfficiency,
  CraftingLogFooter,
  CraftingLogGroup,
  CraftingLogGroupLabel,
  CraftingLogHistory,
  CraftingLogHistoryItem,
  CraftingLogHistoryMode,
  CraftingLogHistoryModes,
  CraftingLogIconButton,
  CraftingLogMaterial,
  CraftingLogMaterials,
  CraftingLogPager,
  CraftingLogPanel,
  CraftingLogRecipe,
  CraftingLogRecipeDetail,
  CraftingLogRecipeFilter,
  CraftingLogRecipeHeader,
  CraftingLogRecipeList,
  CraftingLogRecipes,
  CraftingLogSearch,
  CraftingLogSidebar,
  CraftingLogStat,
  CraftingLogStats,
  CraftingLogSynthesize,
  CraftingLogTabs,
  CraftingLogToolbar,
  CraftingMaterialsList,
  CraftingMaterialsListItem,
  CraftingMaterialsListItemHeader,
  CraftingMaterialsListLock,
  CraftingMaterialsListQuantity,
  CraftingMaterialsListSection,
  CraftingRecipeTree,
  CraftingRecipeTreeContent,
  CraftingRecipeTreeCrystal,
  CraftingRecipeTreeGroup,
  CraftingRecipeTreeHeader,
  CraftingRecipeTreeItem,
  CraftingRecipeTreeNode,
} from "@/registry/allagan/ui/crafting"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/registry/allagan/ui/dropdown-menu"
import { IconTile } from "@/registry/allagan/ui/icon-tile"
import { StageNote, useStageNote } from "@/registry/allagan/examples/stage-note"

type CrystalElement = React.ComponentProps<
  typeof CraftingRecipeTreeCrystal
>["element"]
type Owned = { nq: number; hq?: number }
type WindowName = "log" | "tree" | "list"

/*
 * Stand-ins for the crafter emblems, drawn after grok-crafting-log-recipe-menu-01's tab row as filled
 * silhouettes in the tab's ink: Carpenter's saw, Blacksmith's anvil, Armorer's helm in profile, Goldsmith's
 * tiara, Leatherworker's stretched hide, Weaver's spindle and thread, Alchemist's alembic, Culinarian's loaf.
 */
function CrafterGlyph({ children }: { children: React.ReactNode }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      {children}
    </svg>
  )
}

const CRAFTERS = [
  {
    value: "carpenter",
    label: "Carpenter",
    icon: (
      <CrafterGlyph>
        <path d="M1.6 5.2 5.2 1.6l12.4 12.4-3.6 3.6Z" />
        <path
          fillRule="evenodd"
          d="M13.4 18.2 18.2 13.4 22 17.2a1.7 1.7 0 0 1 0 2.4L19.6 22a1.7 1.7 0 0 1-2.4 0Zm4.2-1.8-1.2 1.2 2.4 2.4 1.2-1.2Z"
        />
        <path d="M3 6.6 4 7.6 2.7 8.3Zm2.6 2.6 1 1-1.3.7Zm2.6 2.6 1 1-1.3.7Zm2.6 2.6 1 1-1.3.7Z" />
      </CrafterGlyph>
    ),
  },
  {
    value: "blacksmith",
    label: "Blacksmith",
    icon: (
      <CrafterGlyph>
        <path d="M1.5 7.2c2.2.1 4-.2 5.5-.9H21.5v3.6h-3.1c-1.7 0-2.8 1-2.8 2.7v2.2h2.2v1.4l1.6 2.1H4.6l1.6-2.1v-1.4h2.2v-2.2c0-1.7-1-2.7-2.6-2.7-1.8 0-3.3-.9-4.3-2.7Z" />
      </CrafterGlyph>
    ),
  },
  {
    value: "armorer",
    label: "Armorer",
    icon: (
      <CrafterGlyph>
        <path
          fillRule="evenodd"
          d="M6.8 21.5 6.2 18.4 3.3 16.6 4.6 14.4 3.2 12.2C3.6 7 7.4 3.6 12.3 3.6c1.1-1.5 3-2.3 5-2-1 .6-1.6 1.4-1.8 2.5 2.9 1.3 4.8 4.3 4.8 7.9 0 3.6-1.5 6.2-3.9 7.7l.2 1.8ZM4.6 10.6h8.1v1.5H4.4ZM6.4 14.1l1.2-.6.6 1.2-1.2.6Zm2.4-.3 1.2-.6.6 1.2-1.2.6Zm.4 2.4 1.2-.6.6 1.2-1.2.6Z"
        />
      </CrafterGlyph>
    ),
  },
  {
    value: "goldsmith",
    label: "Goldsmith",
    icon: (
      <CrafterGlyph>
        <path
          fillRule="evenodd"
          d="M2 18.6c1.6-5.5 4.7-8.3 7.1-6.6.6-2.6 1.6-4.7 2.9-6.4 1.3 1.7 2.3 3.8 2.9 6.4 2.4-1.7 5.5 1.1 7.1 6.6-6.4-2.2-13.6-2.2-20 0Zm10-9.4a1.6 1.6 0 1 0 0 3.2 1.6 1.6 0 0 0 0-3.2Z"
        />
        <circle cx="12" cy="3.9" r="1.3" />
        <circle cx="5" cy="11.4" r="1" />
        <circle cx="19" cy="11.4" r="1" />
        <path d="M2.4 19.6c6.3-2.1 12.9-2.1 19.2 0l-.4 1.6c-6-1.9-12.4-1.9-18.4 0Z" />
      </CrafterGlyph>
    ),
  },
  {
    value: "leatherworker",
    label: "Leatherworker",
    icon: (
      <CrafterGlyph>
        <path
          fillRule="evenodd"
          d="M3.2 2.6c3 1.4 14.6 1.4 17.6 0-1.2 3.3-1.2 15.5 0 18.8-3-1.4-14.6-1.4-17.6 0 1.2-3.3 1.2-15.5 0-18.8ZM7 6.6h2.6v2.6H7Zm3.7 0h2.6v2.6h-2.6Zm3.7 0H17v2.6h-2.6ZM7 10.7h2.6v2.6H7Zm3.7 0h2.6v2.6h-2.6Zm3.7 0H17v2.6h-2.6ZM7 14.8h2.6v2.6H7Zm3.7 0h2.6v2.6h-2.6Zm3.7 0H17v2.6h-2.6Z"
        />
      </CrafterGlyph>
    ),
  },
  {
    value: "weaver",
    label: "Weaver",
    icon: (
      <CrafterGlyph>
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
      </CrafterGlyph>
    ),
  },
  {
    value: "alchemist",
    label: "Alchemist",
    icon: (
      <CrafterGlyph>
        <path
          fillRule="evenodd"
          d="M10.3 3.4h3.2v2.8c2.9 1.1 4.9 3.7 4.9 6.6 0 .4 0 .8-.1 1.2H5.7c-.1-.4-.1-.8-.1-1.2 0-2.9 2-5.5 4.7-6.6Zm1.6 5.8a1.4 1.4 0 1 0 0 2.8 1.4 1.4 0 0 0 0-2.8Z"
        />
        <path d="m13 4.2 7.1-3.2.6 1.2-7.1 3.2Z" />
        <path d="M5.2 15.1h13.6c-.5 1.6-2 2.6-3.6 2.8l1.3 2.6h-2.4l-1-2.2h-2.2l-1 2.2H7.5l1.3-2.6c-1.6-.2-3.1-1.2-3.6-2.8Z" />
      </CrafterGlyph>
    ),
  },
  {
    value: "culinarian",
    label: "Culinarian",
    icon: (
      <CrafterGlyph>
        <path
          fillRule="evenodd"
          d="M1.8 14.6c0-4.6 4.6-7.8 10.2-7.8s10.2 3.2 10.2 7.8c0 1.9-1.4 3.2-3.3 3.2H5.1c-1.9 0-3.3-1.3-3.3-3.2Zm5.9-5.2-1.2.6 1.6 3.3 1.2-.6Zm4.2-.9-1.3.4 1.1 3.5 1.3-.4Zm4.6.4-1.3.2.6 3.6 1.3-.2Z"
        />
      </CrafterGlyph>
    ),
  },
]

/* The one recipe the reference shows: an Armorer recipe, found by searching for its name. */
const RECIPE = {
  value: "titanium-hoplon",
  name: "Titanium Hoplon",
  crafter: "armorer",
}
const SEARCH = "titanium hoplon"

/*
 * The recipe menu. The demo opens the two windows, copies the name and records the favourite (the row
 * then reads Remove from Favorites, as in the game: no reference shows it). The other commands open
 * windows this example doesn't include, and say so in a note under the scene.
 */
const RECIPE_MENU = [
  { value: "recipe-tree", label: "Recipe Tree" },
  { value: "raw-materials", label: "Raw Materials List" },
  { value: "compare", label: "Item Comparison" },
  { value: "try-on", label: "Try On" },
  { value: "search-item", label: "Search for Item" },
  { value: "link", label: "Link" },
  { value: "search-material", label: "Search Recipes Using This Material" },
  { value: "copy-name", label: "Copy Item Name" },
  { value: "favorite", label: "Add to Favorites" },
]

/* Stand-in item art: the game draws every material and crystal on the same dark plate, and the art carries the colour. */
const art = (icon: React.ReactElement, tint: string) => (
  <IconTile
    icon={icon}
    tone="plate"
    className="[&>svg]:size-[70%]"
    style={{ color: tint }}
  />
)

const MATERIALS = [
  { amount: 12, name: "Cloud Mica", tint: "#d6d6cc", icon: <GemIcon /> },
  { amount: 20, name: "Titanium Ore", tint: "#a9a9a3", icon: <MountainIcon /> },
  { amount: 4, name: "Iron Ore", tint: "#c0703f", icon: <MountainIcon /> },
  { amount: 4, name: "Grenade Ash", tint: "#e2dfd4", icon: <SparklesIcon /> },
  {
    amount: 5,
    name: "Dark Chestnut Log",
    tint: "#cdb27e",
    icon: <LayersIcon />,
  },
  {
    amount: 2,
    name: "Abalathian Spring Water",
    tint: "#a9d6f2",
    icon: <PackageIcon />,
  },
  {
    amount: 2,
    name: "Abalathian Mistletoe",
    tint: "#a8b86c",
    icon: <LeafIcon />,
  },
] as const

const CRYSTALS = [
  { amount: 40, name: "Ice Crystal", tint: "#52c6f2", carried: 4015 },
  { amount: 4, name: "Earth Crystal", tint: "#f29a2c", carried: 6213 },
  { amount: 9, name: "Wind Crystal", tint: "#52cf5e", carried: 1768 },
  { amount: 5, name: "Water Crystal", tint: "#4c92f2", carried: 6863 },
] as const

type TreeMaterial = {
  value: string
  name: string
  amount: number
  tint: string
  icon: React.ReactElement
  carried?: Owned
  crystals?: { amount: number; element: CrystalElement; owned: string }[]
  children?: TreeMaterial[]
}

const none = { nq: 0, hq: 0 }
const ice = (amount: number) => ({
  amount,
  element: "ice" as const,
  owned: "4,015",
})
const ore = (
  path: string,
  amounts: [number, number, number]
): TreeMaterial[] => [
  {
    value: `${path}/titanium-ore`,
    name: "Titanium Ore",
    amount: amounts[0],
    tint: "#a9a9a3",
    icon: <MountainIcon />,
  },
  {
    value: `${path}/iron-ore`,
    name: "Iron Ore",
    amount: amounts[1],
    tint: "#c0703f",
    icon: <MountainIcon />,
  },
  {
    value: `${path}/grenade-ash`,
    name: "Grenade Ash",
    amount: amounts[2],
    tint: "#e2dfd4",
    icon: <SparklesIcon />,
  },
]

/*
 * The tree as the reference shows it down to Abalathian Spring Water. Below the fold, Abalathian
 * Mistletoe and the Titanium Rivets branch are what the Raw Materials List totals leave over.
 */
const TREE: TreeMaterial[] = [
  {
    value: "ingot",
    name: "Titanium Ingot",
    amount: 3,
    tint: "#cfcfcf",
    icon: <LayersIcon />,
    crystals: [ice(15)],
    children: [
      {
        value: "ingot/cloud-mica",
        name: "Cloud Mica",
        amount: 12,
        tint: "#d6d6cc",
        icon: <GemIcon />,
      },
      {
        value: "ingot/nugget",
        name: "Titanium Nugget",
        amount: 3,
        tint: "#b5b5b0",
        icon: <EggIcon />,
        carried: { nq: 54, hq: 0 },
        crystals: [ice(12)],
        children: ore("ingot/nugget", [15, 3, 3]),
      },
    ],
  },
  {
    value: "lumber",
    name: "Hallowed Chestnut Lumber",
    amount: 1,
    tint: "#d8b468",
    icon: <LayersIcon />,
    crystals: [{ amount: 5, element: "wind", owned: "1,768" }],
    children: [
      {
        value: "lumber/dark-lumber",
        name: "Dark Chestnut Lumber",
        amount: 1,
        tint: "#c79f58",
        icon: <LayersIcon />,
        crystals: [{ amount: 4, element: "wind", owned: "1,768" }],
        children: [
          {
            value: "lumber/dark-lumber/log",
            name: "Dark Chestnut Log",
            amount: 5,
            tint: "#cdb27e",
            icon: <LayersIcon />,
          },
        ],
      },
      {
        value: "lumber/water",
        name: "Hallowed Water",
        amount: 2,
        tint: "#bfe0f2",
        icon: <FlaskRoundIcon />,
        crystals: [{ amount: 5, element: "water", owned: "6,863" }],
        children: [
          {
            value: "lumber/water/spring",
            name: "Abalathian Spring Water",
            amount: 2,
            tint: "#a9d6f2",
            icon: <PackageIcon />,
          },
          {
            value: "lumber/water/mistletoe",
            name: "Abalathian Mistletoe",
            amount: 2,
            tint: "#a8b86c",
            icon: <LeafIcon />,
          },
        ],
      },
    ],
  },
  {
    value: "rivets",
    name: "Titanium Rivets",
    amount: 1,
    tint: "#bdbdb8",
    icon: <SparklesIcon />,
    crystals: [ice(4)],
    children: [
      {
        value: "rivets/nugget",
        name: "Titanium Nugget",
        amount: 1,
        tint: "#b5b5b0",
        icon: <EggIcon />,
        carried: { nq: 54, hq: 0 },
        crystals: [ice(4)],
        children: ore("rivets/nugget", [5, 1, 1]),
      },
    ],
  },
]

const branches = (materials: TreeMaterial[]): string[] =>
  materials.flatMap((material) =>
    material.children ? [material.value, ...branches(material.children)] : []
  )
const EXPANDED = branches(TREE)

function TreeMaterials({ materials }: { materials: TreeMaterial[] }) {
  return materials.map((material) => (
    <CraftingRecipeTreeItem
      key={material.value}
      value={material.value}
      crystals={material.crystals?.map((crystal) => (
        <CraftingRecipeTreeCrystal
          key={crystal.element}
          amount={crystal.amount}
          element={crystal.element}
          owned={crystal.owned}
        />
      ))}
    >
      <CraftingRecipeTreeNode
        amount={material.amount}
        icon={art(material.icon, material.tint)}
        carried={material.carried ?? none}
        stored={none}
      >
        {material.name}
      </CraftingRecipeTreeNode>
      {material.children ? (
        <CraftingRecipeTreeGroup>
          <TreeMaterials materials={material.children} />
        </CraftingRecipeTreeGroup>
      ) : null}
    </CraftingRecipeTreeItem>
  ))
}

const hoplon = art(<ShieldIcon />, "#b9c7b6")

/* Stand-in for the Armorer crest in the title bar: a silver helm in profile, visor to the left as in the reference. */
function ArmorerCrest() {
  const fill = React.useId()
  return (
    <svg viewBox="0 0 15 20" aria-hidden="true">
      <defs>
        <linearGradient id={fill} x1="1" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fbfcfc" />
          <stop offset=".5" stopColor="#b2bdc1" />
          <stop offset="1" stopColor="#7f888a" />
        </linearGradient>
      </defs>
      <g transform="matrix(-1 0 0 1 15 0)">
        <path
          d="M1.2 8C1.2 3.6 3.8.8 7.4.8c3 0 5.2 1.8 6 4.6l1.1 3.8-1.9 1 1.3 2.2c-.9 2.8-2.7 4.2-4.3 4.6l.4 2.4H3.4l.5-2.8C2 15.2 1.2 12.6 1.2 10z"
          fill={`url(#${fill})`}
          stroke="#141617"
          strokeWidth=".8"
          strokeLinejoin="round"
        />
        <path
          d="M7.8 8.6l5.6.2M8.6 11.2l3.6-.1"
          stroke="#1d1f20"
          strokeWidth="1.1"
          strokeLinecap="round"
        />
        <path
          d="M4.6 2.6C3.4 4 3 5.6 3.1 7.4"
          fill="none"
          stroke="#fff"
          strokeOpacity=".85"
          strokeWidth=".9"
          strokeLinecap="round"
        />
      </g>
    </svg>
  )
}

/* The square buttons at the right of the tree's header: the theme's button face (#555455 to #383838 in Dark, #555147 to #383a38 in the reference) with cream glyphs (#e6dcc0 there, the theme text colour). */
const treeAction =
  "grid size-[1.875rem] place-items-center rounded-[0.3rem] bg-[linear-gradient(to_bottom,var(--xiv-button-top),color-mix(in_srgb,var(--xiv-button-bottom),var(--xiv-outline)_10%))] text-xiv-text shadow-[inset_0_1px_0_rgb(255_255_255/18%),inset_0_0_0_1px_var(--xiv-button-edge),0_1px_2px_rgb(0_0_0/70%)] outline-none hover:brightness-125 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-(--ring) [&_svg]:size-5"

/* The single page of results: the arrows answer with the boundary they reach. */
const PAGE_EDGE = {
  previous: "This is the first page: the search found one page of recipes.",
  next: "This is the last page: the search found one page of recipes.",
}

/* What the commands that leave the example lead to. */
const OUTSIDE: Record<string, string> = {
  compare: "Opens Item Comparison. Not part of this example.",
  "try-on": "Try On opens a window that isn't part of this example.",
  "search-item":
    "Search for Item opens a window that isn't part of this example.",
  link: "Link puts the item in the chat input, which isn't part of this example.",
  "search-material":
    "Search Recipes Using This Material opens a list that isn't part of this example.",
}

/* The reference's pointer rests on Raw Materials List: its row keeps the menu's hover band until the real pointer or keys move.
   The stops copy the theme's `xiv-menu-item` highlight. */
const pointerBand =
  "[--xiv-menu-hover:color-mix(in_srgb,black_var(--xiv-menu-shade,45%),transparent)] bg-[linear-gradient(to_right,var(--xiv-menu-hover)_3%,color-mix(in_oklab,var(--xiv-menu-hover)_50%,transparent)_50%,transparent_97%)]"

/* What Copy Item Name says when the browser refuses the clipboard; the name in it can be selected in one go. */
const COPY_REFUSED =
  "The browser didn't allow copying. Select the name to copy it: "

/*
 * On a stage that shows only part of the scene, a control reached with the keyboard is scrolled fully into
 * view, also when the stage has panned it half out of sight. A tree item holds its whole branch, so its
 * card, which draws the focus ring, is what comes into view.
 */
function revealFocus(event: React.FocusEvent<HTMLElement>) {
  const target = event.target
  if (!event.currentTarget.contains(target)) return
  if (!target.matches(":focus-visible")) return
  const shown =
    target.querySelector(":scope > [data-slot=tree-label]") ?? target
  shown.scrollIntoView({ block: "nearest", inline: "nearest" })
}

/* Below this the scene would be too small to read: show it 1:1 and let the stage scroll instead. */
const OVERVIEW_MIN = 0.7

/*
 * The reference: the log with its recipe menu open over Titanium Hoplon, the Recipe Tree below and
 * the Raw Materials List at the right. The stat labels under the menu aren't visible there, so they
 * are left empty rather than made up. Clicking a window brings it to the front. On a stage narrower
 * than the scene, the whole scene is shown scaled down when it stays readable.
 */
export default function CraftingDemo() {
  const [open, setOpen] = React.useState<Record<WindowName, boolean>>({
    log: true,
    tree: true,
    list: true,
  })
  const [order, setOrder] = React.useState<WindowName[]>([
    "log",
    "tree",
    "list",
  ])
  const [tab, setTab] = React.useState<string>("search")
  const [search, setSearch] = React.useState(SEARCH)
  const [historyMode, setHistoryMode] = React.useState<string>("searches")
  const [crafterFilter, setCrafterFilter] = React.useState("all")
  const [recipe, setRecipe] = React.useState<string | null>(RECIPE.value)
  const [pointerHint, setPointerHint] = React.useState(true)
  const [locked, setLocked] = React.useState(false)
  const [quantity, setQuantity] = React.useState(1)
  const [insufficientOnly, setInsufficientOnly] = React.useState(false)
  const [refreshing, setRefreshing] = React.useState(false)
  const [favorite, setFavorite] = React.useState(false)
  const [note, post, revision] = useStageNote()
  const [zoom, setZoom] = React.useState(1)
  const [menu] = React.useState(() => createMenuController())
  const root = React.useRef<HTMLDivElement>(null)
  const scene = React.useRef<HTMLDivElement>(null)
  const recipeList = React.useRef<HTMLDivElement>(null)
  const menuFootprint = React.useRef<HTMLSpanElement>(null)
  const reopenLog = React.useRef<HTMLButtonElement>(null)

  /* Fit the scene to the stage it sits in, as an overview, while it stays readable. */
  React.useLayoutEffect(() => {
    const host = root.current?.parentElement
    const content = scene.current
    if (!host || !content) return
    const measure = () => {
      const style = getComputedStyle(host)
      const room =
        host.clientWidth -
        parseFloat(style.paddingLeft) -
        parseFloat(style.paddingRight)
      const fit = room / content.offsetWidth
      setZoom(fit >= 1 || fit < OVERVIEW_MIN ? 1 : fit)
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(host)
    return () => observer.disconnect()
  }, [])

  const raise = (name: WindowName) =>
    setOrder((current) =>
      current[current.length - 1] === name
        ? current
        : [...current.filter((item) => item !== name), name]
    )
  const frame = (name: WindowName) =>
    scene.current?.querySelector<HTMLElement>(
      `[data-crafting-window="${name}"]`
    )
  /*
   * Opening a window brings its leading edge into view on a screen that shows only part of the scene
   * and moves focus to its title there, once it has rendered and the menu that opened it has handed
   * focus back.
   */
  const show = (name: WindowName) => {
    setOpen((current) => ({ ...current, [name]: true }))
    raise(name)
    setTimeout(() => {
      const opened = frame(name)
      opened?.scrollIntoView({ block: "nearest", inline: "start" })
      opened
        ?.querySelector<HTMLElement>("[data-window-heading]")
        ?.focus({ preventScroll: true })
    }, 0)
  }
  /*
   * Closing a window that holds focus hands it on: closing the log mounts its reopen button, which takes
   * it; closing the tree or the list returns it to the chosen recipe, or to the log's reopen button.
   */
  const hide = (name: WindowName) => {
    const holdsFocus = frame(name)?.contains(document.activeElement) ?? false
    setOpen((current) => ({ ...current, [name]: false }))
    /* Every note answers a command in the log (pages, the recipe menu), so it ends when the log is put away. */
    if (name === "log") post("")
    if (!holdsFocus || name === "log") return
    setTimeout(() => {
      const log = frame("log")
      const target =
        log?.querySelector<HTMLElement>("[role=option][aria-selected=true]") ??
        log?.querySelector<HTMLElement>("[data-window-heading]") ??
        reopenLog.current
      target?.focus()
    }, 0)
  }
  /* Copy Item Name: report what the clipboard did. If the browser refuses, offer the name to select. */
  const copyName = async () => {
    try {
      if (!navigator.clipboard) throw new Error("No clipboard")
      await navigator.clipboard.writeText(RECIPE.name)
      post(`Copied “${RECIPE.name}”.`)
    } catch {
      post(COPY_REFUSED + RECIPE.name)
    }
  }
  const layer = (name: WindowName) => ({
    "data-crafting-window": name,
    style: { zIndex: order.indexOf(name) + 1 },
    onPointerDownCapture: () => raise(name),
    onFocusCapture: () => raise(name),
  })

  /*
   * The menu is open over the recipe in the reference, where a right-click on the row would put it. On a
   * stage too narrow for the scene, the scene pans once so the menu and the row under it are in view.
   */
  React.useEffect(() => {
    void menu.open({
      focus: "none",
      anchor: {
        getBoundingClientRect: () => {
          const box = recipeList.current?.getBoundingClientRect()
          const content = scene.current
          const scale = content
            ? content.getBoundingClientRect().width / content.offsetWidth
            : 1
          return new DOMRect(
            (box?.left ?? 0) + 112 * scale,
            (box?.top ?? 0) + 56 * scale,
            1,
            1
          )
        },
      },
    })
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => {
        const box = root.current
        if (!box || box.scrollWidth <= box.clientWidth) return
        menuFootprint.current?.scrollIntoView({
          block: "nearest",
          inline: "end",
        })
      })
    })
    return () => cancelAnimationFrame(frame)
  }, [menu])

  React.useEffect(() => {
    if (!refreshing) return
    const timer = setTimeout(() => setRefreshing(false), 600)
    return () => clearTimeout(timer)
  }, [refreshing])

  /* Popups sit in the top layer, outside the scene's scale: give them the same scale from their anchor corner. */
  const popupScale: React.CSSProperties | undefined =
    zoom < 1 ? { scale: String(zoom), transformOrigin: "top left" } : undefined

  const query = search.trim().toLowerCase()
  const found =
    query !== "" &&
    RECIPE.name.toLowerCase().includes(query) &&
    (crafterFilter === "all" || crafterFilter === RECIPE.crafter)
  const shown = found && recipe === RECIPE.value
  /*
   * The menu belongs to the recipe row, and every note answers the row or its page: both end when a search or
   * filter takes the row away.
   */
  React.useEffect(() => {
    if (found) return
    menu.close()
    post("")
  }, [found, menu, post])

  const restore = () => {
    setSearch(SEARCH)
    setCrafterFilter("all")
    setRecipe(RECIPE.value)
  }

  /* Kept stable between renders: the note only scrolls into view when it is posted. */
  const noteContent = React.useMemo(
    () =>
      note.startsWith(COPY_REFUSED) ? (
        <>
          {COPY_REFUSED}
          <span className="select-all">{note.slice(COPY_REFUSED.length)}</span>
        </>
      ) : (
        note
      ),
    [note]
  )

  const count = (amount: number) => amount * quantity
  const materials = MATERIALS.filter(
    (material) => !insufficientOnly || count(material.amount) > 0
  )
  const crystals = CRYSTALS.filter(
    (crystal) => !insufficientOnly || crystal.carried < count(crystal.amount)
  )

  return (
    <div
      ref={root}
      className="flex max-h-[calc(100svh-4rem)] max-w-full flex-col items-start overflow-auto"
      onFocusCapture={revealFocus}
    >
      <div
        data-overview={zoom < 1 ? "" : undefined}
        className="relative shrink-0"
        style={{
          width: `calc(106.9375rem * ${zoom})`,
          height: `calc(65.75rem * ${zoom})`,
        }}
      >
        <div
          ref={scene}
          className="absolute top-0 left-0 h-[65.75rem] w-[106.9375rem] origin-top-left"
          style={zoom < 1 ? { scale: String(zoom) } : undefined}
        >
          {open.log ? (
            <CraftingLog
              className="absolute top-0 left-[29.6875rem] h-[39.625rem]"
              {...layer("log")}
              onClose={() => hide("log")}
              crafter={
                <CraftingLogCrafter level="80" icon={<ArmorerCrest />}>
                  Armorer
                </CraftingLogCrafter>
              }
            >
              <CraftingLogTabs
                value={tab}
                onValueChange={(value) => {
                  setTab(String(value))
                  post("")
                }}
              >
                <CraftingLogToolbar>
                  <CraftingLogClassList aria-label="Crafter">
                    {CRAFTERS.map((crafter) => (
                      <CraftingLogClass
                        key={crafter.value}
                        value={crafter.value}
                        aria-label={crafter.label}
                      >
                        {crafter.icon}
                      </CraftingLogClass>
                    ))}
                    <CraftingLogClass value="search" aria-label="Recipe Search">
                      <SearchIcon />
                    </CraftingLogClass>
                  </CraftingLogClassList>
                  <CraftingLogEfficiency>
                    <p>At 100% efficiency, progress increases by 983.</p>
                    <p>At 100% efficiency, quality increases by 1057.</p>
                  </CraftingLogEfficiency>
                </CraftingLogToolbar>
                {/* no reference: from the game. Each crafter's page lists its recipes; the demo has none of them. */}
                {CRAFTERS.map((crafter) => (
                  <CraftingLogPanel key={crafter.value} value={crafter.value}>
                    <CraftingLogSidebar />
                    <CraftingLogRecipeList>
                      <CraftingLogRecipes
                        aria-label={`${crafter.label} recipes`}
                      >
                        {null}
                      </CraftingLogRecipes>
                    </CraftingLogRecipeList>
                  </CraftingLogPanel>
                ))}
                <CraftingLogPanel value="search">
                  <CraftingLogSidebar>
                    <CraftingLogSearch
                      value={search}
                      onValueChange={setSearch}
                    />
                    <CraftingLogHistory>
                      <CraftingLogHistoryModes
                        aria-label="History"
                        value={historyMode}
                        onValueChange={(value) => setHistoryMode(String(value))}
                      >
                        <CraftingLogHistoryMode
                          value="searches"
                          aria-label="Searches"
                        >
                          <SearchIcon />
                        </CraftingLogHistoryMode>
                        <CraftingLogHistoryMode
                          value="recipes"
                          aria-label="Recipes"
                        >
                          <HistoryIcon />
                        </CraftingLogHistoryMode>
                      </CraftingLogHistoryModes>
                      <CraftingLogHistoryItem onClick={restore}>
                        {historyMode === "recipes" ? RECIPE.name : SEARCH}
                      </CraftingLogHistoryItem>
                    </CraftingLogHistory>
                  </CraftingLogSidebar>
                  <CraftingLogRecipeList ref={recipeList} className="relative">
                    {/* Where the open recipe menu sits, for panning it into view on a narrow stage. */}
                    <span
                      ref={menuFootprint}
                      aria-hidden="true"
                      className="pointer-events-none invisible absolute top-[3.5rem] left-[6rem] h-[13.125rem] w-[19.5rem]"
                    />
                    <div className="flex items-center gap-1.5">
                      {/* The shown set: all crafters, or one. The demo's one result is an Armorer recipe. */}
                      <DropdownMenu>
                        <DropdownMenuTrigger
                          render={
                            <CraftingLogRecipeFilter
                              count={found ? "1" : "0"}
                            />
                          }
                        >
                          {crafterFilter === "all"
                            ? "All"
                            : CRAFTERS.find(
                                (crafter) => crafter.value === crafterFilter
                              )?.label}
                        </DropdownMenuTrigger>
                        <DropdownMenuContent
                          aria-label="Show recipes for"
                          className="w-[12rem]"
                          style={popupScale}
                        >
                          <DropdownMenuRadioGroup
                            value={crafterFilter}
                            onValueChange={setCrafterFilter}
                          >
                            <DropdownMenuRadioItem value="all" closeOnSelect>
                              All
                            </DropdownMenuRadioItem>
                            {CRAFTERS.map((crafter) => (
                              <DropdownMenuRadioItem
                                key={crafter.value}
                                value={crafter.value}
                                closeOnSelect
                              >
                                {crafter.label}
                              </DropdownMenuRadioItem>
                            ))}
                          </DropdownMenuRadioGroup>
                        </DropdownMenuContent>
                      </DropdownMenu>
                      {/* One page of results: the arrows stay live, as in the game, and say they are at its edge. */}
                      <CraftingLogIconButton
                        aria-label="Previous page"
                        onClick={() => post(PAGE_EDGE.previous)}
                      >
                        <ChevronLeftIcon />
                      </CraftingLogIconButton>
                      <CraftingLogIconButton
                        aria-label="Next page"
                        onClick={() => post(PAGE_EDGE.next)}
                      >
                        <ChevronRightIcon />
                      </CraftingLogIconButton>
                      <CraftingLogIconButton
                        aria-label="Settings"
                        disabled
                        focusableWhenDisabled
                        className="ml-4"
                      >
                        <SettingsIcon />
                      </CraftingLogIconButton>
                    </div>
                    <ContextMenu
                      controller={menu}
                      modal={false}
                      onAction={(value) => {
                        if (value === "recipe-tree") show("tree")
                        else if (value === "raw-materials") show("list")
                        else if (value === "copy-name") void copyName()
                        else if (value === "favorite") {
                          post(
                            favorite
                              ? `Removed ${RECIPE.name} from Favorites.`
                              : `Added ${RECIPE.name} to Favorites.`
                          )
                          setFavorite(!favorite)
                        } else post(OUTSIDE[value] ?? "")
                      }}
                    >
                      <ContextMenuTrigger
                        className="flex min-h-0 flex-col"
                        disabled={!found}
                      >
                        <CraftingLogRecipes
                          aria-label="Recipes"
                          value={found ? recipe : null}
                          onValueChange={(value) =>
                            setRecipe(value as string | null)
                          }
                        >
                          {found ? (
                            <CraftingLogGroup>
                              <CraftingLogGroupLabel>
                                Armorcraft
                              </CraftingLogGroupLabel>
                              <CraftingLogRecipe
                                value={RECIPE.value}
                                icon={hoplon}
                                level="57"
                              >
                                {RECIPE.name}
                              </CraftingLogRecipe>
                            </CraftingLogGroup>
                          ) : null}
                        </CraftingLogRecipes>
                      </ContextMenuTrigger>
                      <ContextMenuContent
                        aria-label={`Commands for ${RECIPE.name}`}
                        /* The menu belongs to the recipe row: closing it, by key or pointer, returns focus there. */
                        finalFocus={() =>
                          recipeList.current?.querySelector<HTMLElement>(
                            "[role=option][aria-selected=true]"
                          )
                        }
                        side="bottom"
                        align="start"
                        alignOffset={0}
                        sideOffset={0}
                        className="w-[18.5rem]"
                        style={popupScale}
                        onPointerMove={() => setPointerHint(false)}
                        onKeyDown={() => setPointerHint(false)}
                      >
                        {RECIPE_MENU.map((item) => (
                          <ContextMenuItem
                            key={item.value}
                            value={item.value}
                            className={
                              pointerHint && item.value === "raw-materials"
                                ? pointerBand
                                : undefined
                            }
                          >
                            {item.value === "favorite" && favorite
                              ? "Remove from Favorites"
                              : item.label}
                          </ContextMenuItem>
                        ))}
                      </ContextMenuContent>
                    </ContextMenu>
                    <CraftingLogPager>
                      {found ? (
                        <span className="ml-auto text-[0.875rem] text-xiv-label">
                          1-1
                        </span>
                      ) : null}
                    </CraftingLogPager>
                    {shown ? (
                      <CraftingLogCharacteristics>
                        Craftsmanship Recommended: 560
                      </CraftingLogCharacteristics>
                    ) : null}
                  </CraftingLogRecipeList>
                  {shown ? (
                    <CraftingLogRecipeDetail>
                      <CraftingLogRecipeHeader icon={hoplon}>
                        {RECIPE.name}
                      </CraftingLogRecipeHeader>
                      <div className="grid grid-cols-[10.5rem_minmax(0,1fr)] gap-x-4 pt-1">
                        <CraftingLogStats>
                          <CraftingLogStat>808</CraftingLogStat>
                          <CraftingLogStat>70</CraftingLogStat>
                          <CraftingLogStat className="[&>*]:pt-3">
                            0
                          </CraftingLogStat>
                        </CraftingLogStats>
                        <p className="justify-self-end text-right text-[0.875rem] leading-4 text-xiv-label xiv-outline">
                          Quality
                          <br />
                          (Max 50%
                        </p>
                      </div>
                      <div className="flex gap-6 pt-2 pl-6">
                        <CraftingLogCrystal amount="5" owned="4015">
                          {art(<GemIcon />, "#52c6f2")}
                        </CraftingLogCrystal>
                        <CraftingLogCrystal amount="4" owned="6213">
                          {art(<GemIcon />, "#f29a2c")}
                        </CraftingLogCrystal>
                      </div>
                      <CraftingLogMaterials className="pt-5">
                        <CraftingLogMaterial
                          amount="3"
                          icon={art(<LayersIcon />, "#cfcfcf")}
                        >
                          Titanium Ingot
                        </CraftingLogMaterial>
                        <CraftingLogMaterial
                          amount="1"
                          icon={art(<LayersIcon />, "#d8b468")}
                        >
                          Hallowed Chestnut Lumber
                        </CraftingLogMaterial>
                        <CraftingLogMaterial
                          amount="1"
                          icon={art(<SparklesIcon />, "#bdbdb8")}
                        >
                          Titanium Rivets
                        </CraftingLogMaterial>
                        <CraftingLogMaterial />
                        <CraftingLogMaterial />
                        <CraftingLogMaterial />
                      </CraftingLogMaterials>
                    </CraftingLogRecipeDetail>
                  ) : (
                    <div />
                  )}
                </CraftingLogPanel>
                {/* Synthesize starts the craft, and the game puts the log away while it runs. Notes and Quick Synthesis are dimmed. */}
                <CraftingLogFooter>
                  <Button
                    size="icon"
                    aria-label="Recipe notes"
                    className="w-10 rounded-full"
                    disabled
                    focusableWhenDisabled
                  >
                    <FileTextIcon />
                  </Button>
                  <Button
                    className="min-w-[7.75rem]"
                    disabled
                    focusableWhenDisabled
                  >
                    Quick Synthesis
                  </Button>
                  <CraftingLogSynthesize
                    disabled={tab !== "search" || !shown}
                    focusableWhenDisabled
                    onClick={() => hide("log")}
                  >
                    Synthesize
                  </CraftingLogSynthesize>
                </CraftingLogFooter>
              </CraftingLogTabs>
            </CraftingLog>
          ) : (
            /* Mounts only after the log closes, so focus lands here rather than on the page. */
            <Button
              ref={reopenLog}
              autoFocus
              className="absolute top-0 left-[29.6875rem]"
              onClick={() => show("log")}
            >
              Crafting Log
            </Button>
          )}
          {open.tree ? (
            <CraftingRecipeTree
              className="absolute top-[25rem] left-[0.125rem] h-[40.8125rem] w-[75rem]"
              {...layer("tree")}
              onClose={() => hide("tree")}
            >
              <CraftingRecipeTreeHeader
                icon={hoplon}
                actions={
                  <>
                    <CraftingLogIconButton
                      aria-label="Refresh"
                      onClick={() => setRefreshing(true)}
                      className="size-5 [&_svg]:size-3"
                    >
                      <RefreshCwIcon
                        className={
                          refreshing ? "motion-safe:animate-spin" : undefined
                        }
                      />
                    </CraftingLogIconButton>
                    <ButtonPrimitive
                      aria-label="Crafting Log"
                      onClick={() => show("log")}
                      className={`ml-2 ${treeAction}`}
                    >
                      <NotepadTextIcon />
                    </ButtonPrimitive>
                    <ButtonPrimitive
                      aria-label="Raw Materials List"
                      onClick={() => show("list")}
                      className={treeAction}
                    >
                      <PackageCheckIcon />
                    </ButtonPrimitive>
                  </>
                }
              >
                {RECIPE.name}
              </CraftingRecipeTreeHeader>
              <CraftingRecipeTreeContent
                aria-label={`${RECIPE.name} materials`}
                expanded={EXPANDED}
                crystals={
                  <>
                    <CraftingRecipeTreeCrystal
                      amount={5}
                      element="ice"
                      owned="4,015"
                    />
                    <CraftingRecipeTreeCrystal
                      amount={4}
                      element="earth"
                      owned="6,213"
                    />
                  </>
                }
              >
                <TreeMaterials materials={TREE} />
              </CraftingRecipeTreeContent>
            </CraftingRecipeTree>
          ) : null}
          {open.list ? (
            <CraftingMaterialsList
              className="absolute top-[7rem] left-[78.3125rem] h-[41.5rem] w-[28.4375rem]"
              {...layer("list")}
              onKeyDown={(event) => {
                if (event.key === "Escape" && !locked) hide("list")
              }}
              onClose={() => hide("list")}
              locked={locked}
              actions={
                <CraftingMaterialsListLock
                  pressed={locked}
                  onPressedChange={setLocked}
                />
              }
            >
              <CraftingMaterialsListItemHeader
                icon={hoplon}
                quantity={
                  <CraftingMaterialsListQuantity
                    item={RECIPE.name}
                    value={quantity}
                    onValueChange={(value) => setQuantity(value ?? 1)}
                    min={1}
                    max={99}
                  />
                }
              >
                {RECIPE.name}
              </CraftingMaterialsListItemHeader>
              <div className="flex items-center gap-2 pr-2 pl-1.5">
                <label className="flex items-center gap-2 text-[0.9375rem] tracking-[0.02em] text-xiv-text xiv-outline">
                  <Checkbox
                    checked={insufficientOnly}
                    onCheckedChange={(checked) =>
                      setInsufficientOnly(checked === true)
                    }
                  />
                  Display only materials with insufficient stock.
                </label>
                {/* Refresh counts the bags again; the demo's bags don't change, so it only turns. */}
                <Button
                  size="icon-sm"
                  variant="slot"
                  aria-label="Refresh"
                  className="ml-auto rounded-full"
                  onClick={() => setRefreshing(true)}
                >
                  <RefreshCwIcon
                    className={
                      refreshing ? "motion-safe:animate-spin" : undefined
                    }
                  />
                </Button>
              </div>
              <CraftingMaterialsListSection title="Materials">
                {materials.map((material) => (
                  <CraftingMaterialsListItem
                    key={material.name}
                    amount={count(material.amount)}
                    icon={art(material.icon, material.tint)}
                    carried={{ nq: 0, hq: 0 }}
                    stored={{ nq: 0, hq: 0 }}
                  >
                    {material.name}
                  </CraftingMaterialsListItem>
                ))}
              </CraftingMaterialsListSection>
              {crystals.length > 0 ? (
                <CraftingMaterialsListSection title="Crystals" className="pt-3">
                  {crystals.map((crystal) => (
                    <CraftingMaterialsListItem
                      key={crystal.name}
                      amount={count(crystal.amount)}
                      icon={art(<GemIcon />, crystal.tint)}
                      carried={{ nq: crystal.carried }}
                      stored={{ nq: 0 }}
                    >
                      {crystal.name}
                    </CraftingMaterialsListItem>
                  ))}
                </CraftingMaterialsListSection>
              ) : null}
            </CraftingMaterialsList>
          ) : null}
        </div>
      </div>
      <StageNote revision={revision}>{noteContent}</StageNote>
    </div>
  )
}
