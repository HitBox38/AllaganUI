"use client"

import { useEffect, useRef, useState } from "react"
import { Button as ButtonPrimitive } from "@ui-sdk/react/button"
import { Tabs, TabsList, TabsPanel, TabsTab } from "@ui-sdk/react/tabs"
import {
  ArrowDownLeftIcon,
  ArrowLeftRightIcon,
  BirdIcon,
  BookOpenIcon,
  CameraIcon,
  CloudLightningIcon,
  FilePenLineIcon,
  FlagIcon,
  FlameIcon,
  FlameKindlingIcon,
  IdCardIcon,
  ListIcon,
  ListTreeIcon,
  MapIcon,
  OrbitIcon,
  OrigamiIcon,
  ShieldHalfIcon,
  SmileIcon,
  SnowflakeIcon,
  SparklesIcon,
  UsersRoundIcon,
  WandSparklesIcon,
} from "lucide-react"

import { StageNote, useStageNote } from "@/registry/allagan/examples/stage-note"
import { Button } from "@/registry/allagan/ui/button"
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/registry/allagan/ui/card"
import { IconTile, type IconTone } from "@/registry/allagan/ui/icon-tile"
import {
  Window,
  WindowClose,
  WindowHeader,
  WindowMeta,
  WindowTitle,
} from "@/registry/allagan/ui/window"

type Action = {
  name: string
  level: number
  mp?: number
  tone: IconTone
  icon: React.ComponentType<React.SVGProps<SVGSVGElement>>
  /* Art no tone matches: its own plate and glyph ink. */
  art?: { plate: string; className: string }
}

/*
 * Thunder, as the reference draws it: a near-black plate (#0a0903 at the
 * right, #1d1408 at the top left) lit yellow-green from the bottom left
 * (#beba28), crossed by a pale gold bolt (core #e2ddc4, edges #d9c085) from
 * the top right to the bottom left. Painted art, the same in every theme.
 */
const THUNDER_ART = {
  plate:
    "radial-gradient(80% 65% at 0% 100%, #c4c02c, #7a7018 35%, #2a2408 70%, transparent 85%), radial-gradient(55% 40% at 88% 4%, #7a5c24, transparent 75%), linear-gradient(to bottom, #1d1408, #0a0903)",
  className:
    "text-[#fbf4d2] [&>svg]:size-full [&>svg]:drop-shadow-[0_0_1.5px_#e8c050]",
}

/* The reference's bolt: one thin jagged stroke from the top-right corner to the bottom-left, with a fainter fork. */
function ThunderBoltIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path
        d="M37 1 31.5 7.5 29 11 27.5 15.5 23.5 20.5 20.5 25 15.5 29.5 9.5 34.5 4 39.5"
        strokeWidth="2.2"
      />
      <path
        d="M20.5 25 13 27 6.5 26.5M15.5 29.5 9 31"
        stroke="#d8d040"
        strokeWidth="1"
        opacity="0.7"
      />
    </svg>
  )
}

const CURRENT_LEVEL = 15

const ACTIONS: Action[] = [
  { name: "Blizzard", level: 1, mp: 400, tone: "ice", icon: SnowflakeIcon },
  { name: "Fire", level: 2, mp: 800, tone: "fire", icon: FlameIcon },
  { name: "Transpose", level: 4, tone: "lightning", icon: ArrowLeftRightIcon },
  {
    name: "Thunder",
    level: 6,
    tone: "steel",
    icon: ThunderBoltIcon,
    art: THUNDER_ART,
  },
  { name: "Blizzard II", level: 12, mp: 800, tone: "ice", icon: SparklesIcon },
  { name: "Scathe", level: 15, mp: 800, tone: "dps", icon: WandSparklesIcon },
  { name: "Fire II", level: 18, mp: 1500, tone: "fire", icon: FlameIcon },
  { name: "Thunder II", level: 26, tone: "water", icon: CloudLightningIcon },
  { name: "Manaward", level: 30, tone: "poison", icon: ShieldHalfIcon },
  {
    name: "Fire III",
    level: 35,
    mp: 2000,
    tone: "fire",
    icon: FlameKindlingIcon,
  },
  { name: "Aetherial Manipulation", level: 50, tone: "water", icon: OrbitIcon },
]

