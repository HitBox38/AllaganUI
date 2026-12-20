"use client"

import * as React from "react"
import { Button as ButtonPrimitive } from "@ui-sdk/react/button"
import * as ListboxPrimitive from "@ui-sdk/react/listbox"
import { cn } from "cn"

import { Window, WindowClose, WindowHeader } from "@/registry/allagan/ui/window"

/* UI SDK takes className as a string or as a function of the part's state; keep both. */
function withBase<State>(
  base: string,
  className: string | ((state: State) => string | undefined) | undefined
): string | ((state: State) => string) {
  return typeof className === "function"
    ? (state) => cn(base, className(state))
    : cn(base, className)
}

/* Whether a node shows anything: no for null, booleans, "" and lists of those; yes for 0. */
function hasContent(node: React.ReactNode) {
  return React.Children.toArray(node).some((child) => child !== "")
}

/*
 * The recessed panels (the parameters box, the class header): the floor taken toward the outline
 * colour, #262526 in Dark against the reference's #262627, a paler band on the light themes, so the
 * theme's text colours all read on it.
 */
const panelClassName =
  "rounded-[0.5rem] bg-[color-mix(in_srgb,var(--xiv-window-bottom)_80%,var(--xiv-outline))] shadow-[inset_0_0_0_1px_rgb(0_0_0/30%),inset_0_1px_0_1px_rgb(255_255_255/4%)]"

/*
 * The Character window: the character's name in gold small capitals where other windows put a title.
 * `onClose` wires the close button; without it the window has none. A fixed-size window: on a narrow
 * screen it keeps its width and the page scrolls.
 */
function CharacterWindow({
  className,
  name,
  onClose,
  children,
  ...props
}: React.ComponentProps<typeof Window> & {
  name: React.ReactNode
  onClose?: () => void
}) {
  return (
    <Window
      data-slot="character-window"
      className={cn("w-[56rem] shrink-0", className)}
      {...props}
    >
      <WindowHeader>
        <h2 className="mr-auto truncate xiv-heading text-[1.375rem] leading-none tracking-[0.02em] text-xiv-gold">
          {name}
        </h2>
        {onClose ? <WindowClose onClick={onClose} /> : null}
      </WindowHeader>
      {children}
    </Window>
  )
}

/*
 * The two panes under the tabs: attributes on the left, gear on the right. As in the reference, the
 * attribute column runs about half way across (to 51.7% of the tab row) and the gear pane takes a fixed
 * 22.375rem: two slot columns around a 13.5rem character preview.
 */
function CharacterProfile({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="character-profile"
      className={cn(
        "grid grid-cols-[minmax(0,1fr)_22.375rem] gap-x-3 px-1 pt-2 pb-3",
        className
      )}
      {...props}
    />
  )
}

function CharacterParameters({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="character-parameters"
      className={cn(
        panelClassName,
        "grid grid-cols-2 gap-4 px-3 py-2",
        className
      )}
      {...props}
    />
  )
}

const PARAMETER_LINES = {
  hp: "linear-gradient(to right, #3e8a1e, var(--xiv-hp) 70%, #eaffd0 78%, var(--xiv-hp))",
  mp: "linear-gradient(to right, #a8256d, var(--xiv-mp) 70%, #ffe0f2 78%, var(--xiv-mp))",
  gp: "linear-gradient(to right, #1f74a8, var(--xiv-gp) 70%, #e0f6ff 78%, var(--xiv-gp))",
  cp: "linear-gradient(to right, #7036a8, var(--xiv-cp) 70%, #f4e6ff 78%, var(--xiv-cp))",
} as const

