"use client"

import * as React from "react"
import {
  Anvil,
  Axe,
  Bomb,
  Book,
  BookOpen,
  BowArrow,
  Brush,
  CookingPot,
  Crosshair,
  Crown,
  Diamond,
  Disc3,
  Fish,
  Flame,
  FlaskConical,
  Footprints,
  Gem,
  Hammer,
  Hand,
  HandFist,
  HardHat,
  Leaf,
  Moon,
  Orbit,
  Pickaxe,
  PocketKnife,
  Ruler,
  Scissors,
  Shield,
  Shirt,
  Shovel,
  Slash,
  Slice,
  Sparkles,
  Spool,
  Sword,
  Swords,
  Syringe,
  VenetianMask,
  Wand,
  WandSparkles,
  Watch,
} from "lucide-react"
import { cn } from "cn"

import { StageNote, useStageNote } from "@/registry/allagan/examples/stage-note"
import { Button } from "@/registry/allagan/ui/button"
import { Checkbox } from "@/registry/allagan/ui/checkbox"
import { IconTile } from "@/registry/allagan/ui/icon-tile"
import { Input } from "@/registry/allagan/ui/input"
import {
  NumberField,
  NumberFieldDecrement,
  NumberFieldGroup,
  NumberFieldIncrement,
  NumberFieldInput,
  NumberFieldScrubArea,
} from "@/registry/allagan/ui/number-field"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/registry/allagan/ui/select"
import {
  Window,
  WindowContent,
  WindowHeader,
  WindowTitle,
} from "@/registry/allagan/ui/window"

/* One stand-in per weapon and tool, grouped by role: tank, melee, ranged, magic, healing, crafting, gathering. */
const ARMS = [
  Sword,
  Axe,
  Swords,
  Crosshair,
  Slash,
  Moon,
  HandFist,
  Slice,
  PocketKnife,
  VenetianMask,
  BowArrow,
  Bomb,
  Disc3,
  Flame,
  BookOpen,
  WandSparkles,
  Brush,
  Wand,
  Leaf,
  Book,
  Orbit,
  Syringe,
  Ruler,
  Hammer,
  Anvil,
  Diamond,
  Scissors,
  Spool,
  FlaskConical,
  CookingPot,
  Pickaxe,
  Shovel,
  Fish,
]
const ARM_ICONS = ARMS.map((icon, index) => ({ id: `arm-${index}`, icon }))

/* Trousers, which lucide has no icon for. */
function Trousers(props: React.ComponentProps<"svg">) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d="M6.5 3h11L19 21h-5l-2-10-2 10H5Z" />
    </svg>
  )
}

/*
 * Game icon art stand-ins: the market board draws category icons as dark
 * glyphs on gold and silver plates. The Armor plates are light silver, the same
 * in every theme: #d2d3d5–#e5e6e7 along the top and #838386–#908d92 at the
 * bottom, under dark glyphs (#423b34, #3f383d), as sampled.
 */
const GOLD_PLATE =
  "linear-gradient(to bottom, #c9b57c, #fbe6a2 28%, #dcb862 58%, #a2823f)"
const SILVER_PLATE =
  "linear-gradient(to bottom, #e3e4e7, #d2d3d6 32%, #b0b1b5 62%, #8f8f94 86%, #85858a)"

/*
 * The ten Armor categories the guide shows, in its order. Their tiles line up
 * with the Main Arm grid: the same size, pitch and left edge (31px tiles 46px
 * apart in the reference, in both rows).
 */
const ARMOR = [
  { id: "shield", label: "Shields", icon: Shield },
  { id: "head", label: "Head", icon: HardHat },
  { id: "body", label: "Body", icon: Shirt },
  { id: "hands", label: "Hands", icon: Hand },
  { id: "legs", label: "Legs", icon: Trousers },
  { id: "feet", label: "Feet", icon: Footprints },
  { id: "earrings", label: "Earrings", icon: Gem },
  { id: "necklace", label: "Necklaces", icon: Sparkles },
  { id: "bracelets", label: "Bracelets", icon: Watch },
  { id: "rings", label: "Rings", icon: Crown },
]
const CLASSES = [
  { value: "pugilist", label: "Pugilist" },
  { value: "gladiator", label: "Gladiator" },
  { value: "marauder", label: "Marauder" },
  { value: "lancer", label: "Lancer" },
  { value: "archer", label: "Archer" },
]