/* The Extras page, from the sidebar reference with Extras selected. */
const EXTRAS: Omit<Action, "level">[] = [
  { name: "Group Pose", tone: "poison", icon: UsersRoundIcon },
  { name: "Idling Camera", tone: "water", icon: CameraIcon },
  { name: "Command Panel", tone: "gold", icon: ArrowDownLeftIcon },
]

/* Category rows; Orders and Main Commands carry their command buttons under them. */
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

/*
 * A category: gold small caps; the open one takes the warm band, and keyboard
 * focus draws its own outline. No filter lifts the row: brightening it pulled
 * the selected ink under 4.5:1 on the band (3.65 in Dark) and the idle ink
 * toward the floor on the pale themes. Hover glows instead, and the open row
 * takes its own ink: the heading mixed 60% of the way to the selected text,
 * its chroma put back and its lightness pushed away from mid-grey, so away
 * from the band. That is 4.58:1 or better on the band's brightest end in all
 * eight themes (the reference's #af9766 on #5c4f3f is 2.9:1; Dark is now
 * #e9d091). In forced colours, where the band is dropped, the open row is
 * underlined.
 */
const category =
  "flex w-full rounded-full px-2 text-left xiv-heading text-[0.9375rem] leading-[1.4rem] whitespace-nowrap outline-none select-none hover:[text-shadow:0_1px_1px_var(--xiv-outline),0_0_6px_color-mix(in_oklab,var(--xiv-heading)_45%,transparent)] focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-(--ring) data-[selected]:xiv-selected data-[selected]:text-[oklch(from_color-mix(in_oklch,var(--xiv-heading),var(--xiv-selected-text)_60%)_calc(l*1.12_-_0.066)_calc(c*1.5)_h)] forced-colors:data-[selected]:underline forced-colors:data-[selected]:underline-offset-4"

/*
 * The small lacquered command buttons under Orders and Main Commands: red
 * tiles with gold glyphs. Each opens its orders or commands in game, which the
 * example doesn't have, so it posts a note. They take the names the sidebar
 * and window demos give the same glyphs.
 */
const commandButton =
  "size-5 overflow-hidden rounded-[0.1875rem] outline-none hover:brightness-125 focus-visible:outline-2 focus-visible:outline-(--ring) focus-visible:outline-solid data-disabled:brightness-50 data-disabled:saturate-50"
/* The reference rings the first tile of each group: a dark line, then 2px of the frame's bronze (#72644a–#a89670). */
const commandShadow = (bezel: boolean) =>
  bezel
    ? "shadow-[0_0_0_1px_rgb(0_0_0/75%),0_0_0_3px_var(--xiv-frame-lo),inset_0_1px_0_rgb(255_255_255/18%)] focus-visible:outline-offset-[4px]"
    : "shadow-[0_1px_2px_rgb(0_0_0/70%)] focus-visible:outline-offset-2"

type Command = {
  label: string
  icon?: React.ComponentType<React.SVGProps<SVGSVGElement>>
  glyph?: string
  disabled?: boolean
}

/*
 * The shared Actions & Traits glyphs (window-demo and sidebar-demo draw the
 * same): a running chocobo (Companion), a sheet with a quill (Squadron) and a
 * dimmed winged creature (Pet, which a Thaumaturge doesn't have).
 */
const ORDERS: Command[] = [
  { label: "Companion Orders", icon: BirdIcon },
  { label: "Squadron Orders", icon: FilePenLineIcon },
  { label: "Pet Orders", icon: OrigamiIcon, disabled: true },
]
/* A character card, "!", an open book, a map, a flag, faces and "XIV", as in the reference and the other two demos. */
const MAIN_COMMANDS: Command[] = [
  { label: "Character", icon: IdCardIcon },
  { label: "Duty", glyph: "!" },
  { label: "Logs", icon: BookOpenIcon },
  { label: "Travel", icon: MapIcon },
  { label: "Party", icon: FlagIcon },
  { label: "Social", icon: SmileIcon },
  { label: "System", glyph: "XIV" },
]