/* HP, MP, GP or CP as the game draws it here: current in dim grey over maximum in cream (#a0a0a0 over #efe1c6 in the reference), split by a line in the resource's color. */
function CharacterParameter({
  className,
  label,
  value,
  max,
  tone = "hp",
  ...props
}: Omit<React.ComponentProps<"div">, "children"> & {
  label: string
  value: React.ReactNode
  max: React.ReactNode
  tone?: keyof typeof PARAMETER_LINES
}) {
  return (
    <div
      data-slot="character-parameter"
      data-tone={tone}
      role="group"
      aria-label={label}
      className={cn(
        "flex flex-col items-end font-xiv-title text-[1.625rem] leading-[0.85] tracking-[0.06em] tabular-nums",
        className
      )}
      {...props}
    >
      <span className="pb-0.5 text-xiv-text-dim xiv-outline">{value}</span>
      {/* 4px at this scale: the reference line is 3 native pixels under 14.5px figures (ours are 19px), its top row lit (#fecfd9 over #e78499), edged in dark. */}
      <span
        aria-hidden="true"
        className="h-[4px] w-full rounded-full shadow-[0_0_2px_rgb(0_0_0/80%)]"
        style={{
          background: `linear-gradient(to bottom, rgb(255 255 255 / 42%) 0 1px, transparent 1px), ${PARAMETER_LINES[tone]}`,
        }}
      />
      <span className="pt-0.5 text-xiv-text-strong xiv-outline">{max}</span>
    </div>
  )
}

function CharacterAttributes({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="character-attributes"
      className={cn("flex flex-col", className)}
      {...props}
    />
  )
}

/* A group heading in dim grey (#999999 in the reference) over an etched rule: Attributes, Offensive Properties, Defensive Properties… */
function CharacterAttributesHeading({
  className,
  ...props
}: React.ComponentProps<"h3">) {
  return (
    <h3
      data-slot="character-attributes-heading"
      className={cn(
        "mt-3 border-b-2 border-b-transparent text-[0.9375rem] leading-[1.3rem] font-normal text-xiv-text-dim [border-image:linear-gradient(to_bottom,var(--xiv-rule-dark)_50%,var(--xiv-rule-light)_50%)_1] xiv-outline",
        className
      )}
      {...props}
    />
  )
}

/* A stat row. `highlight` draws the label in the pink the game uses for a boosted stat (the theme's --xiv-boost). */
function CharacterAttribute({
  className,
  label,
  value,
  highlight = false,
  ...props
}: Omit<React.ComponentProps<"div">, "children"> & {
  label: React.ReactNode
  value: React.ReactNode
  highlight?: boolean
}) {
  return (
    <div
      data-slot="character-attribute"
      data-highlight={highlight ? "" : undefined}
      className={cn(
        "group/attribute flex items-baseline justify-between pr-0.5 text-[0.9375rem] leading-[1.4rem] xiv-outline",
        className
      )}
      {...props}
    >
      <span className="text-xiv-text group-data-[highlight]/attribute:text-xiv-boost">
        {label}
      </span>
      <span className="text-xiv-text tabular-nums">{value}</span>
    </div>
  )
}

/* The row above the gear: square icon buttons, then the gear set caption. */
function CharacterGearToolbar({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="character-gear-toolbar"
      className={cn("flex items-center gap-1", className)}
      {...props}
    />
  )
}

/*
 * A square, bevelled icon button: glamour plates, portrait, gear set list. Its face and glyph follow the
 * theme's button colours. 32px across on a 36px pitch: the reference's 27px buttons, scaled as the rest
 * of this window is (1.19×). In Dark, --xiv-button-gloss adds the reference's glossy two-zone face over it: a lit upper half
 * (#696969 to #4c4c4c), a sharp drop at the middle to a flat #353535, light rising again near the foot
 * (#4b4b4b), and a bright top line (#818181).
 */
