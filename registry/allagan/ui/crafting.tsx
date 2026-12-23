"use client"

import * as React from "react"
import { Button as ButtonPrimitive } from "@ui-sdk/react/button"
import { Input as InputPrimitive } from "@ui-sdk/react/input"
import * as ListboxPrimitive from "@ui-sdk/react/listbox"
import * as NumberInputPrimitive from "@ui-sdk/react/number-input"
import * as SegmentedControlPrimitive from "@ui-sdk/react/segmented-control"
import * as TabsPrimitive from "@ui-sdk/react/tabs"
import { Toggle } from "@ui-sdk/react/toggle"
import * as TreePrimitive from "@ui-sdk/react/tree"
import { cn } from "cn"

import { Button } from "@/registry/allagan/ui/button"
import { Checkbox } from "@/registry/allagan/ui/checkbox"
import {
  Window,
  WindowClose,
  WindowHeader,
  WindowTitle,
} from "@/registry/allagan/ui/window"

/* UI SDK parts take className as a string or as a function of their state: keep both. */
function partClass<State>(
  base: string,
  className: string | ((state: State) => string | undefined) | undefined
) {
  return typeof className === "function"
    ? (state: State) => cn(base, className(state))
    : cn(base, className)
}

/*
 * Whether a value draws anything. null, undefined, true, false, "" and arrays holding only those draw
 * nothing; the number 0 does. Every occupied-or-empty decision in this file is made through this, once per
 * value, after any render callback has run.
 */
function hasContent(node: React.ReactNode): boolean {
  return React.Children.toArray(node).some((child) => child !== "")
}

/*
 * Forced colours drop the box-shadow rings these controls draw for keyboard focus, so there the focus is a
 * solid outline in the system highlight colour.
 */
const forcedFocus =
  "forced-colors:focus-visible:outline-2 forced-colors:focus-visible:outline-offset-1 forced-colors:focus-visible:outline-solid forced-colors:focus-visible:outline-[Highlight]"

const ruleBelow =
  "border-b-2 border-transparent [border-image:linear-gradient(to_bottom,var(--xiv-rule-dark)_50%,var(--xiv-rule-light)_50%)_1]"
const ruleBefore =
  "shadow-[-2px_0_0_var(--xiv-rule-dark),-1px_0_0_var(--xiv-rule-light)]"
/* The pale, thin wide numerals the log uses for amounts: near white with a teal cast in Dark, the theme's ink elsewhere. */
const amountText =
  "xiv-outline font-xiv-numeric text-[1.375rem] leading-none text-[color-mix(in_oklab,var(--xiv-message)_80%,#5fc8bc)] tabular-nums"
/*
 * The deep cards (the item header, the efficiency notes): the floor pulled toward the theme's outline
 * colour, so they are near black in the dark themes and a paler card in the light ones.
 */
const deepSurface =
  "bg-[color-mix(in_srgb,var(--xiv-window-bottom)_45%,var(--xiv-outline))]"
/*
 * Their hairline rim, in the theme's message ink: faint white on the dark themes (the reference's Recipe Tree
 * card rim is about #333 on #030303) and a firmer dark line on the pale ones, where a white rim vanished into
 * the parchment. The ink's alpha grows as it darkens, base + (1 − L) × 0.45: 16% in Dark, 44% in Light.
 */
const deepRim =
  "shadow-[inset_0_0_0_1px_oklch(from_var(--xiv-message)_l_c_h/calc(0.16_+_(1_-_l)_*_0.45))]"
const deepRimFaint =
  "shadow-[inset_0_0_0_1px_oklch(from_var(--xiv-message)_l_c_h/calc(0.06_+_(1_-_l)_*_0.45))]"
/* Material cards and crystal strips in the Recipe Tree: dark grey on the dark themes (#2a2d2a in the reference). */
const cardSurface =
  "bg-[color-mix(in_srgb,var(--xiv-inset)_55%,var(--xiv-outline))]"
const stripSurface =
  "bg-[color-mix(in_srgb,var(--xiv-inset)_70%,var(--xiv-outline))]"
/*
 * The Recipe Tree and Raw Materials List in the reference are near black (#030303). Two layers do it in
 * every theme: the floor at 85%, then the theme's outline colour at 90% (black in the dark themes, cream or
 * white in the light ones), so the dark themes go near black and the light ones stay a pale card. At 85% the
 * frame colour under the floor shows through too little to dim the light themes' text below 4.5:1 (at 60%
 * Light's floor came out #ebd4ba, and its text, label and section inks read 4.3 to 4.5).
 */
const translucentBackground = [
  "linear-gradient(to bottom, var(--xiv-window-sheen, transparent), transparent 1rem) padding-box",
  "linear-gradient(color-mix(in srgb, var(--xiv-outline) 90%, transparent), color-mix(in srgb, var(--xiv-outline) 90%, transparent)) padding-box",
  "linear-gradient(to bottom, color-mix(in srgb, var(--xiv-window-top) 85%, transparent), color-mix(in srgb, var(--xiv-window-bottom) 85%, transparent) 4rem) padding-box",
  "linear-gradient(to bottom, var(--xiv-frame-hi), var(--xiv-frame-lo) 1.5rem, var(--xiv-frame-lo) calc(100% - 1.5rem), var(--xiv-frame-base, var(--xiv-frame-hi))) border-box",
].join(", ")

/*
 * The window titles take programmatic focus (`[data-window-heading]`), so code that opens a window
 * wider than the screen can move focus to its leading edge.
 */
const headingProps = {
  tabIndex: -1,
  "data-window-heading": "",
  className:
    "outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--ring) focus-visible:outline-solid",
}

type Surface = "translucent" | "solid"
/*
 * The translucent floor is gradients only, which forced colours drop, so the window would go see-through
 * over whatever is behind it. There it takes the Canvas instead (important, to beat the inline background).
 */
const forcedFloor = "forced-colors:bg-[Canvas]!"
const surfaceStyle = (
  surface: Surface,
  style?: React.CSSProperties
): React.CSSProperties | undefined =>
  surface === "translucent"
    ? { background: translucentBackground, ...style }
    : style

/*
 * The Crafting Log. `crafter` sits at the right of the title bar (CraftingLogCrafter). Inside, the
 * crafter tabs run along the top; each panel has the search and history column, the recipe list and
 * the chosen recipe, with the synthesis buttons in CraftingLogFooter. `onClose` wires the close
 * button; without it the window has none.
 */
function CraftingLog({
  className,
  title = "Crafting Log",
  crafter,
  onClose,
  children,
  ...props
}: Omit<React.ComponentProps<typeof Window>, "title"> & {
  title?: React.ReactNode
  crafter?: React.ReactNode
  onClose?: () => void
}) {
  return (
    <Window
      data-slot="crafting-log"
      className={cn("w-[55.375rem] shrink-0", className)}
      {...props}
    >
      <WindowHeader>
        <WindowTitle {...headingProps}>{title}</WindowTitle>
        {crafter}
        {onClose ? <WindowClose onClick={onClose} /> : null}
      </WindowHeader>
      {children}
    </Window>
  )
}

/*
 * LEVEL 80, the class crest and ARMORER in gold small capitals. The crest has no frame: in
 * grok-crafting-log-recipe-menu-01 it is a silver figure 15×20px that starts at the capitals' top and
 * ends 2px under their baseline. LEVEL 80 is low and wide there (8px tall, 90px long).
 */
function CraftingLogCrafter({
  className,
  level,
  icon,
  children,
  ...props
}: React.ComponentProps<"div"> & {
  level: React.ReactNode
  icon?: React.ReactNode
}) {
  return (
    <div
      data-slot="crafting-log-crafter"
      className={cn("-my-1 flex items-center gap-1", className)}
      {...props}
    >
      <span className="mr-1 translate-y-0.5 font-xiv-numeric text-[0.6875rem] leading-none tracking-[0.25em] text-xiv-text-strong uppercase xiv-outline">
        Level {level}
      </span>
      {hasContent(icon) ? (
        <span className="grid h-6 min-w-5 translate-y-px place-items-center text-[#dfe4e8] drop-shadow-[0_1px_1px_#000] [&_svg]:h-5 [&_svg]:w-auto">
          {icon}
        </span>
      ) : null}
      <span className="xiv-heading text-[1.5rem] leading-none text-xiv-gold xiv-outline">
        {children}
      </span>
    </div>
  )
}