function CommandTile({ icon: Icon, glyph }: Omit<Command, "label">) {
  return (
    <IconTile
      tone="lacquer"
      icon={Icon ? <Icon aria-hidden="true" /> : undefined}
      className="text-[#ecc165] [&>svg]:size-[70%]"
    >
      <span
        aria-hidden="true"
        className={
          glyph === "!"
            ? "text-[1rem] leading-none font-black"
            : "text-[0.625rem] leading-none font-black"
        }
      >
        {glyph}
      </span>
    </IconTile>
  )
}

/*
 * The Thaumaturge mark in the title bar, as the reference draws it: a crown of
 * three flames over a round brazier, in gold, about 1.35 times the height of
 * the job name's capitals (20 against 15px there).
 */
function ThaumaturgeMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      aria-hidden="true"
      fill="currentColor"
      className={className}
    >
      <path d="M8 .9c1.9 2.3 2.3 4.2.1 6.9C5.8 5.1 6.2 3.2 8 .9Z" />
      <path d="M2.6 3.1c2.1 1.1 3.2 2.9 2.9 5.4C3.4 7.6 2.3 5.6 2.6 3.1Z" />
      <path d="M13.4 3.1c.3 2.5-.8 4.5-2.9 5.4-.3-2.5.8-4.3 2.9-5.4Z" />
      <path d="M2.9 8.7h10.2a5.1 5.1 0 0 1-10.2 0Z" />
    </svg>
  )
}

/*
 * Where the tile rows sit in the category column: under the column's top
 * padding and the tabs above them, each 1.4rem. As in the reference, the 20px
 * tiles step 48.5px across and 25.5px down, and each row's centre sits 31.5px
 * under its heading's capitals.
 */
const ordersTop = "top-[calc(0.375rem+6*1.4rem)] pt-[0.3125rem]"
const mainCommandsTop = "top-[calc(0.375rem+8*1.4rem+1.9375rem)] pt-1"
const tileGrid =
  "absolute left-0 grid w-fit grid-cols-3 gap-x-[1.78125rem] gap-y-[0.34375rem] pl-[1.875rem]"