function CharacterGearButton({
  className,
  ...props
}: React.ComponentProps<typeof ButtonPrimitive>) {
  return (
    <ButtonPrimitive
      data-character-gear-button=""
      className={withBase(
        cn(
          "grid size-8 place-items-center rounded-[0.45rem] border border-(--xiv-button-edge) text-[color-mix(in_oklab,var(--xiv-button-text)_85%,#c8a868)] shadow-[inset_0_1px_0_rgb(255_255_255/24%),0_1px_1px_rgb(0_0_0/50%)] outline-none hover:brightness-120 focus-visible:shadow-[0_0_0_1px_var(--ring),0_0_6px_var(--ring)] data-pressed:brightness-90 [&_svg]:size-5 [&_svg]:drop-shadow-[0_1px_1px_rgb(0_0_0/90%)]",
          "bg-[linear-gradient(to_bottom,rgb(255_255_255/calc(var(--xiv-button-gloss,0)*7%)),rgb(255_255_255/calc(var(--xiv-button-gloss,0)*2%))_46%,rgb(0_0_0/calc(var(--xiv-button-gloss,0)*24%))_50%,rgb(0_0_0/calc(var(--xiv-button-gloss,0)*13%))_74%,rgb(255_255_255/calc(var(--xiv-button-gloss,0)*4.5%))_92%,rgb(0_0_0/calc(var(--xiv-button-gloss,0)*12%))),linear-gradient(to_bottom,color-mix(in_oklab,var(--xiv-button-top),white_8%),var(--xiv-button-bottom)_70%,color-mix(in_oklab,var(--xiv-button-bottom),white_4%))]",
          "forced-colors:focus-visible:outline-2 forced-colors:focus-visible:outline-offset-2 forced-colors:focus-visible:outline-[Highlight] forced-colors:focus-visible:outline-solid",
          /* Disabled: the face and glyph at 40% over the window floor, as colours, so the focus ring keeps its strength. */
          "data-disabled:pointer-events-none data-disabled:border-[color-mix(in_oklab,var(--xiv-button-edge)_40%,var(--xiv-window-bottom))] data-disabled:bg-[linear-gradient(to_bottom,color-mix(in_oklab,var(--xiv-button-top)_40%,var(--xiv-window-bottom)),color-mix(in_oklab,var(--xiv-button-bottom)_40%,var(--xiv-window-bottom)))] data-disabled:text-[color-mix(in_oklab,var(--xiv-button-text)_40%,var(--xiv-window-bottom))] forced-colors:data-disabled:border-[GrayText] forced-colors:data-disabled:text-[GrayText] data-disabled:[&_svg]:drop-shadow-none"
        ),
        className
      )}
      {...props}
    />
  )
}

/* The round buttons in the Gear Set List and Portraits title bar: save, update, help. Grey in Dark, the theme's button face elsewhere. */
function CharacterGearSetsButton({
  className,
  ...props
}: React.ComponentProps<typeof ButtonPrimitive>) {
  return (
    <ButtonPrimitive
      data-character-gear-sets-button=""
      className={withBase(
        "grid size-[1.875rem] shrink-0 place-items-center rounded-full border border-(--xiv-button-edge) bg-[radial-gradient(circle_at_50%_30%,color-mix(in_oklab,var(--xiv-button-top),white_4%),var(--xiv-button-bottom)_60%,color-mix(in_oklab,var(--xiv-button-bottom),black_25%))] text-(--xiv-button-text) shadow-[inset_0_1px_0_rgb(255_255_255/16%),0_1px_1px_rgb(0_0_0/60%)] outline-none hover:brightness-125 focus-visible:shadow-[0_0_0_1px_var(--ring),0_0_5px_var(--ring)] forced-colors:focus-visible:outline-2 forced-colors:focus-visible:outline-offset-2 forced-colors:focus-visible:outline-[Highlight] forced-colors:focus-visible:outline-solid data-disabled:pointer-events-none data-disabled:border-[color-mix(in_oklab,var(--xiv-button-edge)_40%,var(--xiv-window-bottom))] data-disabled:bg-[radial-gradient(circle_at_50%_30%,color-mix(in_oklab,var(--xiv-button-top)_40%,var(--xiv-window-bottom)),color-mix(in_oklab,var(--xiv-button-bottom)_40%,var(--xiv-window-bottom)))] data-disabled:text-[color-mix(in_oklab,var(--xiv-button-text)_40%,var(--xiv-window-bottom))] forced-colors:data-disabled:border-[GrayText] forced-colors:data-disabled:text-[GrayText] [&_svg]:size-[1.125rem] [&_svg]:stroke-[2.75] [&_svg]:drop-shadow-[0_1px_1px_rgb(0_0_0/90%)] data-disabled:[&_svg]:drop-shadow-none",
        className
      )}
      {...props}
    />
  )
}