/* Body armor that sells at the market board, as the guide lists it for a Pugilist. */
const BODY = [
  { name: "Cotton Tabard", cloth: "#ebe6d8" },
  { name: "Plundered Jacket", cloth: "#8c6a42", uncommon: true },
  { name: "Cotton Shepherd's Tunic", cloth: "#e2dccb" },
  { name: "Cotton Cowl", cloth: "#6f6456" },
  { name: "Cotton Shirt", cloth: "#ebe6d8" },
  { name: "Hard Leather Harness", cloth: "#7a4c30" },
  { name: "Hempen Robe", cloth: "#cbbf9c" },
  { name: "Hempen Doublet Vest", cloth: "#c8b894" },
  { name: "Hempen Doublet Vest", cloth: "#c8b894" },
  { name: "Leather Jacket", cloth: "#9a6a42" },
  { name: "Amateur's Dalmatica", cloth: "#d8d2c0" },
] as const
type Result = (typeof BODY)[number]

/*
 * The name search over the rows we know. With Partial Match the term may be any
 * part of a name; without it, it must be the whole name.
 */
function search(items: readonly Result[], query: string, partial: boolean) {
  const term = query.trim().toLowerCase()
  if (!term) return items
  return items.filter((item) => {
    const name = item.name.toLowerCase()
    return partial ? name.includes(term) : name === term
  })
}

type CategoryId = "arms" | "armor"
type Search = {
  category: CategoryId
  /* Each category's minimum level, as its Lv. field shows it. */
  levels: Record<CategoryId, number | null>
  query: string
  partial: boolean
  classJob: string
}

/* The level the guide photographed; it is the only one whose results we know. */
const PHOTOGRAPHED_LEVEL = 16

const INITIAL_SEARCH: Search = {
  category: "armor",
  levels: { arms: PHOTOGRAPHED_LEVEL, armor: PHOTOGRAPHED_LEVEL },
  query: "",
  partial: false,
  classJob: "pugilist",
}

/*
 * Only the guide's list is known: Body armor for a Pugilist at Lv. 16. Any
 * other category, class or level shows no rows, with a note saying why, rather
 * than the wrong rows.
 */
function unavailable(search: Search) {
  if (search.category === "arms") {
    return "No Main Arm/Off Arm category is chosen in the guide, so it has no results here. Only the guide's Body list is in this example."
  }
  if (search.classJob !== "pugilist") {
    const label = CLASSES.find((item) => item.value === search.classJob)?.label
    return `The ${label} Body list isn't in this example. Only the guide's Pugilist results are.`
  }
  if (search.levels.armor !== PHOTOGRAPHED_LEVEL) {
    return `Only the guide's Lv. ${PHOTOGRAPHED_LEVEL} Body results are in this example. Other levels have none here.`
  }
  return ""
}

/*
 * The selected category's frame and the Lv. 1 arrow's rim: the theme's gold
 * pushed toward amber, so it is #d4a950 or so in Dark (the reference frame peaks
 * near #c0973c through JPEG blur) and a deep amber on the pale themes, where a
 * bright yellow would vanish into the parchment. The frame is a 2px line with a
 * warm bloom about 5px outside and 7px inside, strongest just inside the line,
 * as profiled across the reference's Armor box. On the pale themes, where the
 * amber is dark (lightness under 0.65), the inner bloom is fainter so the
 * Armor label keeps 4.5:1.
 */
const AMBER = "color-mix(in oklab, var(--xiv-gold), #e0a020 45%)"