export default function CardDemo() {
  /* Close hides the window; the button opens it again. */
  const [open, setOpen] = useState(true)
  const [page, setPage] = useState("Actions")
  const [note, post, revision] = useStageNote()
  const closeRef = useRef<HTMLButtonElement>(null)
  const reopened = useRef(false)

  /* Closing focuses the reopen button (autoFocus); reopening returns focus to the window's close button. */
  useEffect(() => {
    if (open && reopened.current) closeRef.current?.focus()
  }, [open])

  const commandNote = (label: string) =>
    post(`Opens the ${label} commands. Not part of this example.`)

  return (
    <div className="flex shrink-0 flex-col items-start">
      {open ? (
        <Window className="w-[54rem] shrink-0">
          <WindowHeader>
            <WindowTitle>Actions &amp; Traits</WindowTitle>
            <WindowMeta>
              <span className="font-xiv-numeric text-[0.8125rem] tracking-wide xiv-outline">
                LEVEL 15
              </span>
              <ThaumaturgeMark className="size-[1.375rem] self-center text-xiv-gold" />
              <span className="xiv-heading text-lg text-xiv-gold">
                Thaumaturge
              </span>
            </WindowMeta>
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
              /* A note belongs to the page it was posted on: changing category clears it, and coming back doesn't replay it. */
              post("")
              setPage(String(value))
            }}
            orientation="vertical"
            className="flex"
          >
            {/* The tablist holds only the tabs; the command buttons are drawn over spaces left for them under
            Orders and Main Commands, so they don't sit inside the tablist. */}
            <div className="relative w-44 shrink-0">
              <TabsList
                aria-label="Categories"
                className="flex flex-col items-start py-1.5 pl-2"
              >
                {CATEGORIES.map((item) => (
                  <div key={item} className="contents">
                    <TabsTab value={item} className={category}>
                      {item}
                    </TabsTab>
                    {item === "Orders" ? (
                      <div
                        aria-hidden="true"
                        className="h-[1.9375rem] shrink-0"
                      />
                    ) : null}
                    {item === "Main Commands" ? (
                      <div
                        aria-hidden="true"
                        className="h-[5.0625rem] shrink-0"
                      />
                    ) : null}
                  </div>
                ))}
              </TabsList>
              <div
                role="group"
                aria-label="Orders"
                className={`${tileGrid} ${ordersTop}`}
              >
                {ORDERS.map(({ label, disabled, ...command }, index) => (
                  <ButtonPrimitive
                    key={label}
                    aria-label={label}
                    disabled={disabled}
                    onClick={() =>
                      post(`Opens ${label}. Not part of this example.`)
                    }
                    className={`${commandButton} ${commandShadow(index === 0)}`}
                  >
                    <CommandTile {...command} />
                  </ButtonPrimitive>
                ))}
              </div>
              <div
                role="group"
                aria-label="Main Commands"
                className={`${tileGrid} ${mainCommandsTop}`}
              >
                {MAIN_COMMANDS.map(({ label, ...command }, index) => (
                  <ButtonPrimitive
                    key={label}
                    aria-label={label}
                    onClick={() => commandNote(label)}
                    className={`${commandButton} ${commandShadow(index === 0)}`}
                  >
                    <CommandTile {...command} />
                  </ButtonPrimitive>
                ))}
              </div>
            </div>
            <div
              aria-hidden="true"
              className="xiv-rule-vertical self-stretch"
            />
            <div className="flex flex-1 flex-col pt-1.5 pb-2">
              <TabsPanel
                value="Actions"
                aria-labelledby="actions-heading"
                className="flex h-[23.625rem] flex-col gap-2 pr-3 pl-1.5 outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--ring) focus-visible:outline-solid"
              >
                <h3
                  id="actions-heading"
                  className="flex h-9 items-center rounded-[0.375rem] bg-[linear-gradient(to_bottom,color-mix(in_oklab,var(--xiv-header-from),var(--xiv-window-bottom)_40%),color-mix(in_oklab,var(--xiv-window-bottom),black_6%))] px-2.5 xiv-heading text-[1.0625rem] text-xiv-text shadow-[inset_0_1px_0_rgb(0_0_0/18%),0_1px_0_rgb(255_255_255/5%)]"
                >
                  Actions
                </h3>
                <p className="px-2.5 text-[0.8125rem] text-xiv-label xiv-outline">
                  List of actions that can be assigned to the hotbar.
                </p>
                <ul className="grid grid-cols-3 gap-x-[1.625rem] gap-y-3">
                  {ACTIONS.map(({ name, level, mp, tone, icon: Icon, art }) => (
                    <li key={name}>
                      <Card
                        size="sm"
                        className="h-[2.875rem] flex-row items-center gap-[0.4375rem] py-0 pl-1"
                      >
                        <span
                          className={`size-10 shrink-0 overflow-hidden rounded-[0.25rem] border border-black/80 shadow-[inset_0_1px_0_rgb(255_255_255/30%),0_1px_2px_rgb(0_0_0/60%)] ${level > CURRENT_LEVEL ? "brightness-[0.72] saturate-[0.3]" : ""}`}
                        >
                          <IconTile
                            tone={tone}
                            icon={<Icon aria-hidden="true" />}
                            style={art ? { background: art.plate } : undefined}
                            className={art?.className}
                          />
                        </span>
                        <CardHeader className="gap-0 px-0">
                          <CardTitle className="text-[0.8125rem] leading-3.5 tracking-[-0.01em]">
                            {name}
                          </CardTitle>
                          <CardDescription className="text-[0.8125rem] leading-3.5">
                            Lv. {level}
                            {mp ? ` MP: ${mp}` : null}
                          </CardDescription>
                        </CardHeader>
                      </Card>
                    </li>
                  ))}
                </ul>
              </TabsPanel>
              {/* Extras has no header bar: its entries sit straight on the floor, in the same three columns.
              The reference is cut off after the second column and puts Command Panel on the second row;
              no reference: whatever fills the third column of the first row, so it stays empty. */}
              <TabsPanel
                value="Extras"
                className="h-[23.625rem] pt-px pr-3 pl-6 outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--ring) focus-visible:outline-solid"
              >
                <ul className="grid grid-cols-3 gap-x-[1.625rem] gap-y-[0.6875rem]">
                  {EXTRAS.map(({ name, tone, icon: Icon }, index) => (
                    <li
                      key={name}
                      className={`flex items-start gap-3 ${index === 2 ? "col-start-1" : ""}`}
                    >
                      <span className="size-10 shrink-0 overflow-hidden rounded-[0.25rem] border border-black/80 shadow-[inset_0_1px_0_rgb(255_255_255/30%),0_1px_2px_rgb(0_0_0/60%)]">
                        <IconTile
                          tone={tone}
                          icon={<Icon aria-hidden="true" />}
                        />
                      </span>
                      <span className="pt-1.5 text-[0.9375rem] text-xiv-text-strong xiv-outline">
                        {name}
                      </span>
                    </li>
                  ))}
                </ul>
              </TabsPanel>
              {/* no reference: the other categories' pages aren't in the card's references, so they hold no entries.
              Each panel still takes focus, so it says so inside its own footprint rather than invent entries. */}
              {CATEGORIES.filter(
                (item) => item !== "Actions" && item !== "Extras"
              ).map((item) => (
                <TabsPanel
                  key={item}
                  value={item}
                  className="h-[23.625rem] px-3 pt-2 outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--ring) focus-visible:outline-solid"
                >
                  <p className="text-xs text-xiv-label xiv-outline">
                    The {item} page isn&apos;t part of this example.
                  </p>
                </TabsPanel>
              ))}
              {/* The etched rule over the footer spans the pane, divider to frame: a 1px shadow over a 2px highlight (#2b2a2c over #3f3d3f in the reference). */}
              <div
                aria-hidden="true"
                className="h-[3px] bg-[linear-gradient(to_bottom,var(--xiv-rule-dark)_1px,var(--xiv-rule-light)_1px)]"
              />
              <footer className="-mb-px flex items-center gap-2 pr-3 pl-1.5">
                {/* The round help button: a solid bevelled disc, lit on its upper half. */}
                <span
                  aria-hidden="true"
                  className="grid size-[1.1875rem] place-items-center rounded-full border border-black/70 bg-[linear-gradient(to_bottom,color-mix(in_oklab,var(--xiv-button-top),white_14%),var(--xiv-button-top)_46%,var(--xiv-button-bottom)_54%,color-mix(in_oklab,var(--xiv-button-bottom),black_12%))] font-xiv-body text-[0.8125rem] leading-none font-extrabold text-(--xiv-button-text) shadow-[inset_0_1px_0_rgb(255_255_255/22%),0_1px_1px_rgb(0_0_0/45%)] [text-shadow:0_1px_1px_var(--xiv-outline)]"
                >
                  ?
                </span>
                <span className="text-[0.875rem] text-xiv-text xiv-outline">
                  Display job gauge description.
                </span>
                <span className="ml-auto xiv-wide text-[0.875rem] xiv-glow-orange">
                  Display Mode
                </span>
                {/* Two joined buttons in a gold rim; List, the active one, takes a gold wash. */}
                <span className="flex gap-px rounded-[0.3125rem] bg-black/60 p-px shadow-[0_0_0_1px_var(--xiv-frame-hi),0_0_0_2px_color-mix(in_oklab,var(--xiv-frame-hi),black_55%)]">
                  <span className="grid h-5 w-[1.625rem] place-items-center rounded-l-[0.1875rem] bg-[linear-gradient(to_bottom,color-mix(in_oklab,var(--xiv-button-top),#c9a54e_45%),color-mix(in_oklab,var(--xiv-button-bottom),#9a8040_45%))] text-(--xiv-button-text) shadow-[inset_0_1px_0_rgb(255_255_255/22%)] forced-colors:outline-1 forced-colors:-outline-offset-1 forced-colors:outline-[CanvasText] forced-colors:outline-solid">
                    <ListIcon aria-label="List view" className="size-3.5" />
                  </span>
                  <span className="grid h-5 w-[1.625rem] place-items-center rounded-r-[0.1875rem] bg-[linear-gradient(to_bottom,var(--xiv-button-top),var(--xiv-button-bottom))] text-(--xiv-button-text) shadow-[inset_0_1px_0_rgb(255_255_255/14%)]">
                    <ListTreeIcon aria-label="Tree view" className="size-3.5" />
                  </span>
                </span>
              </footer>
            </div>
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