function CharacterGearSetCaption({
  className,
  children,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="character-gear-set-caption"
      className={cn("ml-1 flex min-w-0 flex-col leading-tight", className)}
      {...props}
    >
      <span className="font-xiv-numeric text-[0.875rem] tracking-[0.08em] text-xiv-label uppercase xiv-outline">
        Gear Set
      </span>
      <span className="truncate text-[0.875rem] tracking-[0.02em] text-xiv-label xiv-outline">
        {children}
      </span>
    </div>
  )
}

/*
 * The equipment slot frame: icon art, a condition bar on the outer side and a materia dot in the corner.
 * The remaining condition is also the slot's description, so it is read out with the slot's name.
 * `condition={null}` is a slot with no bar, like the soul crystal's: its column keeps the bar's width.
 */
function CharacterEquipmentSlot({
  className,
  side = "left",
  condition = 1,
  dot = true,
  children,
  "aria-describedby": describedBy,
  ...props
}: Omit<React.ComponentProps<typeof ButtonPrimitive>, "children"> & {
  children?: React.ReactNode
  side?: "left" | "right"
  /* Remaining condition, from 0 to 1: the blue bar beside the slot. `null` draws no bar. */
  condition?: number | null
  dot?: boolean
}) {
  const empty = !hasContent(children)
  /* Normalised once, for the bar and its description alike: not a number reads as none left. */
  const percent =
    condition === null
      ? null
      : Number.isNaN(condition)
        ? 0
        : Math.round(Math.min(1, Math.max(0, condition)) * 100)
  const conditionId = React.useId()
  return (
    <span
      data-slot="character-equipment-slot"
      data-side={side}
      className="flex items-stretch gap-1 data-[side=right]:flex-row-reverse"
    >
      {/* A dark channel with a flat sky-blue core (#63caff in the reference), edged in deeper blue, with no outer glow. The channel shows at both ends of a full bar, as in the reference. */}
      {percent === null ? (
        <span aria-hidden="true" className="w-[5px]" />
      ) : (
        <span
          aria-hidden="true"
          className="relative w-[5px] overflow-hidden rounded-[1.5px] bg-[#101010]/90"
        >
          <span className="absolute inset-px">
            <span
              className="absolute inset-x-0 bottom-0 bg-[linear-gradient(to_right,#3a7fd0,#63caff_35%,#63caff_65%,#3a7fd0)]"
              style={{ height: `${percent}%` }}
            />
          </span>
        </span>
      )}
      {empty || percent === null ? null : (
        <span id={conditionId} hidden>
          Condition {percent}%
        </span>
      )}
      <ButtonPrimitive
        aria-describedby={
          [describedBy, empty || percent === null ? undefined : conditionId]
            .filter(Boolean)
            .join(" ") || undefined
        }
        data-empty={empty ? "" : undefined}
        className={withBase(
          cn(
            "group/equip-slot relative isolate grid size-12 place-items-center rounded-[0.45rem] outline-none focus-visible:shadow-[0_0_0_1px_var(--ring),0_0_6px_var(--ring)]",
            "data-[empty]:bg-[color-mix(in_oklab,var(--xiv-inset)_70%,black)] data-[empty]:shadow-[inset_0_0_0_1px_rgb(0_0_0/45%),inset_0_1px_0_1px_rgb(255_255_255/5%)]",
            /* Forced colours drop the shadows: focus is a Highlight outline, and an empty slot keeps an edge. */
            "forced-colors:focus-visible:outline-2 forced-colors:focus-visible:outline-offset-2 forced-colors:focus-visible:outline-[Highlight] forced-colors:focus-visible:outline-solid forced-colors:data-[empty]:border forced-colors:data-[empty]:border-[CanvasText]",
            /* Disabled, the art inside dims, so the focus ring keeps its strength. */
            "data-disabled:pointer-events-none forced-colors:data-disabled:border forced-colors:data-disabled:border-[GrayText] forced-colors:data-disabled:text-[GrayText] forced-colors:data-disabled:data-[empty]:border-[GrayText] forced-colors:data-disabled:[&_*]:text-[GrayText]"
          ),
          className
        )}
        {...props}
      >
        {empty ? null : (
          <span className="absolute inset-0 -z-10 overflow-hidden rounded-[inherit] border border-black/85 bg-[#1b1b1b] shadow-[0_1px_2px_rgb(0_0_0/70%)] group-data-disabled/equip-slot:brightness-50 group-data-disabled/equip-slot:saturate-0 forced-colors:group-data-disabled/equip-slot:[filter:none] [&>img]:size-full [&>img]:object-cover">
            {children}
            <span className="pointer-events-none absolute inset-0 rounded-[inherit] bg-[linear-gradient(to_bottom,rgb(255_255_255/30%),transparent_38%,transparent_70%,rgb(0_0_0/30%))] shadow-[inset_0_0_0_1px_rgb(255_255_255/18%)]" />
          </span>
        )}
        {/* The dye dot, drawn the same in every theme: a black outline (#141414), a crisp silver rim lit at the top right (#a3a3a3 to #c8c8c8 in the reference), and a flat grey face (#848584, a shade darker at the foot). */}
        {dot && !empty ? (
          <span
            aria-hidden="true"
            className="absolute -top-0.5 -right-0.5 size-2 rounded-full border border-[#141414] bg-[radial-gradient(circle_at_50%_40%,#8a8b8a,#7b7c79)] shadow-[inset_0_0_0_1px_#a3a3a3,inset_-1px_1px_0_#cfcfcf] group-data-disabled/equip-slot:brightness-50"
          />
        ) : null}
      </ButtonPrimitive>
    </span>
  )
}