function CraftingLogTabs({
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Tabs>) {
  return (
    <TabsPrimitive.Tabs
      className={partClass("flex min-h-0 flex-1 flex-col", className)}
      {...props}
    />
  )
}

/* The crafter icons on the left and the efficiency box on the right, over a rule. */
function CraftingLogToolbar({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="crafting-log-toolbar"
      className={cn(
        "mx-1.5 flex items-start gap-3 pb-1.5",
        ruleBelow,
        className
      )}
      {...props}
    />
  )
}

function CraftingLogClassList({
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.TabsList>) {
  return (
    <TabsPrimitive.TabsList
      className={partClass(
        "mr-auto flex items-center gap-1.5 pt-1.5 pl-1",
        className
      )}
      {...props}
    />
  )
}

/*
 * A crafter's tab: a tile with the glyph, the theme's button face pulled toward its outline colour (#2e2e2e
 * to #1e1e1e with a silver glyph in Dark, a pale card with a brown glyph in the light themes). The open one
 * has a gold frame; keyboard focus draws its own outline outside that frame. Give it an aria-label.
 */
function CraftingLogClass({
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.TabsTab>) {
  return (
    <TabsPrimitive.TabsTab
      className={partClass(
        "grid size-7 place-items-center rounded-[0.3rem] bg-[linear-gradient(to_bottom,color-mix(in_srgb,var(--xiv-button-top),var(--xiv-outline)_50%),color-mix(in_srgb,var(--xiv-button-bottom),var(--xiv-outline)_58%))] text-[color-mix(in_oklab,var(--xiv-button-text)_85%,var(--xiv-button-bottom))] shadow-[inset_0_0_0_1px_var(--xiv-button-edge),0_1px_0_rgb(255_255_255/7%)] outline-none select-none hover:brightness-130 focus-visible:outline-2 focus-visible:outline-offset-[4px] focus-visible:outline-(--ring) focus-visible:outline-solid data-[selected]:shadow-[inset_0_0_0_1px_var(--xiv-button-edge),0_0_0_2px_#b4975a,0_0_0_3px_rgb(0_0_0/60%)] forced-colors:border forced-colors:border-[ButtonText] forced-colors:data-[selected]:border-2 forced-colors:data-[selected]:border-[Highlight] data-disabled:pointer-events-none data-disabled:bg-[linear-gradient(to_bottom,color-mix(in_oklab,var(--xiv-button-top)_35%,var(--xiv-window-bottom)),color-mix(in_oklab,var(--xiv-button-bottom)_35%,var(--xiv-window-bottom)))] data-disabled:text-[color-mix(in_oklab,var(--xiv-button-text)_40%,var(--xiv-window-bottom))] data-disabled:data-[selected]:not-focus-visible:shadow-[inset_0_0_0_1px_var(--xiv-button-edge),0_0_0_2px_#77694a] forced-colors:data-disabled:border-[GrayText] forced-colors:data-disabled:text-[GrayText] forced-colors:data-disabled:data-[selected]:border-[GrayText] [&_svg]:size-5 [&_svg]:drop-shadow-[0_1px_1px_var(--xiv-outline)] data-disabled:[&_svg]:drop-shadow-none data-disabled:[&>[data-slot=icon-tile]]:opacity-45 data-disabled:[&>[data-slot=icon-tile]]:saturate-0",
        className
      )}
      {...props}
    />
  )
}

/* The box of efficiency notes beside the crafter tabs. */
function CraftingLogEfficiency({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="crafting-log-efficiency"
      className={cn(
        "flex w-[23.625rem] flex-col rounded-[0.35rem] px-1.5 py-1 text-[0.84375rem] leading-[0.9375rem] text-xiv-message xiv-outline",
        deepSurface,
        deepRimFaint,
        className
      )}
      {...props}
    />
  )
}

/* One crafter's page: the search and history column, the recipe list, then the chosen recipe. */
function CraftingLogPanel({
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.TabsPanel>) {
  return (
    <TabsPrimitive.TabsPanel
      className={partClass(
        "grid min-h-0 flex-1 grid-cols-[11rem_20.75rem_minmax(0,1fr)] grid-rows-[minmax(0,1fr)] outline-none",
        className
      )}
      {...props}
    />
  )
}

/* The left column. */
function CraftingLogSidebar({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="crafting-log-sidebar"
      className={cn("flex min-w-0 flex-col gap-2 py-1 pr-1.5 pl-1", className)}
      {...props}
    />
  )
}

/*
 * RECIPE SEARCH over its field, in a deep card (the floor pulled toward the outline colour: #1f1e1f in
 * Dark). The field is the theme's input surface, nudged the same way so its text keeps its contrast.
 */
function CraftingLogSearch({
  className,
  label = "Recipe Search",
  ...props
}: React.ComponentProps<typeof InputPrimitive> & { label?: React.ReactNode }) {
  return (
    <label
      data-slot="crafting-log-search"
      className="flex flex-col gap-1 rounded-[0.35rem] bg-[color-mix(in_srgb,var(--xiv-window-bottom)_60%,var(--xiv-outline))] px-2 pt-1.5 pb-1.5 shadow-[inset_0_0_0_1px_rgb(0_0_0/30%),0_1px_0_rgb(255_255_255/4%)]"
    >
      <span className="xiv-heading text-[1.125rem] leading-none whitespace-nowrap text-xiv-label xiv-outline">
        {label}
      </span>
      <InputPrimitive
        className={partClass(
          cn(
            "h-[1.1875rem] min-w-0 rounded-[0.3rem] bg-[color-mix(in_srgb,var(--input),var(--xiv-outline)_15%)] px-2 text-[0.875rem] tracking-[0.02em] text-xiv-input-text caret-(--xiv-input-text) shadow-[inset_0_1px_1px_rgb(0_0_0/45%)] outline-none placeholder:text-xiv-placeholder focus-visible:shadow-[inset_0_1px_1px_rgb(0_0_0/45%),0_0_0_1px_var(--ring)] disabled:cursor-not-allowed disabled:opacity-50 forced-colors:disabled:text-[GrayText] forced-colors:disabled:opacity-100 forced-colors:disabled:outline-1 forced-colors:disabled:outline-[GrayText] forced-colors:disabled:outline-solid forced-colors:disabled:placeholder:text-[GrayText]",
            forcedFocus
          ),
          className
        )}
        {...props}
      />
    </label>
  )
}

/* HISTORY: the heading, then whatever follows (modes and past searches). */
function CraftingLogHistory({
  className,
  title = "History",
  children,
  ...props
}: Omit<React.ComponentProps<"section">, "title"> & {
  title?: React.ReactNode
}) {
  return (
    <section
      data-slot="crafting-log-history"
      className={cn("flex flex-col gap-1.5 px-1", className)}
      {...props}
    >
      <h3 className="pt-1 xiv-heading text-[1.125rem] leading-none font-normal whitespace-nowrap text-xiv-label xiv-outline">
        {title}
      </h3>
      {children}
    </section>
  )
}

/*
 * The two-part switch under HISTORY: searches or recipes, in a gold rim. The halves are the button face
 * pulled toward the outline colour (#4a4a4a to #292929 in Dark, #4e4e4e to #2a2a2a in the reference);
 * the chosen half is the selection colour mixed toward olive gold (#908a6f to #655d41 in the reference)
 * with the glyph in the theme gold (#cab289 there), pulled toward the outline colour so the glyph reads at
 * 3:1 or better in every theme (the reference's own is about 2:1).
 */
function CraftingLogHistoryModes({
  className,
  ...props
}: React.ComponentProps<typeof SegmentedControlPrimitive.SegmentedControl>) {
  return (
    <SegmentedControlPrimitive.SegmentedControl
      className={partClass(
        "grid h-[1.6875rem] auto-cols-fr grid-flow-col overflow-hidden rounded-[0.35rem] border border-[#7a6a48] bg-[color-mix(in_srgb,var(--xiv-button-bottom),var(--xiv-outline)_45%)] p-px shadow-[0_0_0_1px_rgb(0_0_0/70%)]",
        className
      )}
      {...props}
    />
  )
}

function CraftingLogHistoryMode({
  className,
  ...props
}: React.ComponentProps<
  typeof SegmentedControlPrimitive.SegmentedControlItem
>) {
  return (
    <SegmentedControlPrimitive.SegmentedControlItem
      className={partClass(
        "grid place-items-center bg-[linear-gradient(to_bottom,color-mix(in_srgb,var(--xiv-button-top),var(--xiv-outline)_15%),color-mix(in_srgb,var(--xiv-button-bottom),var(--xiv-outline)_35%))] text-[color-mix(in_oklab,var(--xiv-button-text)_82%,var(--xiv-button-bottom))] outline-none select-none not-first:border-l not-first:border-(--xiv-button-edge) hover:brightness-125 focus-visible:outline-2 focus-visible:-outline-offset-[3px] focus-visible:outline-[oklch(from_var(--ring)_calc(l_-_clamp(0,(0.6_-_l)*1000,0.07))_c_h)] focus-visible:outline-solid data-checked:rounded-[0.2rem] data-checked:bg-[linear-gradient(to_bottom,color-mix(in_oklab,color-mix(in_oklab,var(--xiv-select),#b4a77a_55%),var(--xiv-outline)_38%),color-mix(in_oklab,color-mix(in_oklab,var(--xiv-select),#7a6e48_30%),var(--xiv-outline)_38%))] data-checked:text-xiv-gold data-checked:shadow-[inset_0_0_0_1px_#b4975a] forced-colors:data-checked:border-2 forced-colors:data-checked:border-[Highlight] data-disabled:pointer-events-none data-disabled:opacity-45 data-disabled:saturate-50 forced-colors:data-disabled:border-[GrayText] forced-colors:data-disabled:text-[GrayText] forced-colors:data-disabled:opacity-100 forced-colors:data-disabled:data-checked:border-[GrayText] [&_svg]:size-4",
        className
      )}
      {...props}
    />
  )
}

/* A past search: a short pill with the selection wash fading right (#52422e at its left end in Dark). */
function CraftingLogHistoryItem({
  className,
  ...props
}: React.ComponentProps<typeof ButtonPrimitive>) {
  return (
    <ButtonPrimitive
      className={partClass(
        cn(
          "flex h-[1.1875rem] w-[7.375rem] items-center rounded-full bg-[linear-gradient(to_right,color-mix(in_srgb,var(--xiv-select)_80%,var(--xiv-outline)),color-mix(in_srgb,var(--xiv-select)_40%,transparent)_70%,transparent)] px-1.5 text-[0.875rem] tracking-[0.02em] whitespace-nowrap text-(--xiv-selected-text) outline-none xiv-outline hover:brightness-125 focus-visible:shadow-[0_0_0_1px_var(--ring)] data-disabled:pointer-events-none data-disabled:bg-[linear-gradient(to_right,color-mix(in_srgb,var(--xiv-select)_35%,transparent),transparent)] data-disabled:text-xiv-disabled-text data-disabled:[text-shadow:none] forced-colors:data-disabled:text-[GrayText]",
          forcedFocus
        ),
        className
      )}
      {...props}
    />
  )
}

/* The middle column: filter bar, recipe list, pager and characteristics. */
function CraftingLogRecipeList({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="crafting-log-recipe-list"
      className={cn(
        "flex min-h-0 min-w-0 flex-col gap-1.5 px-1 pt-1.5 pb-1",
        ruleBefore,
        className
      )}
      {...props}
    />
  )
}

/*
 * The filter bar: the shown set (▶ All) and its page count, then the round buttons. The theme's button face
 * pulled toward its outline colour: a shade under it in the dark themes (#4a4a4a to #2c2c2c in Dark), paler
 * in the light ones, so the button text keeps its contrast.
 */
function CraftingLogRecipeFilter({
  className,
  count,
  children,
  ...props
}: React.ComponentProps<typeof ButtonPrimitive> & {
  count?: React.ReactNode
}) {
  return (
    <ButtonPrimitive
      className={partClass(
        cn(
          "flex h-5 min-w-0 flex-1 items-center gap-1.5 rounded-full bg-[linear-gradient(to_bottom,color-mix(in_srgb,var(--xiv-button-top),var(--xiv-outline)_15%),color-mix(in_srgb,var(--xiv-button-bottom),var(--xiv-outline)_30%))] pr-3.5 pl-2 text-[0.875rem] text-(--xiv-button-text) shadow-[inset_0_0_0_1px_rgb(0_0_0/75%),inset_0_1px_0_1px_rgb(255_255_255/8%)] outline-none xiv-outline hover:brightness-125 focus-visible:shadow-[0_0_0_1px_var(--ring)] data-disabled:pointer-events-none data-disabled:text-[color-mix(in_oklab,var(--xiv-button-text)_45%,var(--xiv-button-bottom))] data-disabled:[text-shadow:none] forced-colors:data-disabled:text-[GrayText]",
          forcedFocus
        ),
        className
      )}
      {...props}
    >
      {(state) => (
        <>
          <svg
            viewBox="0 0 8 10"
            aria-hidden="true"
            className="size-2.5 shrink-0"
          >
            <path d="M1 1v8l6-4z" fill="currentColor" />
          </svg>
          <span className="truncate">
            {typeof children === "function" ? children(state) : children}
          </span>
          {hasContent(count) ? (
            <span className="ml-auto tabular-nums">{count}</span>
          ) : null}
        </>
      )}
    </ButtonPrimitive>
  )
}

/*
 * The small round buttons: page arrows, settings. Grey in Dark, the theme's button face elsewhere. A
 * disabled one draws its face and glyph at 40% over the window floor as colours, not element opacity, so the
 * keyboard ring on a focusable disabled button keeps its full strength.
 */
function CraftingLogIconButton({
  className,
  ...props
}: React.ComponentProps<typeof ButtonPrimitive>) {
  return (
    <ButtonPrimitive
      className={partClass(
        cn(
          "grid size-[1.1875rem] shrink-0 place-items-center rounded-full border border-(--xiv-button-edge) bg-[radial-gradient(circle_at_50%_30%,var(--xiv-button-top),color-mix(in_oklab,var(--xiv-button-bottom),black_6%)_60%,color-mix(in_oklab,var(--xiv-button-bottom),black_35%))] text-(--xiv-button-text) shadow-[inset_0_1px_0_rgb(255_255_255/16%),0_1px_1px_rgb(0_0_0/60%)] outline-none hover:brightness-125 focus-visible:shadow-[0_0_5px_var(--ring)] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-(--ring) focus-visible:outline-solid data-disabled:border-[color-mix(in_oklab,var(--xiv-button-edge)_40%,var(--xiv-window-bottom))] data-disabled:bg-[radial-gradient(circle_at_50%_30%,color-mix(in_oklab,var(--xiv-button-top)_40%,var(--xiv-window-bottom)),color-mix(in_oklab,var(--xiv-button-bottom)_40%,var(--xiv-window-bottom)))] data-disabled:hover:brightness-100 forced-colors:data-disabled:border-[GrayText] forced-colors:data-disabled:text-[GrayText] [&_svg]:size-2.5 data-disabled:[&>svg]:opacity-40 forced-colors:data-disabled:[&>svg]:opacity-100",
          forcedFocus
        ),
        className
      )}
      {...props}
    />
  )
}

/* The recipes, grouped by craft (Armorcraft …). */
function CraftingLogRecipes({
  className,
  ...props
}: ListboxPrimitive.ListboxProps<string>) {
  return (
    <ListboxPrimitive.Listbox
      className={partClass(
        "flex min-h-0 xiv-scrollbar flex-col gap-1 overflow-y-auto outline-none",
        className
      )}
      {...props}
    />
  )
}

function CraftingLogGroup({
  className,
  ...props
}: React.ComponentProps<typeof ListboxPrimitive.ListboxGroup>) {
  return (
    <ListboxPrimitive.ListboxGroup
      className={partClass("flex flex-col gap-1", className)}
      {...props}
    />
  )
}

/*
 * The craft band: a warm bar fading right (the theme's header colours warmed toward taupe), with the ❖ mark
 * and near-black text. The reference band is #6b665f under the label (about 3.5:1 with its black text); the
 * left third keeps the band's hue with its lightness held at 0.6 or more, so the label reads at 4.5:1.
 */
function CraftingLogGroupLabel({
  className,
  children,
  ...props
}: React.ComponentProps<typeof ListboxPrimitive.ListboxGroupLabel>) {
  return (
    <ListboxPrimitive.ListboxGroupLabel
      className={partClass(
        "flex h-4 items-center gap-1.5 rounded-[0.3rem] bg-[linear-gradient(to_right,oklch(from_color-mix(in_oklab,var(--xiv-header-from),#d0c4b0_42%)_max(l,0.6)_c_h),oklch(from_color-mix(in_oklab,var(--xiv-header-from),#b8ab98_36%)_max(l,0.6)_c_h)_30%,color-mix(in_oklab,var(--xiv-header-from),var(--xiv-header-to))_65%,color-mix(in_oklab,var(--xiv-header-to),#b8ab98_33%))] px-1.5 text-[0.875rem] leading-none text-[color-mix(in_oklab,var(--xiv-header-to),black_75%)] shadow-[0_1px_1px_rgb(0_0_0/50%)]",
        className
      )}
      {...props}
    >
      {(state) => (
        <>
          <svg
            viewBox="0 0 12 12"
            aria-hidden="true"
            className="size-2.5 shrink-0"
          >
            <circle cx="6" cy="2.2" r="2" fill="currentColor" />
            <circle cx="2.2" cy="6" r="2" fill="currentColor" />
            <circle cx="9.8" cy="6" r="2" fill="currentColor" />
            <circle cx="6" cy="9.8" r="2" fill="currentColor" />
          </svg>
          {typeof children === "function" ? children(state) : children}
        </>
      )}
    </ListboxPrimitive.ListboxGroupLabel>
  )
}

/*
 * The square frame for item art in the log. Its rim is the theme's button edge, doubled by a softer outer
 * edge: near black in the dark themes (#1b1b1b in Dark), warm brown on the parchment of Light, so the dark
 * plate sits into the window.
 */
function CraftingLogIcon({
  className,
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="crafting-log-icon"
      className={cn(
        "relative isolate inline-grid size-8 shrink-0 place-items-center overflow-hidden rounded-[0.3rem] border border-(--xiv-button-edge) bg-[#1b1b1b] shadow-[0_0_0_1px_color-mix(in_oklab,var(--xiv-button-edge)_75%,transparent),0_1px_2px_rgb(0_0_0/70%),inset_0_0_0_1px_rgb(255_255_255/10%)] after:pointer-events-none after:absolute after:inset-0 after:bg-[linear-gradient(to_bottom,rgb(255_255_255/18%),transparent_45%)] [&>*]:size-full",
        className
      )}
      {...props}
    />
  )
}

/*
 * A name cut to its column with an ellipsis, as the game cuts long material names ("Hallowed Chestnut
 * L…" in the reference). While it is cut, the whole name shows on a plate over the row when
 * `revealClassName`'s variants match (hover of the row, focus of its item). Screen readers always hear the
 * whole name: the cut copy is the one they read, the plate is hidden from them.
 */
function ClippedName({
  className,
  revealClassName,
  children,
}: {
  className?: string
  revealClassName: string
  children: React.ReactNode
}) {
  const ref = React.useRef<HTMLSpanElement>(null)
  const [cut, setCut] = React.useState(false)
  React.useLayoutEffect(() => {
    const element = ref.current
    if (!element) return
    const measure = () =>
      setCut(element.scrollWidth > element.clientWidth + 0.5)
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    void document.fonts?.ready.then(measure)
    return () => observer.disconnect()
  }, [children])
  return (
    <span
      data-cut={cut ? "" : undefined}
      className={cn("relative min-w-0", className)}
    >
      <span ref={ref} className="block truncate">
        {children}
      </span>
      {cut ? (
        <span
          aria-hidden="true"
          data-full-name=""
          className={cn(
            "pointer-events-none invisible absolute -top-px -left-1 z-10 w-max rounded-[0.25rem] bg-[color-mix(in_srgb,var(--xiv-inset)_55%,var(--xiv-outline))] px-1 py-px shadow-[0_0_0_1px_var(--xiv-button-edge),0_2px_4px_rgb(0_0_0/45%)]",
            revealClassName
          )}
        >
          {children}
        </span>
      ) : null}
    </span>
  )
}

/* A crafted mark: the gold tick beside recipes you've made before. */
function CraftedMark({ className, ...props }: React.ComponentProps<"svg">) {
  return (
    <svg
      viewBox="0 0 12 12"
      role="img"
      aria-label="Crafted"
      data-slot="crafted-mark"
      className={cn(
        "size-3 shrink-0 drop-shadow-[0_1px_1px_rgb(0_0_0/90%)]",
        className
      )}
      {...props}
    >
      <path
        d="m2 6.4 2.6 2.6L10 3"
        fill="none"
        stroke="#ffd34a"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

type CraftingLogRecipeProps = React.ComponentProps<
  typeof ListboxPrimitive.ListboxItem
> & {
  icon?: React.ReactNode
  level?: React.ReactNode
  crafted?: boolean
}

/*
 * A recipe: icon, then the name over its level in gold. The chosen recipe sits on the selection plate (the
 * theme's --xiv-select pulled toward the outline colour: #4f4231 in Dark, against #52422e in the reference);
 * the name and level colours are checked against that plate. The game's level is a dimmer tan (#8e734a),
 * brightened here to read at 4.5:1.
 */
function CraftingLogRecipe({
  className,
  icon,
  level,
  crafted = false,
  children,
  ...props
}: CraftingLogRecipeProps) {
  return (
    <ListboxPrimitive.ListboxItem
      data-crafted={crafted ? "" : undefined}
      className={partClass(
        "group/recipe flex h-8 shrink-0 cursor-default items-center gap-1 rounded-[0.3rem] outline-none select-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[oklch(from_var(--ring)_calc(l_-_clamp(0,(0.6_-_l)*1000,0.07))_c_h)] focus-visible:outline-solid data-disabled:pointer-events-none forced-colors:data-disabled:text-[GrayText] forced-colors:data-disabled:[&_*]:text-[GrayText]",
        className
      )}
      {...props}
    >
      {(state) => (
        <>
          {hasContent(icon) ? (
            <CraftingLogIcon className="group-data-disabled/recipe:opacity-45 group-data-disabled/recipe:saturate-0 forced-colors:group-data-disabled/recipe:opacity-100">
              {icon}
            </CraftingLogIcon>
          ) : null}
          <span className="flex h-full min-w-0 flex-1 flex-col justify-center rounded-[0.3rem] pl-1 leading-[0.9375rem] group-hover/recipe:bg-[color-mix(in_srgb,var(--xiv-select)_55%,transparent)] group-data-highlighted/recipe:bg-[color-mix(in_srgb,var(--xiv-select)_55%,transparent)] group-data-[selected]/recipe:bg-[color-mix(in_srgb,var(--xiv-select)_80%,var(--xiv-outline))] forced-colors:group-not-data-disabled/recipe:group-data-[selected]/recipe:bg-[Highlight] forced-colors:group-not-data-disabled/recipe:group-data-[selected]/recipe:text-[HighlightText] forced-colors:group-not-data-disabled/recipe:group-data-[selected]/recipe:forced-color-adjust-none forced-colors:group-not-data-disabled/recipe:group-data-[selected]/recipe:[&_*]:text-[HighlightText]">
            <span className="flex items-center gap-1 text-[0.9375rem] tracking-[0.02em] text-xiv-message xiv-outline group-data-disabled/recipe:text-xiv-disabled-text group-data-disabled/recipe:[text-shadow:none]">
              <ClippedName revealClassName="group-hover/recipe:visible group-data-highlighted/recipe:visible group-focus-visible/recipe:visible">
                {typeof children === "function" ? children(state) : children}
              </ClippedName>
              {crafted ? (
                <CraftedMark className="group-data-disabled/recipe:opacity-45 group-data-disabled/recipe:saturate-0 forced-colors:group-data-disabled/recipe:opacity-100 forced-colors:group-data-disabled/recipe:[&>path]:stroke-[GrayText]" />
              ) : null}
            </span>
            {hasContent(level) ? (
              <span className="text-[0.9375rem] tracking-[0.02em] text-[color-mix(in_oklab,var(--xiv-gold)_40%,var(--xiv-selected-text))] tabular-nums xiv-outline group-data-disabled/recipe:text-xiv-disabled-text group-data-disabled/recipe:[text-shadow:none]">
                Lv.{level}
              </span>
            ) : null}
          </span>
        </>
      )}
    </ListboxPrimitive.ListboxItem>
  )
}

/* The page arrows and the page count under the list. */
function CraftingLogPager({
  className,
  children,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="crafting-log-pager"
      className={cn("mt-auto flex items-center gap-2 px-2", className)}
      {...props}
    >
      {children}
    </div>
  )
}

/* Characteristics: what the recipe asks of you, under a rule. */
function CraftingLogCharacteristics({
  className,
  title = "Characteristics",
  children,
  ...props
}: Omit<React.ComponentProps<"section">, "title"> & {
  title?: React.ReactNode
}) {
  return (
    <section
      data-slot="crafting-log-characteristics"
      className={cn(
        "flex min-h-24 flex-col gap-0.5 border-t-2 border-transparent px-1 pt-2 text-[0.9375rem] [border-image:linear-gradient(to_bottom,var(--xiv-rule-dark)_50%,var(--xiv-rule-light)_50%)_1]",
        className
      )}
      {...props}
    >
      <h4 className="font-normal text-xiv-label xiv-outline">{title}</h4>
      <div className="pl-3.5 text-xiv-text xiv-outline">{children}</div>
    </section>
  )
}

/* The right column: the chosen recipe. */
function CraftingLogRecipeDetail({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="crafting-log-recipe-detail"
      className={cn(
        "flex min-h-0 min-w-0 flex-col gap-1 px-1.5 pt-1",
        ruleBefore,
        className
      )}
      {...props}
    />
  )
}

/* The recipe's item in a dark card: icon and name. */
function CraftingLogRecipeHeader({
  className,
  icon,
  children,
  ...props
}: React.ComponentProps<"div"> & { icon?: React.ReactNode }) {
  return (
    <div
      data-slot="crafting-log-recipe-header"
      className={cn(
        "flex h-[3.1875rem] items-center gap-2 rounded-[0.35rem] px-1.5",
        deepSurface,
        deepRimFaint,
        className
      )}
      {...props}
    >
      {hasContent(icon) ? (
        <CraftingLogIcon className="size-10 rounded-[0.35rem]">
          {icon}
        </CraftingLogIcon>
      ) : null}
      <h3 className="truncate text-[0.9375rem] font-normal text-xiv-message xiv-outline">
        {children}
      </h3>
    </div>
  )
}

/* The recipe's numbers: a grey label and its value in pale gold, row by row. */
function CraftingLogStats({ className, ...props }: React.ComponentProps<"dl">) {
  return (
    <dl
      data-slot="crafting-log-stats"
      className={cn(
        "grid grid-cols-[1fr_auto] gap-x-3 text-[0.875rem] leading-4",
        className
      )}
      {...props}
    />
  )
}

function CraftingLogStat({
  className,
  label,
  children,
  ...props
}: React.ComponentProps<"div"> & { label?: React.ReactNode }) {
  return (
    <div
      data-slot="crafting-log-stat"
      className={cn("contents", className)}
      {...props}
    >
      <dt className="truncate text-xiv-label xiv-outline">{label}</dt>
      <dd className="text-right text-[color-mix(in_oklab,var(--xiv-text-strong)_85%,var(--xiv-gold))] tabular-nums xiv-outline">
        {children}
      </dd>
    </div>
  )
}

/*
 * A crystal the recipe uses: the amount, then the crystal tile with the count you carry. The count straddles
 * the tile's dark foot, so it is drawn as HUD text (white, dark outline) in every theme.
 */
function CraftingLogCrystal({
  className,
  amount,
  owned,
  children,
  ...props
}: React.ComponentProps<"div"> & {
  amount: React.ReactNode
  owned?: React.ReactNode
}) {
  return (
    <div
      data-slot="crafting-log-crystal"
      className={cn("flex items-center gap-1", className)}
      {...props}
    >
      <span className={amountText}>{amount}</span>
      <span className="relative">
        <CraftingLogIcon className="size-[2.1875rem] rounded-[0.35rem]">
          {children}
        </CraftingLogIcon>
        {hasContent(owned) ? (
          <span className="absolute inset-x-0 -bottom-1.5 text-center text-[0.875rem] leading-none text-[#f8f8f8] tabular-nums xiv-hud-outline">
            {owned}
          </span>
        ) : null}
      </span>
    </div>
  )
}

/* The NQ and HQ captions over the material rows. */
function CraftingLogMaterials({
  className,
  children,
  ...props
}: React.ComponentProps<"section">) {
  return (
    <section
      data-slot="crafting-log-materials"
      className={cn("flex flex-col", className)}
      {...props}
    >
      <header
        aria-hidden="true"
        className="grid grid-cols-[2.75rem_2.5rem_6.5rem] text-[0.875rem] text-xiv-label"
      >
        <span className="col-start-3 grid w-[5.625rem] grid-cols-2 justify-items-center justify-self-end">
          <span className="xiv-outline">NQ</span>
          <span className="xiv-outline">HQ</span>
        </span>
      </header>
      <ul className="flex flex-col gap-1">{children}</ul>
    </section>
  )
}

type CraftingLogMaterialProps = React.ComponentProps<"li"> & {
  icon?: React.ReactNode
  /* How many the recipe needs. */
  amount?: React.ReactNode
  /* How many you carry, normal and high quality. */
  nq?: React.ReactNode
  hq?: React.ReactNode
}

/*
 * A material: the amount and icon, the NQ and HQ picks (gold boxes) over the counts you carry, a bar,
 * then the name. The name greys out while you carry none. With neither an icon nor a name (absent, null,
 * false, "" alike) it is an empty slot: the bare frame, with no amount, picks or counts. A count left empty
 * reads 0.
 */
function CraftingLogMaterial({
  className,
  icon,
  amount,
  nq,
  hq,
  children,
  ...props
}: CraftingLogMaterialProps) {
  const empty = !hasContent(icon) && !hasContent(children)
  const nqShown = hasContent(nq) ? nq : 0
  const hqShown = hasContent(hq) ? hq : 0
  const missing = Number(nqShown) === 0 && Number(hqShown) === 0
  return (
    <li
      data-slot="crafting-log-material"
      data-empty={empty ? "" : undefined}
      data-missing={!empty && missing ? "" : undefined}
      className={cn(
        "group/material grid h-[2.625rem] grid-cols-[2.75rem_2.5rem_6.5rem_minmax(0,1fr)] items-center",
        className
      )}
      {...props}
    >
      <span className={cn(amountText, "pr-1.5 text-right")}>
        {empty ? null : amount}
      </span>
      <CraftingLogIcon
        className={cn(
          "size-10 rounded-[0.35rem]",
          empty && "bg-black/20 after:hidden"
        )}
      >
        {empty ? null : icon}
      </CraftingLogIcon>
      {empty ? (
        <span className="sr-only">Empty material slot</span>
      ) : (
        <>
          <span className="grid w-[5.625rem] grid-cols-2 justify-items-center gap-y-0.5 justify-self-end pt-0.5">
            <span
              aria-hidden="true"
              className="h-3.5 w-[1.125rem] rounded-[0.25rem] border-2 border-[#c79d4f] bg-black/30"
            />
            <span
              aria-hidden="true"
              className="h-3.5 w-[1.125rem] rounded-[0.25rem] border-2 border-[#c79d4f] bg-black/30"
            />
            <span className={cn("col-span-2 w-full", ruleBelow)} />
            <span className="text-[0.875rem] leading-4 text-xiv-label tabular-nums xiv-outline">
              {nqShown}
            </span>
            <span className="text-[0.875rem] leading-4 text-xiv-label tabular-nums xiv-outline">
              {hqShown}
            </span>
          </span>
          <span className="ml-2 flex h-full min-w-0 items-center gap-1.5 py-1.5">
            <span
              aria-hidden="true"
              className="h-full w-0.5 shrink-0 rounded-full bg-[#777]"
            />
            <span className="line-clamp-2 text-[0.875rem] leading-[0.9375rem] text-xiv-text xiv-outline group-data-[missing]/material:text-xiv-text-dim">
              {children}
            </span>
          </span>
        </>
      )}
    </li>
  )
}

/* The buttons under the panels, right-aligned. */
function CraftingLogFooter({
  className,
  ...props
}: React.ComponentProps<"footer">) {
  return (
    <footer
      data-slot="crafting-log-footer"
      className={cn(
        "flex items-center justify-end gap-2 px-2.5 pt-1 pb-2.5",
        className
      )}
      {...props}
    />
  )
}

/* Synthesize: the gold pill that starts the craft. */
function CraftingLogSynthesize({
  className,
  ...props
}: React.ComponentProps<typeof Button>) {
  return (
    <Button
      className={partClass(
        "h-[1.375rem] min-w-[7.75rem] rounded-full bg-[linear-gradient(to_bottom,#fff1c4,#e8c46a_45%,#b88a2c)] text-[0.9375rem] text-[#2a1c08] shadow-[inset_0_0_0_1px_rgb(255_250_220/60%),0_0_0_1px_rgb(0_0_0/70%),0_0_6px_rgb(255_200_90/45%)] [text-shadow:0_1px_0_rgb(255_255_255/35%)] hover:brightness-110 data-disabled:bg-[linear-gradient(to_bottom,#d8cfb6,#b6a578_45%,#8b7a52)] data-disabled:text-[#2a1c08]/55 data-disabled:not-focus-visible:shadow-[inset_0_0_0_1px_rgb(255_250_220/25%),0_0_0_1px_rgb(0_0_0/70%)]",
        className
      )}
      {...props}
    />
  )
}

/*
 * The Raw Materials List: everything a recipe needs, down to its base materials and crystals.
 * `actions` sit before the close button (CraftingMaterialsListLock). `onClose` wires the close button;
 * while `locked` it stays disabled, as the padlock promises.
 */
function CraftingMaterialsList({
  className,
  title = "Raw Materials List",
  actions,
  onClose,
  locked = false,
  surface = "translucent",
  style,
  children,
  ...props
}: Omit<React.ComponentProps<typeof Window>, "title"> & {
  title?: React.ReactNode
  actions?: React.ReactNode
  onClose?: () => void
  locked?: boolean
  /* translucent (default, as in the reference): dark and see-through. solid: the ordinary window floor. */
  surface?: Surface
}) {
  return (
    <Window
      data-slot="crafting-materials-list"
      data-surface={surface}
      className={cn("w-[28.75rem] shrink-0", forcedFloor, className)}
      style={surfaceStyle(surface, style)}
      {...props}
    >
      <WindowHeader>
        <WindowTitle {...headingProps}>{title}</WindowTitle>
        {actions}
        {onClose ? (
          <WindowClose
            onClick={onClose}
            disabled={locked}
            focusableWhenDisabled
          />
        ) : null}
      </WindowHeader>
      <div className="flex min-h-0 flex-1 flex-col gap-1 px-0.5 pt-1 pb-3">
        {children}
      </div>
    </Window>
  )
}

/*
 * The padlock in the title bar that keeps the window open (grey, #a7a8a7 in the reference): a toggle, gold
 * while locked. Pass children to draw your own glyph; it keeps its "Lock window" name unless you give another.
 */
function CraftingMaterialsListLock({
  className,
  children,
  ...props
}: React.ComponentProps<typeof Toggle>) {
  return (
    <Toggle
      aria-label="Lock window"
      className={partClass(
        cn(
          "grid size-5 place-items-center text-xiv-label outline-none hover:brightness-125 focus-visible:shadow-[0_0_0_1px_var(--ring)] data-pressed:text-xiv-gold forced-colors:data-pressed:border-2 forced-colors:data-pressed:border-[Highlight] data-disabled:pointer-events-none data-disabled:text-xiv-disabled-text data-disabled:data-pressed:text-[color-mix(in_oklab,var(--xiv-gold)_50%,var(--xiv-window-bottom))] forced-colors:data-disabled:text-[GrayText] forced-colors:data-disabled:data-pressed:border-[GrayText] forced-colors:data-disabled:data-pressed:text-[GrayText]",
          forcedFocus
        ),
        className
      )}
      {...props}
    >
      {(state) => {
        const own = typeof children === "function" ? children(state) : children
        return hasContent(own) ? (
          own
        ) : (
          <svg
            viewBox="0 0 14 16"
            aria-hidden="true"
            className="h-4 w-3.5 drop-shadow-[0_1px_1px_var(--xiv-outline)]"
          >
            <path
              d="M3.5 7V4.6a3.5 3.5 0 0 1 6.8-1.2"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
            <rect
              x="1.5"
              y="7"
              width="11"
              height="8"
              rx="1.5"
              fill="currentColor"
            />
            <circle cx="7" cy="10.6" r="1.2" fill="#222" />
          </svg>
        )
      }}
    </Toggle>
  )
}

/* The item being made in a dark card, with the quantity stepper beside it. */
function CraftingMaterialsListItemHeader({
  className,
  icon,
  quantity,
  children,
  ...props
}: React.ComponentProps<"div"> & {
  icon?: React.ReactNode
  quantity?: React.ReactNode
}) {
  return (
    <div
      data-slot="crafting-materials-list-header"
      className={cn("flex items-center gap-1.5", className)}
      {...props}
    >
      <div
        className={cn(
          "flex h-[3.125rem] min-w-0 flex-1 items-center gap-2 rounded-[0.35rem] px-1.5",
          deepSurface,
          deepRim
        )}
      >
        {hasContent(icon) ? (
          <CraftingLogIcon className="size-10 rounded-[0.35rem]">
            {icon}
          </CraftingLogIcon>
        ) : null}
        <span className="truncate text-[0.9375rem] text-xiv-message xiv-outline">
          {children}
        </span>
      </div>
      {quantity}
    </div>
  )
}

/*
 * How many to make: the count, then + and −. `item` names what is being made, so the field and its buttons
 * say so. The field is the input surface and the buttons the button face, both pulled toward the outline
 * colour (#423f3d and #3a3a3a in Dark). Its parts are fixed, so it takes no children.
 */
function CraftingMaterialsListQuantity({
  className,
  item,
  ...props
}: Omit<
  React.ComponentProps<typeof NumberInputPrimitive.NumberInput>,
  "children"
> & {
  item?: string
}) {
  const step = `grid h-4 w-[1.1875rem] place-items-center rounded-[0.15rem] bg-[color-mix(in_srgb,var(--xiv-button-top),var(--xiv-outline)_35%)] text-[color-mix(in_oklab,var(--xiv-button-text)_82%,var(--xiv-button-bottom))] shadow-[inset_0_0_0_1px_rgb(0_0_0/50%)] outline-none hover:brightness-125 focus-visible:shadow-[0_0_0_1px_var(--ring)] data-disabled:pointer-events-none data-disabled:opacity-50 forced-colors:data-disabled:text-[GrayText] forced-colors:data-disabled:opacity-100 [&_svg]:size-2.5 ${forcedFocus}`
  return (
    <NumberInputPrimitive.NumberInput
      className={partClass("mr-px", className)}
      {...props}
    >
      <NumberInputPrimitive.NumberInputGroup
        role="group"
        aria-label={item ? `${item} quantity` : "Quantity"}
        className="flex items-center gap-[0.1875rem]"
      >
        <NumberInputPrimitive.NumberInputControl
          aria-label={item ? `Quantity of ${item}` : "Quantity"}
          className={`h-4 w-7 rounded-[0.15rem] bg-[color-mix(in_srgb,var(--input),var(--xiv-outline)_25%)] pr-1.5 text-right text-[0.875rem] text-xiv-input-text shadow-[inset_0_0_0_1px_rgb(0_0_0/50%)] outline-none focus-visible:shadow-[0_0_0_1px_var(--ring)] data-disabled:cursor-not-allowed data-disabled:opacity-50 forced-colors:data-disabled:text-[GrayText] forced-colors:data-disabled:opacity-100 ${forcedFocus}`}
        />
        <NumberInputPrimitive.NumberInputIncrement
          aria-label={item ? `Increase ${item} quantity` : "Increase quantity"}
          className={step}
        >
          <svg viewBox="0 0 10 10" aria-hidden="true">
            <path d="M5 1v8M1 5h8" stroke="currentColor" strokeWidth="1.6" />
          </svg>
        </NumberInputPrimitive.NumberInputIncrement>
        <NumberInputPrimitive.NumberInputDecrement
          aria-label={item ? `Decrease ${item} quantity` : "Decrease quantity"}
          className={step}
        >
          <svg viewBox="0 0 10 10" aria-hidden="true">
            <path d="M1 5h8" stroke="currentColor" strokeWidth="1.6" />
          </svg>
        </NumberInputPrimitive.NumberInputDecrement>
      </NumberInputPrimitive.NumberInputGroup>
    </NumberInputPrimitive.NumberInput>
  )
}

/* A captioned group of rows: MATERIALS, CRYSTALS, in teal wide capitals. */
function CraftingMaterialsListSection({
  className,
  title,
  children,
  ...props
}: Omit<React.ComponentProps<"section">, "title"> & {
  title: React.ReactNode
}) {
  return (
    <section
      data-slot="crafting-materials-list-section"
      className={cn("flex flex-col", className)}
      {...props}
    >
      <h4 className="-mb-[0.1875rem] pl-1 font-xiv-numeric text-[0.6875rem] leading-3 font-normal tracking-[0.04em] text-xiv-section uppercase xiv-outline">
        {title}
      </h4>
      <ul className="flex flex-col">{children}</ul>
    </section>
  )
}

/* The bag that marks the counts you carry (top) and keep with retainers (bottom). */
function BagGlyph({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 10 10"
      aria-hidden="true"
      className={cn("size-2.5 drop-shadow-[0_1px_1px_#000]", className)}
    >
      <path
        d="M3.4 1h3.2L5.8 3.2c2.4.7 3.7 2.4 3.7 4.2C9.5 9 7.6 9.5 5 9.5S.5 9 .5 7.4c0-1.8 1.3-3.5 3.7-4.2z"
        fill="currentColor"
      />
    </svg>
  )
}

/* The high-quality mark used in counts such as 0/HQ0. */
function HqMark({ className, ...props }: React.ComponentProps<"svg">) {
  return (
    <svg
      viewBox="0 0 10 10"
      role="img"
      aria-label="HQ"
      data-slot="hq-mark"
      className={cn("inline size-2.5 align-[-0.05em]", className)}
      {...props}
    >
      <path
        d="M8.6 3.2A4 4 0 1 0 8.4 7.6M5.2 2.4A2.6 2.6 0 0 1 7.8 5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M4.2 5.2h2.4v2.6"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.3"
      />
    </svg>
  )
}

/* One count pair: normal quality, then "/HQ n" when the item comes in high quality. Plain values, so the spoken counts read the same as the shown ones. */
type Owned = { nq: number | string; hq?: number | string }

/* The counts as words, since the bag icons that mark them are hidden from screen readers. */
const ownedText = (label: string, owned?: Owned) =>
  owned
    ? `${label}: ${String(hasContent(owned.nq) ? owned.nq : 0)}${hasContent(owned.hq) ? `, HQ ${String(owned.hq)}` : ""}.`
    : null

/* Whether every count shown is 0: the counts turn grey, as beside the Cloud Mica in both windows. */
const holdsNone = (carried?: Owned, stored?: Owned) =>
  [carried?.nq, carried?.hq, stored?.nq, stored?.hq]
    .filter((count) => hasContent(count))
    .every((count) => Number(count) === 0)

/* A row: the amount needed, icon and name, then what you carry (top) and what your retainers hold (bottom). The counts dim while you hold none. */
function CraftingMaterialsListItem({
  className,
  icon,
  amount,
  carried,
  stored,
  children,
  ...props
}: React.ComponentProps<"li"> & {
  icon?: React.ReactNode
  amount: React.ReactNode
  carried?: Owned
  stored?: Owned
}) {
  return (
    <li
      data-slot="crafting-materials-list-item"
      data-missing={holdsNone(carried, stored) ? "" : undefined}
      className={cn(
        "group/item grid h-10 grid-cols-[5.9375rem_1.9375rem_minmax(0,1fr)_1rem_2.8125rem_5.3125rem] items-center text-[0.8125rem] leading-4 tabular-nums",
        className
      )}
      {...props}
    >
      <span className={cn(amountText, "pr-[0.1875rem] text-right")}>
        {amount}
      </span>
      <CraftingLogIcon className="size-[1.9375rem] rounded-[0.3rem]">
        {icon}
      </CraftingLogIcon>
      <ClippedName
        className="pl-2 text-[0.84375rem] text-xiv-message xiv-outline"
        revealClassName="left-1 group-hover/item:visible"
      >
        {children}
      </ClippedName>
      <span
        aria-hidden="true"
        className="flex flex-col items-center gap-1.5 text-xiv-label group-data-missing/item:text-xiv-text-dim"
      >
        <BagGlyph />
        <BagGlyph />
      </span>
      <span
        aria-hidden="true"
        className="flex flex-col items-end text-xiv-message xiv-outline group-data-missing/item:text-xiv-text-dim"
      >
        <span className="min-h-4">
          {carried ? (hasContent(carried.nq) ? carried.nq : 0) : null}
        </span>
        <span className="min-h-4">
          {stored ? (hasContent(stored.nq) ? stored.nq : 0) : null}
        </span>
      </span>
      <span
        aria-hidden="true"
        className="flex flex-col pl-1 text-xiv-message xiv-outline group-data-missing/item:text-xiv-text-dim"
      >
        <span className="min-h-4">
          {hasContent(carried?.hq) ? (
            <>
              /<HqMark />
              {carried?.hq}
            </>
          ) : null}
        </span>
        <span className="min-h-4">
          {hasContent(stored?.hq) ? (
            <>
              /<HqMark />
              {stored?.hq}
            </>
          ) : null}
        </span>
      </span>
      <span className="sr-only">
        {ownedText("Carried", carried)} {ownedText("Stored", stored)}
      </span>
    </li>
  )
}

/*
 * The Recipe Tree: the item in a dark card, then every material as a card in a tree that runs to the
 * right, each crafted material followed by its own materials. Compose CraftingRecipeTreeHeader, then
 * CraftingRecipeTreeContent holding CraftingRecipeTreeItem rows, each a CraftingRecipeTreeNode and,
 * for crafted materials, a CraftingRecipeTreeGroup. `onClose` wires the close button; without it the
 * window has none.
 */
function CraftingRecipeTree({
  className,
  title = "Recipe Tree",
  onClose,
  surface = "translucent",
  style,
  children,
  ...props
}: Omit<React.ComponentProps<typeof Window>, "title"> & {
  title?: React.ReactNode
  onClose?: () => void
  /* translucent (default, as in the reference): dark and see-through. solid: the ordinary window floor. */
  surface?: Surface
}) {
  return (
    <Window
      data-slot="crafting-recipe-tree"
      data-surface={surface}
      className={cn("w-[75rem] shrink-0", forcedFloor, className)}
      style={surfaceStyle(surface, style)}
      {...props}
    >
      <WindowHeader>
        <WindowTitle {...headingProps}>{title}</WindowTitle>
        {onClose ? <WindowClose onClick={onClose} /> : null}
      </WindowHeader>
      <div className="flex min-h-0 flex-1 flex-col pt-[0.5625rem] pr-3.5 pl-3.5">
        {children}
      </div>
      {/* The three fine lines along the foot of the window. */}
      <div
        aria-hidden="true"
        className="mx-auto mt-[1.0625rem] mb-4 h-[7px] w-[26.125rem] max-w-full bg-[linear-gradient(to_bottom,var(--xiv-rule-light)_1px,transparent_1px_3px,var(--xiv-rule-light)_3px_4px,transparent_4px_6px,var(--xiv-rule-light)_6px)]"
      />
    </Window>
  )
}

/* The item the tree is for, in a dark card; `actions` sit at the far right. */
function CraftingRecipeTreeHeader({
  className,
  icon,
  actions,
  children,
  ...props
}: React.ComponentProps<"div"> & {
  icon?: React.ReactNode
  actions?: React.ReactNode
}) {
  return (
    <div
      data-slot="crafting-recipe-tree-header"
      className={cn("flex items-center gap-2", className)}
      {...props}
    >
      <div
        className={cn(
          "flex h-[3.1875rem] w-[38.5rem] min-w-0 items-center gap-2 rounded-[0.25rem] px-1",
          deepSurface,
          deepRim
        )}
      >
        {hasContent(icon) ? (
          <CraftingLogIcon className="size-10 rounded-[0.35rem]">
            {icon}
          </CraftingLogIcon>
        ) : null}
        <h3 className="truncate text-[0.9375rem] font-normal text-xiv-message xiv-outline">
          {children}
        </h3>
      </div>
      {hasContent(actions) ? (
        <div className="ml-auto flex items-center gap-1.5">{actions}</div>
      ) : null}
    </div>
  )
}

/*
 * The scrolling tree. `crystals` are the crystals the item itself takes (CraftingRecipeTreeCrystal),
 * shown over the first column. Takes the UI SDK Tree's props, className and style included: give it an
 * aria-label and keep every branch in `expanded` (the game never folds the tree). `viewportClassName`
 * styles the scrolling box around it.
 */
function CraftingRecipeTreeContent({
  className,
  viewportClassName,
  crystals,
  children,
  ...props
}: React.ComponentProps<typeof TreePrimitive.Tree> & {
  crystals?: React.ReactNode
  viewportClassName?: string
}) {
  return (
    <div
      data-slot="crafting-recipe-tree-content"
      className={cn(
        "relative min-h-0 flex-1 xiv-scrollbar overflow-y-auto",
        viewportClassName
      )}
    >
      {hasContent(crystals) ? (
        <CraftingRecipeTreeCrystals className="absolute top-[0.5625rem] left-10">
          {crystals}
        </CraftingRecipeTreeCrystals>
      ) : null}
      <TreePrimitive.Tree
        mode="none"
        expandOnPress={false}
        className={partClass(
          "flex flex-col gap-9 pt-[2.3125rem] pb-3 pl-10 outline-none [&:has(>[data-crystals]:first-child)]:pt-[0.3125rem]",
          className
        )}
        {...props}
      >
        {children}
      </TreePrimitive.Tree>
    </div>
  )
}

/* The grey strip of crystals over a column: what crafting the item to its left takes. */
function CraftingRecipeTreeCrystals({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="crafting-recipe-tree-crystals"
      className={cn(
        "flex h-[1.375rem] w-[15.375rem] items-center rounded-[0.3125rem]",
        stripSurface,
        className
      )}
      {...props}
    />
  )
}

const crystalColors = {
  fire: "#ff5a3c",
  ice: "#45e6ff",
  wind: "#4fe07a",
  earth: "#f5a53a",
  lightning: "#c77dff",
  water: "#4a8dff",
} as const

/* A crystal in a strip: how many, the crystal, then how many you carry. */
function CraftingRecipeTreeCrystal({
  className,
  amount,
  owned,
  element,
  ...props
}: React.ComponentProps<"span"> & {
  amount: React.ReactNode
  owned?: React.ReactNode
  element: keyof typeof crystalColors
}) {
  const name = `${element[0].toUpperCase()}${element.slice(1)} Crystal`
  return (
    <span
      data-slot="crafting-recipe-tree-crystal"
      className={cn(
        "grid w-[6.9375rem] grid-cols-[2.75rem_auto_auto] items-center justify-start gap-x-1.5",
        className
      )}
      {...props}
    >
      <span className={cn(amountText, "text-right text-[0.9375rem]")}>
        {amount}
      </span>
      <svg
        viewBox="0 0 9 14"
        role="img"
        aria-label={name}
        className="h-3.5 w-[0.5625rem] drop-shadow-[0_0_2px_rgb(0_0_0/80%)]"
      >
        <path
          d="M4.5 0.5 8.5 4v6l-4 3.5-4-3.5V4z"
          fill={crystalColors[element]}
        />
        <path d="M4.5 1.5 6.8 4.2v5.6L4.5 12z" fill="#fff" opacity="0.35" />
      </svg>
      <span className="text-[0.875rem] text-xiv-message tabular-nums xiv-outline">
        {owned}
      </span>
    </span>
  )
}

/*
 * One material in the tree: its card (CraftingRecipeTreeNode), then, if it is crafted, a
 * CraftingRecipeTreeGroup of its own materials to the right. `crystals` are the crystals crafting it
 * takes, shown over that group. The connecting lines are drawn here.
 */
function CraftingRecipeTreeItem({
  className,
  crystals,
  children,
  ...props
}: React.ComponentProps<typeof TreePrimitive.TreeItem> & {
  crystals?: React.ReactNode
}) {
  const hasCrystals = hasContent(crystals)
  const strip = hasCrystals ? (
    <CraftingRecipeTreeCrystals className="absolute top-1 left-[18rem]">
      {crystals}
    </CraftingRecipeTreeCrystals>
  ) : null
  return (
    <TreePrimitive.TreeItem
      data-crystals={hasCrystals ? "" : undefined}
      className={partClass(
        cn(
          "relative flex items-start outline-none [--card-top:0px] data-crystals:pt-8 data-crystals:[--card-top:2rem]",
          "[&:focus-visible>[data-slot=tree-label]]:shadow-[0_0_0_1px_var(--ring),0_0_5px_var(--ring)] forced-colors:[&:focus-visible>[data-slot=tree-label]]:outline-2 forced-colors:[&:focus-visible>[data-slot=tree-label]]:outline-offset-1 forced-colors:[&:focus-visible>[data-slot=tree-label]]:outline-[Highlight] forced-colors:[&:focus-visible>[data-slot=tree-label]]:outline-solid",
          /* The tick into the card, from the line running down the gutter (or from the parent's card). */
          "before:pointer-events-none before:absolute before:top-[calc(var(--card-top)+1.6875rem)] before:left-[-1.375rem] before:h-[3px] before:w-[1.375rem] before:bg-(--tree-line)",
          "not-data-[level=1]:first:before:left-[-2.625rem] not-data-[level=1]:first:before:w-[2.625rem]",
          /* The line down the gutter, joining this card to its siblings. */
          "[--tree-line:var(--xiv-inset-edge)] after:pointer-events-none after:absolute after:top-[-0.25rem] after:bottom-0 after:left-[-1.375rem] after:w-[3px] after:bg-(--tree-line)",
          "not-data-[level=1]:first:after:top-[calc(var(--card-top)+1.6875rem)] data-[level=1]:after:top-[-2.25rem]",
          "last:after:bottom-auto last:after:h-[calc(var(--card-top)+2.125rem)] data-[level=1]:last:after:h-[calc(var(--card-top)+4.125rem)]",
          "not-data-[level=1]:first:last:after:hidden",
          /* The lines are backgrounds, which forced colours paint as Canvas: draw them in the text colour there. */
          "forced-colors:before:bg-[CanvasText] forced-colors:before:forced-color-adjust-none forced-colors:after:bg-[CanvasText] forced-colors:after:forced-color-adjust-none"
        ),
        className
      )}
      {...props}
    >
      {typeof children === "function" ? (
        (state) => (
          <>
            {strip}
            {children(state)}
          </>
        )
      ) : (
        <>
          {strip}
          {children}
        </>
      )}
    </TreePrimitive.TreeItem>
  )
}

type CraftingRecipeTreeNodeProps = React.ComponentProps<
  typeof TreePrimitive.TreeItemLabel
> & {
  icon?: React.ReactNode
  /* How many the step above needs. */
  amount?: React.ReactNode
  /* What you carry (top row) and what your retainers hold (bottom row). */
  carried?: Owned
  stored?: Owned
}

/* A material's card: the amount, its icon, the name, then the two counts. They dim while you hold none. */
function CraftingRecipeTreeNode({
  className,
  icon,
  amount,
  carried,
  stored,
  children,
  ...props
}: CraftingRecipeTreeNodeProps) {
  const missing = holdsNone(carried, stored)
  const row = (owned?: Owned) =>
    owned ? (
      <span className="grid grid-cols-[0.8125rem_2rem_auto] items-center pl-0.5">
        <BagGlyph className="drop-shadow-none" />
        <span className="text-right">
          {hasContent(owned.nq) ? owned.nq : 0}
        </span>
        <span>
          {hasContent(owned.hq) ? (
            <>
              /<HqMark />
              {owned.hq}
            </>
          ) : null}
        </span>
      </span>
    ) : null
  return (
    <TreePrimitive.TreeItemLabel
      data-missing={missing ? "" : undefined}
      className={partClass(
        cn(
          "group/node relative grid h-[3.75rem] w-[15.375rem] shrink-0 cursor-default grid-cols-[2.75rem_2.625rem_minmax(0,1fr)] items-center gap-x-1 rounded-[0.3125rem] pr-1.5",
          /* Disabled, what the card holds fades, not the card: the item still takes focus, and the ring is the card's. */
          "data-disabled:text-xiv-disabled-text forced-colors:data-disabled:text-[GrayText] forced-colors:data-disabled:[&_*]:text-[GrayText]",
          cardSurface
        ),
        className
      )}
      {...props}
    >
      {(state) => (
        <>
          <span
            className={cn(
              amountText,
              "text-right text-[0.9375rem] group-data-disabled/node:opacity-45 forced-colors:group-data-disabled/node:opacity-100"
            )}
          >
            {amount}
          </span>
          <CraftingLogIcon className="size-[2.625rem] rounded-[0.35rem] group-data-disabled/node:opacity-45 group-data-disabled/node:saturate-0 forced-colors:group-data-disabled/node:opacity-100">
            {icon}
          </CraftingLogIcon>
          <span className="flex min-w-0 flex-col text-[0.8125rem] leading-4 tabular-nums">
            <ClippedName
              className="text-[0.84375rem] text-xiv-message xiv-outline group-data-disabled/node:text-xiv-disabled-text group-data-disabled/node:[text-shadow:none]"
              revealClassName="group-hover/node:visible [:focus-visible>[data-slot=tree-label]_&]:visible"
            >
              {typeof children === "function" ? children(state) : children}
            </ClippedName>
            <span
              aria-hidden="true"
              className="flex flex-col text-xiv-message xiv-outline group-data-[missing]/node:text-xiv-text-dim group-data-disabled/node:text-xiv-disabled-text! group-data-disabled/node:[text-shadow:none]"
            >
              {row(carried)}
              {row(stored)}
            </span>
            <span className="sr-only">
              {ownedText("Carried", carried)} {ownedText("Stored", stored)}
            </span>
          </span>
        </>
      )}
    </TreePrimitive.TreeItemLabel>
  )
}

/* A crafted material's own materials, in the next column. */
function CraftingRecipeTreeGroup({
  className,
  ...props
}: React.ComponentProps<typeof TreePrimitive.TreeGroup>) {
  return (
    <TreePrimitive.TreeGroup
      className={partClass(
        "ml-[2.625rem] flex flex-col gap-1 [&:has(>[data-crystals]:first-child)]:-mt-8",
        className
      )}
      {...props}
    />
  )
}

/* The Filter Conditions popup: a gold-rimmed panel with no title bar, checkboxes, then Apply and Cancel. */
function CraftingFilter({ className, ...props }: React.ComponentProps<"form">) {
  return (
    <form
      data-slot="crafting-filter"
      className={cn(
        "xiv-window flex w-[27.25rem] max-w-full flex-col px-[1.4375rem] pt-[1.75rem] pb-4",
        className
      )}
      onSubmit={(event) => {
        if (!props.action) event.preventDefault()
      }}
      {...props}
    />
  )
}

/* The grey label at the top of the popup. */
function CraftingFilterTitle({
  className,
  ...props
}: React.ComponentProps<"h2">) {
  return (
    <h2
      data-slot="crafting-filter-title"
      className={cn(
        "text-[0.9375rem] leading-5 font-normal tracking-[0.02em] text-xiv-label xiv-outline",
        className
      )}
      {...props}
    />
  )
}

function CraftingFilterOptions({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="crafting-filter-options"
      className={cn("mt-[1.25rem] flex flex-col gap-3", className)}
      {...props}
    />
  )
}

/*
 * A filter checkbox with its label. `indent` nests it under the option above. `className` styles the label;
 * `checkboxClassName` (a string or a function of the checkbox's state) styles the box.
 */
function CraftingFilterOption({
  className,
  checkboxClassName,
  indent = false,
  children,
  ...props
}: Omit<React.ComponentProps<typeof Checkbox>, "children" | "className"> & {
  className?: string
  checkboxClassName?: React.ComponentProps<typeof Checkbox>["className"]
  indent?: boolean
  children?: React.ReactNode
}) {
  return (
    <label
      data-slot="crafting-filter-option"
      className={cn(
        "flex h-5 w-fit cursor-default items-center gap-2 text-[0.9375rem] tracking-[0.02em] text-xiv-text xiv-outline has-data-disabled:text-xiv-disabled-text has-data-disabled:[text-shadow:none] forced-colors:has-data-disabled:text-[GrayText]",
        indent && "ml-5",
        className
      )}
    >
      <Checkbox className={partClass("size-3", checkboxClassName)} {...props} />
      {children}
    </label>
  )
}

/* Apply and Cancel, side by side. */
function CraftingFilterFooter({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="crafting-filter-footer"
      className={cn(
        "mt-[1.5rem] flex items-center justify-center gap-[3.375rem] [&>*]:h-[1.3125rem] [&>*]:w-[8.85rem]",
        className
      )}
      {...props}
    />
  )
}

export {
  CraftedMark,
  CraftingFilter,
  CraftingFilterFooter,
  CraftingFilterOption,
  CraftingFilterOptions,
  CraftingFilterTitle,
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
  CraftingLogIcon,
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
  CraftingRecipeTreeCrystals,
  CraftingRecipeTreeGroup,
  CraftingRecipeTreeHeader,
  CraftingRecipeTreeItem,
  CraftingRecipeTreeNode,
  HqMark,
}