/* Only the selected category's level filter steps; the other's buttons sink and dim, as in the guide. */
function LevelRow({
  label,
  active,
  level,
  onLevelChange,
}: {
  label: string
  active: boolean
  level: number | null
  onLevelChange: (level: number | null) => void
}) {
  const name = `${label} minimum level`
  return (
    <div className="flex h-5 items-center gap-[3px] pl-[39px]">
      <NumberField
        value={level}
        onValueChange={(value) => onLevelChange(value)}
        min={1}
        max={100}
      >
        <NumberFieldScrubArea>Lv.</NumberFieldScrubArea>
        <NumberFieldGroup aria-label={name}>
          <NumberFieldInput aria-label={name} />
          <NumberFieldIncrement
            aria-label={`Increase ${name}`}
            disabled={!active}
          />
          <NumberFieldDecrement
            aria-label={`Decrease ${name}`}
            disabled={!active}
          />
        </NumberFieldGroup>
      </NumberField>
      <Button
        variant="ghost"
        size="sm"
        aria-label={`Set ${name} to 1`}
        onClick={() => onLevelChange(1)}
        className="h-5 min-w-0 gap-[5px] px-2 text-[0.875rem] text-xiv-label"
      >
        {/* A pale yellow core (#fffdce sampled) with an amber rim and glow. */}
        <svg
          viewBox="0 0 8 8"
          aria-hidden="true"
          className="size-2.5 overflow-visible fill-[#fff3b8] stroke-[color-mix(in_oklab,var(--xiv-gold),#b06a08_60%)] stroke-[0.9] drop-shadow-[0_0_1.5px_color-mix(in_oklab,var(--xiv-gold),#e0a020_45%)] [stroke-linejoin:round]"
        >
          <path d="M1.2 0.9v6.2L6.9 4z" />
        </svg>
        Lv. 1
      </Button>
    </div>
  )
}

function Category({
  title,
  selected = false,
  onSelect,
  className,
  children,
}: {
  title: string
  selected?: boolean
  onSelect: () => void
  className?: string
  children: React.ReactNode
}) {
  return (
    /* Pointing at or tabbing into a category selects it, as the market board does. */
    <section
      aria-label={title}
      data-selected={selected || undefined}
      onPointerDown={onSelect}
      onFocus={onSelect}
      style={{ "--amber": AMBER } as React.CSSProperties}
      className={cn(
        "flex flex-col rounded-lg px-2.5 pt-[3px] pb-[7px] shadow-[inset_0_0_0_1px_rgb(255_255_255/10%),inset_0_0_0_2px_rgb(0_0_0/35%)]",
        selected &&
          "shadow-[inset_0_0_0_2px_var(--amber),inset_0_0_10px_3px_oklch(from_var(--amber)_l_c_h_/_clamp(0.12,(l_-_0.65)*1000,0.75)),0_0_8px_1px_color-mix(in_oklab,var(--amber)_60%,transparent)] forced-colors:outline-2 forced-colors:-outline-offset-2 forced-colors:outline-[Highlight] forced-colors:outline-solid",
        className
      )}
    >
      <h4 className="text-[0.96875rem] leading-[1.125rem] text-xiv-label xiv-outline">
        {title}
      </h4>
      {children}
    </section>
  )
}