/* The header panel over the gear: the main-hand slot, LEVEL in the panel's text colour, and the class or job in large gold small capitals. */
function CharacterClass({
  className,
  weapon,
  level,
  icon,
  children,
  ...props
}: React.ComponentProps<"div"> & {
  weapon?: React.ReactNode
  level: React.ReactNode
  icon?: React.ReactNode
}) {
  return (
    <div
      data-slot="character-class"
      className={cn(
        panelClassName,
        "flex items-center gap-3 px-2 py-1",
        className
      )}
      {...props}
    >
      {weapon}
      <div className="flex min-w-0 flex-col gap-1.5">
        <span className="font-xiv-numeric text-[0.875rem] leading-tight tracking-[0.08em] text-xiv-panel-text uppercase xiv-outline">
          Level {level}
        </span>
        <span className="flex items-center gap-1.5">
          {hasContent(icon) ? (
            <span className="grid size-7 shrink-0 place-items-center rounded-[0.25rem] bg-black/35 text-xiv-gold shadow-[inset_0_0_0_1px_rgb(0_0_0/50%)] [&_svg]:size-6">
              {icon}
            </span>
          ) : null}
          <span className="truncate xiv-heading text-[1.6875rem] leading-none text-xiv-gold">
            {children}
          </span>
        </span>
      </div>
    </div>
  )
}

/* Left gear column, the character preview, right gear column. */
function CharacterEquipment({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="character-equipment"
      className={cn(
        "grid grid-cols-[auto_1fr_auto] gap-x-4 [&>[data-slot=character-equipment-column]]:gap-1.5",
        className
      )}
      {...props}
    />
  )
}

function CharacterEquipmentColumn({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="character-equipment-column"
      className={cn("flex flex-col", className)}
      {...props}
    />
  )
}