/* The results for the chosen category tile. With Main Arm/Off Arm selected no tile is chosen, so the header bar is empty. */
function Results({
  category,
  items,
}: {
  category: CategoryId
  items: readonly Result[]
}) {
  return (
    <section
      aria-labelledby="item-search-body"
      className="flex min-w-0 flex-1 flex-col pt-0 pr-2"
    >
      {/*
       * The header's name is set in the gold heading ink (#d8bc7d at its
       * brightest on a #5a5a5a→#3b3b3b band, sampled): the theme's gold moved
       * only in lightness until it reads 4.6:1 across the bar. Clear White's
       * mid-grey bar passes only white, so there it stays the header's white.
       */}
      <h3
        id="item-search-body"
        className="flex h-[2.1875rem] items-center gap-3 rounded-[3px] pl-3 text-[1.0625rem] text-xiv-list-header-heading xiv-list-header xiv-outline"
      >
        {category === "armor" ? (
          <>
            {/* The category icon: the same silver plate and dark glyph as the Armor tiles, in every theme. */}
            <IconTile
              aria-hidden="true"
              tone="steel"
              icon={<Shirt />}
              style={{ background: SILVER_PLATE }}
              className="size-[1.375rem] rounded-[3px] text-[#161616] shadow-[0_0_0_1px_rgb(0_0_0/75%)] [&>svg]:size-[72%] [&>svg]:fill-[#3a3836] [&>svg]:drop-shadow-[0_1px_0_rgb(255_255_255/50%)]"
            />
            Body
          </>
        ) : (
          <span className="sr-only">No category chosen</span>
        )}
      </h3>
      <ul className="flex flex-col pt-[7px] pl-[9px]">
        {items.map((item, index) => (
          <li
            key={index}
            className={cn(
              "flex h-[2.15625rem] items-center gap-[13px] text-[1.0625rem] text-xiv-message xiv-outline",
              "uncommon" in item && "text-xiv-uncommon"
            )}
          >
            <IconTile
              aria-hidden="true"
              tone="empty"
              icon={<Shirt />}
              style={{
                background: "linear-gradient(to bottom, #6c6c6e, #38383a)",
                color: item.cloth,
              }}
              className="size-[1.8125rem] shrink-0 rounded-[4px] shadow-[0_0_0_1px_rgb(0_0_0/80%),inset_0_0_0_1px_rgb(255_255_255/25%)] [&>svg]:size-[78%] [&>svg]:fill-current [&>svg]:stroke-[#2a2420] [&>svg]:[stroke-width:1.5]"
            />
            <span className="truncate" title={item.name}>
              {item.name}
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}

/*
 * At narrow widths the stage pans, and the browser scrolls a focused control
 * into view only when it is wholly hidden. Bring keyboard focus fully on
 * screen, inside the stage and the page.
 */
function revealFocus(event: React.FocusEvent<HTMLElement>) {
  const target = event.target
  if (target instanceof HTMLElement && target.matches(":focus-visible")) {
    target.scrollIntoView({ block: "nearest", inline: "nearest" })
  }
}

export default function NumberFieldDemo() {
  const [state, setState] = React.useState(INITIAL_SEARCH)
  const { category, levels, query, partial, classJob } = state
  /* Outside the game composition: what the example can't show. */
  const [note, post, revision] = useStageNote()
  const known = !unavailable(state)
  const items = known ? search(BODY, query, partial) : []

  /* Every change goes through here, so the rows and the note always agree with the whole search. */
  function update(change: Partial<Search>) {
    const next = { ...state, ...change }
    if (
      Object.entries(change).every(
        ([key, value]) => state[key as keyof Search] === value
      )
    ) {
      return
    }
    setState(next)
    const reason = unavailable(next)
    if (reason !== unavailable(state)) post(reason)
  }
  const setLevel = (which: CategoryId) => (level: number | null) =>
    update({ levels: { ...levels, [which]: level } })
  return (
    <div className="flex flex-col" onFocusCapture={revealFocus}>
      <Window className="w-[38.5rem] shrink-0">
        <WindowHeader>
          <WindowTitle>Item Search</WindowTitle>
        </WindowHeader>
        <div className="flex">
          <WindowContent className="w-[22.375rem] flex-none gap-0 px-2.5 pt-1.5 pb-2.5">
            <section className="flex flex-col rounded-lg px-[7px] pt-1 pb-2 shadow-[inset_0_0_0_1px_rgb(255_255_255/10%),inset_0_0_0_2px_rgb(0_0_0/35%)]">
              <div className="flex h-[1.375rem] items-center gap-3.5 pl-[3px]">
                <h3 className="xiv-heading text-[1.4375rem] leading-none">
                  Search
                </h3>
                <label className="flex items-center gap-1.5 text-[0.875rem] xiv-outline">
                  <Checkbox
                    checked={partial}
                    onCheckedChange={(checked) =>
                      update({ partial: checked === true })
                    }
                  />
                  Partial Match
                </label>
              </div>
              <Input
                aria-label="Item name"
                value={query}
                onValueChange={(value) => update({ query: value })}
                className="mt-1.5"
              />
            </section>
            <h3 className="mt-2.5 mb-px pl-[5px] xiv-heading text-[1.4375rem] leading-[1.625rem]">
              Category Search
            </h3>
            <Category
              title="Main Arm/Off Arm"
              selected={category === "arms"}
              onSelect={() => update({ category: "arms" })}
            >
              <div className="mt-[7px] ml-2.5 grid w-fit grid-cols-10 gap-x-2 gap-y-[7px]">
                {ARM_ICONS.map(({ id, icon: Icon }) => (
                  <IconTile
                    key={id}
                    tone="gold"
                    icon={<Icon />}
                    style={{ background: GOLD_PLATE }}
                    className="size-[1.375rem] rounded-[3px] text-[#1c1408] shadow-[0_0_0_1px_rgb(0_0_0/75%)] [&>svg]:size-[72%] [&>svg]:drop-shadow-[0_1px_0_rgb(255_244_204/55%)]"
                  />
                ))}
              </div>
              <div className="mt-3.5">
                <LevelRow
                  label="Main Arm/Off Arm"
                  active={category === "arms"}
                  level={levels.arms}
                  onLevelChange={setLevel("arms")}
                />
              </div>
            </Category>
            <Category
              title="Armor"
              selected={category === "armor"}
              onSelect={() => update({ category: "armor" })}
              className="mt-2 pt-1.5"
            >
              <div className="mt-1.5 ml-2.5 flex gap-2">
                {ARMOR.map(({ id, label, icon: Icon }) => {
                  const tile = (
                    <IconTile
                      key={id}
                      role="img"
                      aria-label={label}
                      tone="steel"
                      icon={<Icon />}
                      style={{ background: SILVER_PLATE }}
                      className={cn(
                        "size-[1.375rem] shrink-0 rounded-[3px] text-[#161616] shadow-[0_0_0_1px_rgb(0_0_0/75%)] [&>svg]:size-[72%] [&>svg]:fill-[#3a3836] [&>svg]:drop-shadow-[0_1px_0_rgb(255_255_255/50%)]",
                        id === "body" && "shadow-[0_0_0_1px_#2c2420]"
                      )}
                    />
                  )
                  /* The chosen category keeps its silver plate inside a gold-orange frame, brightest along its top and bottom (#f2a871, #ffc479) and bronze at the sides (#9d7348), as sampled. */
                  return id === "body" ? (
                    <span
                      key={id}
                      className="-m-[3px] flex shrink-0 rounded-[5px] bg-[linear-gradient(to_bottom,#f3b272,#b47f48_28%,#8e6238_50%,#b47f48_72%,#ffc47a)] p-[3px] shadow-[0_0_0_1px_rgb(46_26_10/85%),0_0_4px_1px_rgb(240_170_100/40%)] forced-colors:outline-2 forced-colors:outline-[Highlight] forced-colors:outline-solid"
                    >
                      {tile}
                    </span>
                  ) : (
                    tile
                  )
                })}
              </div>
              <div className="mt-[13px]">
                <LevelRow
                  label="Armor"
                  active={category === "armor"}
                  level={levels.armor}
                  onLevelChange={setLevel("armor")}
                />
              </div>
              <Select
                value={classJob}
                onValueChange={(value) => update({ classJob: String(value) })}
                items={CLASSES}
              >
                <SelectTrigger
                  aria-label="Class or job"
                  className="mx-[7px] mt-[9px] w-auto data-[size=default]:h-5"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CLASSES.map((item) => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Category>
          </WindowContent>
          <Results category={category} items={items} />
        </div>
      </Window>
      {/* Announces how many rows the search leaves. */}
      <p role="status" className="sr-only">
        {known && query.trim()
          ? `${items.length} ${items.length === 1 ? "item" : "items"} found`
          : ""}
      </p>
      <StageNote revision={revision}>{note}</StageNote>
    </div>
  )
}