/*
 * The small star that marks an item level: five blunt arms from one centre, up, out to either side
 * and two legs down, as the references draw it (★0290).
 */
function ItemLevelIcon({ className, ...props }: React.ComponentProps<"svg">) {
  return (
    <svg
      viewBox="0 0 12 12"
      aria-hidden="true"
      data-slot="item-level-icon"
      className={cn("inline-block size-[0.8em]", className)}
      {...props}
    >
      <path
        d="M6 5.6V1.2M6 5.6 10.8 5M6 5.6 1.2 5M6 5.6 8.6 10.6M6 5.6 3.4 10.6"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/* The framed character preview, with the average item level in cyan at its top right. The viewport is the game scene, neutral dark grey in every theme (#2e2e2e–#343434 in the reference). */
function CharacterModel({
  className,
  itemLevel,
  children,
  ...props
}: React.ComponentProps<"div"> & { itemLevel?: React.ReactNode }) {
  return (
    <div
      data-slot="character-model"
      className={cn(
        "relative min-h-72 overflow-hidden rounded-[0.4rem] bg-[radial-gradient(ellipse_at_50%_40%,#383838,#313131_55%,#2c2c2c)] shadow-[0_0_0_1px_rgb(0_0_0/70%),inset_0_0_0_1px_rgb(255_255_255/10%)]",
        className
      )}
      {...props}
    >
      {children}
      {hasContent(itemLevel) ? (
        <p className="absolute top-1 right-2 flex items-center gap-1 font-xiv-numeric text-[1rem] leading-none tracking-[0.06em] text-[#46b3b0] [text-shadow:0_0_2px_#000,0_1px_1px_#000]">
          <ItemLevelIcon className="size-3.5 text-[#e8c66e]" />
          <span className="sr-only">Average item level</span>
          {itemLevel}
        </p>
      ) : null}
    </div>
  )
}

/* The gold equipped marker: a crescent with a bar through it. */
function EquippedIcon({ className, ...props }: React.ComponentProps<"svg">) {
  return (
    <svg
      viewBox="0 0 14 14"
      aria-hidden="true"
      data-slot="equipped-icon"
      className={cn("size-4", className)}
      {...props}
    >
      <path
        d="M11 3.2A4.6 4.6 0 1 0 11 10.8M4.5 7H10"
        fill="none"
        stroke="#7a4f10"
        strokeWidth="3.6"
        strokeLinecap="round"
      />
      <path
        d="M11 3.2A4.6 4.6 0 1 0 11 10.8M4.5 7H10"
        fill="none"
        stroke="#f2c15a"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M5.4 7H9.2"
        stroke="#fffbe8"
        strokeWidth="1"
        strokeLinecap="round"
      />
    </svg>
  )
}

/*
 * The Gear Set List and Portraits list: one row per saved gear set. The list itself takes focus only
 * under `virtualFocus` or with no rows: it then shows a ring, and the highlighted row its focus outline.
 */
function CharacterGearSets({
  className,
  ...props
}: ListboxPrimitive.ListboxProps<string>) {
  return (
    <ListboxPrimitive.Listbox
      className={withBase(
        "group/gearsets flex flex-col gap-1 rounded-[0.3rem] outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--ring) focus-visible:outline-solid forced-colors:focus-visible:outline-[Highlight]",
        className
      )}
      {...props}
    />
  )
}

type CharacterGearSetProps = React.ComponentProps<
  typeof ListboxPrimitive.ListboxItem
> & {
  number: React.ReactNode
  icon?: React.ReactNode
  itemLevel?: React.ReactNode
  /* The set you're wearing: the gold marker at the row's left end, read out as "equipped". */
  equipped?: boolean
}

/*
 * A gear set row. The chosen row (the list's selection) gets the warm band, its name and level in the
 * theme's selected-text colour; the equipped set gets the gold marker. They are separate states: you can
 * browse to a set without wearing it. The row's left end sits on the window floor, as in the reference.
 * Forced colours drop the band: the chosen row's name and level get a Highlight edge instead.
 */

function CharacterGearSet({
  className,
  number,
  icon,
  itemLevel,
  equipped = false,
  children,
  ...props
}: CharacterGearSetProps) {
  return (
    <ListboxPrimitive.ListboxItem
      data-equipped={equipped ? "" : undefined}
      className={withBase(
        cn(
          "group/gearset relative grid h-[1.875rem] cursor-default grid-cols-[1.75rem_2.25rem_1.625rem_minmax(0,1fr)] items-center rounded-l-[0.3rem] outline-none select-none",
          "data-highlighted:bg-[color-mix(in_oklab,var(--xiv-select)_22%,transparent)]",
          /*
           * Keyboard focus is an outline of its own, so the chosen row still shows it, with a dark keyline
           * just inside it: the ring then stands off the warm band even where the theme's ring colour is
           * close to it (Light and Clear White, about 2.2:1 against the band alone).
           */
          "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--ring) focus-visible:outline-solid focus-visible:after:pointer-events-none focus-visible:after:absolute focus-visible:after:inset-[2px] focus-visible:after:rounded-l-[0.2rem] focus-visible:after:shadow-[inset_0_0_0_1px_rgb(0_0_0/85%)]",
          "group-focus-visible/gearsets:data-highlighted:outline-2 group-focus-visible/gearsets:data-highlighted:-outline-offset-2 group-focus-visible/gearsets:data-highlighted:outline-(--ring) group-focus-visible/gearsets:data-highlighted:outline-solid",
          "forced-colors:focus-visible:outline-[Highlight] forced-colors:group-focus-visible/gearsets:data-highlighted:outline-[Highlight]",
          "data-disabled:pointer-events-none forced-colors:data-disabled:text-[GrayText] forced-colors:data-disabled:[&_*]:text-[GrayText] data-disabled:[&>*]:opacity-45 data-disabled:[&>*]:saturate-0 forced-colors:data-disabled:[&>*]:opacity-100"
        ),
        className
      )}
      {...props}
    >
      {(state) => (
        <>
          <span className="grid place-items-center">
            {equipped ? (
              <>
                <EquippedIcon className="size-[1.1875rem]" />
                <span className="sr-only">Equipped</span>
              </>
            ) : null}
          </span>
          <span className="text-right font-xiv-title text-[1.875rem] leading-none text-xiv-text-strong xiv-outline">
            {number}
          </span>
          <span className="ml-1.5 grid place-items-center text-xiv-gold [&_svg]:size-[1.5rem] [&_svg]:drop-shadow-[0_1px_1px_rgb(0_0_0/90%)]">
            {icon}
          </span>
          <span className="ml-[0.4375rem] flex h-full min-w-0 items-center rounded-r-[0.2rem] pl-3 group-data-[selected]/gearset:bg-(--xiv-select) group-data-[selected]/gearset:shadow-[inset_0_1px_0_rgb(255_255_255/6%)] forced-colors:group-data-[selected]/gearset:border-2 forced-colors:group-data-[selected]/gearset:border-[Highlight] forced-colors:group-data-disabled/gearset:group-data-[selected]/gearset:border-[GrayText]">
            <span className="w-[8.4375rem] shrink-0 truncate text-[1.125rem] tracking-[0.01em] text-xiv-text-strong xiv-outline group-data-[selected]/gearset:text-xiv-selected-text">
              {typeof children === "function" ? children(state) : children}
            </span>
            {hasContent(itemLevel) ? (
              <span className="flex items-center gap-0.5 text-[1.125rem] text-xiv-text-strong tabular-nums xiv-outline group-data-[selected]/gearset:text-xiv-selected-text">
                <ItemLevelIcon className="size-4" />
                {itemLevel}
              </span>
            ) : null}
          </span>
        </>
      )}
    </ListboxPrimitive.ListboxItem>
  )
}

export {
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
  EquippedIcon,
  ItemLevelIcon,
}
