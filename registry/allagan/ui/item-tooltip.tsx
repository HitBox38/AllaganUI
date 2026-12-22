"use client"

import * as React from "react"
import * as TooltipPrimitive from "@ui-sdk/react/tooltip"
import { cn } from "cn"

import { Window, WindowHeader, WindowTitle } from "@/registry/allagan/ui/window"

/* UI SDK takes className as a string or as a function of the part's state; keep both. */
function withBase<State>(
  base: string,
  className: string | ((state: State) => string | undefined) | undefined
): string | ((state: State) => string) {
  return typeof className === "function"
    ? (state) => cn(base, className(state))
    : cn(base, className)
}

/* Whether a node renders anything: false, null, "" and empty arrays don't; 0 does. */
function hasContent(node: React.ReactNode) {
  return React.Children.toArray(node).some((child) => child !== "")
}

/* Body text in tooltips is near white in the dark themes and the theme's ink in the light ones. */
const brightText = "text-xiv-message"

/* The card's face is a gradient, which forced colours drop: there it gets an opaque Canvas face and an edge, so it never lets what's under it show through. */
const surfaceClassName =
  "relative isolate flex w-[26rem] max-w-full flex-col gap-1 rounded-[0.5rem] bg-[linear-gradient(to_bottom,var(--xiv-window-top),var(--xiv-window-bottom)_5rem)] px-(--item-pad) pt-3 pb-3.5 [--item-pad:0.75rem] text-[0.9375rem] shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--xiv-text)_24%,transparent),0_0_0_1px_rgb(0_0_0/80%),0_6px_18px_rgb(0_0_0/55%)] forced-colors:border forced-colors:border-[CanvasText] forced-colors:bg-[Canvas]"

function ItemTooltip({
  delay = 150,
  ...props
}: React.ComponentProps<typeof TooltipPrimitive.Tooltip>) {
  return <TooltipPrimitive.Tooltip delay={delay} {...props} />
}

function ItemTooltipTrigger(
  props: React.ComponentProps<typeof TooltipPrimitive.TooltipTrigger>
) {
  return <TooltipPrimitive.TooltipTrigger {...props} />
}

/* The popup the game opens beside an item: everything an item tooltip shows, on a dark rounded card. */
function ItemTooltipContent({
  className,
  side = "right",
  align = "start",
  sideOffset = 6,
  ...props
}: React.ComponentProps<typeof TooltipPrimitive.TooltipContent>) {
  return (
    <TooltipPrimitive.TooltipContent
      side={side}
      align={align}
      sideOffset={sideOffset}
      className={withBase(
        cn(surfaceClassName, "origin-(--transform-origin) xiv-motion-popup"),
        className
      )}
      {...props}
    />
  )
}

/* The same card without a trigger, to place an item's details inline. */
function ItemTooltipCard({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="item-tooltip-card"
      className={cn(surfaceClassName, className)}
      {...props}
    />
  )
}

function ItemTooltipHeader({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="item-tooltip-header"
      className={cn(
        "grid grid-cols-[auto_1fr] items-center gap-x-3.5 gap-y-1",
        className
      )}
      {...props}
    />
  )
}

type ItemTooltipIconProps = React.ComponentProps<"span"> & {
  /* Colors of the item's two dye channels, drawn as bars down the icon's left edge. */
  dyes?: [string, string]
  /* A small mark over the icon's corner, like the orange check on an obtained collectible. */
  badge?: React.ReactNode
}

function ItemTooltipIcon({
  className,
  dyes,
  badge,
  children,
  ...props
}: ItemTooltipIconProps) {
  return (
    <span
      data-slot="item-tooltip-icon"
      className={cn(
        "relative flex shrink-0 items-stretch gap-[3px]",
        className
      )}
      {...props}
    >
      {dyes ? (
        <span aria-hidden="true" className="flex gap-px py-px">
          {dyes.map((color, index) => (
            <span
              key={index}
              className="w-[3px] rounded-[1px] shadow-[0_0_0_1px_rgb(0_0_0/70%)]"
              style={{ background: color }}
            />
          ))}
        </span>
      ) : null}
      <span className="relative isolate inline-grid size-[2.75rem] place-items-center overflow-hidden rounded-[0.4rem] border border-black/85 bg-[#1b1b1b] shadow-[0_1px_2px_rgb(0_0_0/70%)] [&>img]:size-full [&>img]:object-cover">
        {children}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[inherit] bg-[linear-gradient(to_bottom,rgb(255_255_255/30%),transparent_38%,transparent_70%,rgb(0_0_0/30%))] shadow-[inset_0_0_0_1px_rgb(255_255_255/18%)]"
        />
      </span>
      {hasContent(badge) ? (
        <span className="absolute -right-1 -bottom-1 grid size-5 place-items-center">
          {badge}
        </span>
      ) : null}
    </span>
  )
}

/* The orange check the game draws over a collectible you already own. */
function ItemTooltipObtainedBadge({
  className,
  ...props
}: React.ComponentProps<"svg">) {
  return (
    <svg
      viewBox="0 0 16 16"
      aria-hidden="true"
      data-slot="item-tooltip-obtained-badge"
      className={cn("size-4", className)}
      {...props}
    >
      <rect
        x="1"
        y="1"
        width="14"
        height="14"
        rx="3"
        fill="#5a5a5a"
        stroke="#1a1a1a"
      />
      <path
        d="M4 8.2 7 11 12.2 4.8"
        fill="none"
        stroke="#2a1200"
        strokeWidth="3.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M4 8.2 7 11 12.2 4.8"
        fill="none"
        stroke="#ffad1f"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function ItemTooltipName({ className, ...props }: React.ComponentProps<"h3">) {
  return (
    <h3
      data-slot="item-tooltip-name"
      className={cn(
        "text-[1.03125rem] leading-tight font-normal tracking-[0.01em] xiv-outline",
        brightText,
        className
      )}
      {...props}
    />
  )
}

/* The line under the icon: the item's category, with the stack count at the right. */
function ItemTooltipCategory({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="item-tooltip-category"
      className={cn(
        "col-span-full flex items-baseline justify-between gap-3 text-[0.78125rem] tracking-[-0.01em] xiv-outline",
        brightText,
        className
      )}
      {...props}
    />
  )
}

/*
 * The swirl that marks a high-quality item, as "(Total: 1 / ✿0)" draws it in
 * neon-item-tooltip-compare-uiguide-01: a heavy arc from the top right round the left side to the foot,
 * and an inner arm that leaves the left side at mid height, runs right and hooks down. It is 12 by 14 px
 * there beside 12px digits, 1.17 times their cap height: its top on the cap line, its foot a pixel
 * below the baseline.
 * Decorative by default; pass `label` ("HQ") where nothing else says it.
 */
function HighQualityIcon({
  className,
  label,
  ...props
}: React.ComponentProps<"svg"> & { label?: string }) {
  return (
    <svg
      viewBox="0 0 12 14"
      data-slot="high-quality-icon"
      {...(label
        ? { role: "img", "aria-label": label }
        : { "aria-hidden": true })}
      className={cn(
        "inline-block h-[0.82em] w-[0.7em] align-[-0.08em]",
        className
      )}
      {...props}
    >
      <path
        d="M10.1 2.4C8.8 1 6.6.5 4.7 1.4 2.6 2.4 1.6 4.8 1.9 7.4c.3 2.6 1.6 4.3 3.5 5.1"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <path
        d="M2.4 8.3C4 6.9 6.5 6.4 8.4 7.2c1.3.6 1.9 1.8 1.9 3.4"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    </svg>
  )
}

/*
 * The gil sign that follows every price, measured from "416" in neon-item-tooltip-compare-uiguide-01
 * (11px digits) and "555" in neon-market-board-listings-uiguide-02 (13px digits): as tall as the digits'
 * cap height, its top bar about a quarter of that below their top and its stem as far below the
 * baseline; a tall bowl closed on the right, a bar across the stem at its middle, and about 0.6 of the
 * cap height wide. Sized in em from the text's cap height (0.705em in Mulish).
 */
function GilIcon({ className, ...props }: React.ComponentProps<"svg">) {
  return (
    <svg
      viewBox="0 0 12.4 20"
      aria-hidden="true"
      data-slot="gil-icon"
      className={cn(
        "ml-[0.06em] inline-block h-[0.705em] w-[0.437em] align-[-0.141em]",
        className
      )}
      {...props}
    >
      <path
        d="M1.5 1.8h6.1a3 3 0 0 1 3 3V11a3 3 0 0 1-3 3h-4M3.6 7.8v10.8M1.4 7.8h7.2"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function ItemTooltipStats({ className, ...props }: React.ComponentProps<"dl">) {
  return (
    <dl
      data-slot="item-tooltip-stats"
      className={cn("grid grid-cols-3 gap-x-1.5", className)}
      {...props}
    />
  )
}

type ItemTooltipStatProps = Omit<React.ComponentProps<"div">, "children"> & {
  label: React.ReactNode
  value: React.ReactNode
  /* A change against the equipped item, like "+2". Green when it's an upgrade. */
  delta?: React.ReactNode
  /* Whether the delta is a loss: red instead of green. */
  worse?: boolean
}

function ItemTooltipStat({
  className,
  label,
  value,
  delta,
  worse = false,
  ...props
}: ItemTooltipStatProps) {
  return (
    <div
      data-slot="item-tooltip-stat"
      className={cn("flex flex-col items-end", className)}
      {...props}
    >
      <dt className="text-[0.90625rem] leading-tight text-[color-mix(in_oklab,var(--xiv-heading)_30%,var(--xiv-label))] xiv-outline">
        {label}
      </dt>
      <dd
        className={cn(
          "relative z-10 -mt-0.5 pr-1 font-xiv-title text-[1.625rem] leading-none tracking-[-0.01em] tabular-nums xiv-outline",
          brightText
        )}
      >
        {value}
        {hasContent(delta) ? (
          <span
            data-worse={worse ? "" : undefined}
            className="text-xiv-positive data-[worse]:text-xiv-negative"
          >
            ({delta})
          </span>
        ) : null}
      </dd>
      <span
        aria-hidden="true"
        className="-mt-1 h-2 w-full rounded-full bg-[color-mix(in_oklab,var(--xiv-window-bottom),white_11%)] shadow-[0_1px_0_rgb(0_0_0/35%)]"
      />
    </div>
  )
}

/*
 * The band across the card: ITEM LEVEL in wide capitals. It is the theme's sunken well pushed toward
 * the outline colour, so it is near black in Dark (#1b1b1b against the reference's #1d1d1d) and a tan
 * strip on the light themes. The text is the message colour taken toward black: light grey in Dark
 * (#c2c2c2 against #c5c5c5) and a darker brown on the light themes, readable on the band in every theme.
 */
function ItemTooltipItemLevel({
  className,
  children,
  ...props
}: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="item-tooltip-item-level"
      className={cn(
        "-mx-(--item-pad) bg-[color-mix(in_oklab,var(--xiv-inset-from)_80%,var(--xiv-outline))] px-(--item-pad) pt-px pb-[2px] font-xiv-numeric text-[0.875rem] leading-[0.875rem] tracking-[0.06em] text-[color-mix(in_oklab,var(--xiv-message)_83%,black)] uppercase xiv-outline",
        className
      )}
      {...props}
    >
      Item Level {children}
    </p>
  )
}

/* Classes and level that can equip it: green when you meet them, red (and read out) when you don't. */
function ItemTooltipRequirement({
  className,
  unmet = false,
  children,
  ...props
}: React.ComponentProps<"p"> & { unmet?: boolean }) {
  return (
    <p
      data-slot="item-tooltip-requirement"
      data-unmet={unmet ? "" : undefined}
      className={cn(
        "text-[0.9375rem] leading-[1.2rem] text-xiv-positive xiv-outline data-[unmet]:text-xiv-negative",
        className
      )}
      {...props}
    >
      {children}
      {unmet ? <span className="sr-only"> (not met)</span> : null}
    </p>
  )
}

function ItemTooltipSection({
  className,
  ...props
}: React.ComponentProps<"section">) {
  return (
    <section
      data-slot="item-tooltip-section"
      className={cn("flex flex-col", className)}
      {...props}
    />
  )
}

/* A dim grey heading over the etched rule: Bonuses, Materia, Crafting & Repairs (#8d8d8d to #a0a0a0 in the reference, so the theme's dim text). */
function ItemTooltipSectionTitle({
  className,
  ...props
}: React.ComponentProps<"h4">) {
  return (
    <h4
      data-slot="item-tooltip-section-title"
      className={cn(
        "border-b-2 border-b-transparent text-[0.9375rem] leading-4 font-normal text-xiv-text-dim [border-image:linear-gradient(to_bottom,var(--xiv-rule-dark)_50%,var(--xiv-rule-light)_50%)_1] xiv-outline",
        className
      )}
      {...props}
    />
  )
}

function ItemTooltipBonuses({
  className,
  ...props
}: React.ComponentProps<"ul">) {
  return (
    <ul
      data-slot="item-tooltip-bonuses"
      className={cn("grid grid-cols-2 gap-x-4 px-1.5", className)}
      {...props}
    />
  )
}

function ItemTooltipBonus({ className, ...props }: React.ComponentProps<"li">) {
  return (
    <li
      data-slot="item-tooltip-bonus"
      className={cn(
        "text-[0.9375rem] leading-[1.125rem] xiv-outline even:text-right",
        brightText,
        className
      )}
      {...props}
    />
  )
}

function ItemTooltipMateria({
  className,
  ...props
}: React.ComponentProps<"ul">) {
  return (
    <ul
      data-slot="item-tooltip-materia"
      className={cn("flex flex-col gap-0.5 pt-1", className)}
      {...props}
    />
  )
}

/* A materia socket: an empty green ring, or the melded materia's color and name. */
function ItemTooltipMateriaSlot({
  className,
  color,
  children,
  ...props
}: React.ComponentProps<"li"> & { color?: string }) {
  return (
    <li
      data-slot="item-tooltip-materia-slot"
      data-empty={color ? undefined : ""}
      className={cn(
        "flex items-center gap-2 text-[0.9375rem] xiv-outline",
        brightText,
        className
      )}
      {...props}
    >
      <span
        aria-hidden="true"
        className="size-[1.1rem] shrink-0 rounded-full border-2 border-[#5fb02a] shadow-[0_0_0_1px_rgb(0_0_0/70%),inset_0_0_0_1px_rgb(0_0_0/60%)]"
        style={
          color
            ? {
                background: `radial-gradient(circle at 40% 35%, white, ${color} 55%, black)`,
              }
            : undefined
        }
      />
      {children}
    </li>
  )
}

function ItemTooltipDescription({
  className,
  ...props
}: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="item-tooltip-description"
      className={cn(
        "text-[0.9375rem] leading-4 xiv-outline [&_em]:italic",
        brightText,
        className
      )}
      {...props}
    />
  )
}

/* The closing block under a rule: extract, project and desynthesis flags, prices. */
function ItemTooltipDetails({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="item-tooltip-details"
      className={cn(
        "flex flex-col border-t-2 border-t-transparent pt-0.5 text-[0.9375rem] leading-[1.1rem] [border-image:linear-gradient(to_bottom,var(--xiv-rule-dark)_50%,var(--xiv-rule-light)_50%)_1] xiv-outline",
        brightText,
        "[&>*]:px-1.5",
        className
      )}
      {...props}
    />
  )
}

/* The signature of whoever crafted it. */
function ItemTooltipCrafter({
  className,
  ...props
}: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="item-tooltip-crafter"
      className={cn(
        "px-0.5 text-[0.9375rem] text-[color-mix(in_oklab,var(--xiv-heading)_30%,var(--xiv-label))] xiv-outline",
        className
      )}
      {...props}
    />
  )
}

/* Item Comparison: the window that sets the equipped item beside the one you picked. It closes from its footer, so the title bar has no cross. A fixed-size window: on a narrow screen it keeps its width and the page scrolls. */
function ItemComparison({
  className,
  title = "Item Comparison",
  children,
  ...props
}: React.ComponentProps<typeof Window>) {
  return (
    <Window
      data-slot="item-comparison"
      className={cn("w-[54.5rem] shrink-0", className)}
      {...props}
    >
      <WindowHeader>
        <WindowTitle>{title}</WindowTitle>
      </WindowHeader>
      {children}
    </Window>
  )
}

function ItemComparisonPanes({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="item-comparison-panes"
      className={cn(
        "grid grid-cols-[1fr_2.25rem_1fr] items-stretch px-0.5",
        className
      )}
      {...props}
    />
  )
}

/* One side of the comparison: a bevelled caption bar ("Slot: Main Hand", "Selected Item") over the item's details. */
function ItemComparisonPane({
  className,
  label,
  children,
  ...props
}: React.ComponentProps<"section"> & { label: React.ReactNode }) {
  return (
    <section
      data-slot="item-comparison-pane"
      className={cn("flex min-w-0 flex-col", className)}
      {...props}
    >
      <p className="rounded-t-[0.2rem] bg-[linear-gradient(to_bottom,color-mix(in_oklab,var(--xiv-window-bottom),white_9%),color-mix(in_oklab,var(--xiv-window-bottom),white_5%))] px-2 text-right text-[0.9375rem] leading-[1.125rem] tracking-[0.02em] text-xiv-label shadow-[inset_0_1px_0_rgb(255_255_255/8%),0_1px_0_rgb(0_0_0/45%)] xiv-outline">
        {label}
      </p>
      <div className="flex flex-1 flex-col gap-1 px-(--item-pad) pt-2.5 [--item-pad:0.5rem]">
        {children}
      </div>
    </section>
  )
}

/* The glowing double chevron between the two panes, white with an amber halo, on its dark strip. */
function ItemComparisonArrow({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      aria-hidden="true"
      data-slot="item-comparison-arrow"
      className={cn("mx-0.5 grid place-items-center bg-black/25", className)}
      {...props}
    >
      <svg
        viewBox="0 0 24 44"
        className="h-11 w-6 overflow-visible drop-shadow-[0_0_3px_rgb(168_110_30/90%)]"
      >
        <path
          d="M4 1 11 22 4 43M12 1 19 22 12 43"
          fill="none"
          stroke="#a8772a"
          strokeWidth="8.5"
          strokeLinejoin="bevel"
        />
        <path
          d="M4 1 11 22 4 43M12 1 19 22 12 43"
          fill="none"
          stroke="#fffdf4"
          strokeWidth="3.8"
          strokeLinejoin="bevel"
        />
      </svg>
    </div>
  )
}

/*
 * The window's foot: an etched rule, then the Close button, with the key hint riding the rule at the
 * right. It is a three-column grid with Close in the middle column. Where the foot is wide enough
 * (48rem), the hint takes the right column, so the two can never overlap: the hint keeps up to
 * 3.125rem from the right edge, gives that space up first as the foot narrows, and past that runs
 * off to the right rather than over Close. Narrower, the hint takes its own row above the button.
 */
function ItemComparisonFooter({
  className,
  ...props
}: React.ComponentProps<"footer">) {
  return (
    <footer
      data-slot="item-comparison-footer"
      className={cn(
        "@container/item-footer mx-2 mt-1 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-y-1.5 border-t-2 border-t-transparent pt-1.5 pb-2.5 [border-image:linear-gradient(to_bottom,var(--xiv-rule-dark)_50%,var(--xiv-rule-light)_50%)_1]",
        "[&>*]:col-start-2 [&>[data-slot=item-comparison-hint]]:col-span-full [&>[data-slot=item-comparison-hint]]:row-start-1",
        /* Wide: one row. The hint rides the rule, its top on the rule's outer edge (the 6px padding and 2px rule above it), lifted half its height. */
        "@min-[48rem]/item-footer:[&_[data-hint-gap]]:block @min-[48rem]/item-footer:[&>*]:row-start-1 @min-[48rem]/item-footer:[&>[data-slot=item-comparison-hint]]:col-span-1 @min-[48rem]/item-footer:[&>[data-slot=item-comparison-hint]]:col-start-3 @min-[48rem]/item-footer:[&>[data-slot=item-comparison-hint]]:-mt-2 @min-[48rem]/item-footer:[&>[data-slot=item-comparison-hint]]:-translate-y-1/2 @min-[48rem]/item-footer:[&>[data-slot=item-comparison-hint]]:[justify-content:safe_flex-end] @min-[48rem]/item-footer:[&>[data-slot=item-comparison-hint]]:self-start",
        className
      )}
      {...props}
    />
  )
}

/* A key and what it does, glowing gold over the window's bottom edge. */
function ItemComparisonHint({
  className,
  keys,
  children,
  ...props
}: React.ComponentProps<"p"> & { keys: React.ReactNode }) {
  return (
    <p
      data-slot="item-comparison-hint"
      className={cn("flex min-w-0 justify-center", className)}
      {...props}
    >
      <span className="flex shrink-0 items-baseline gap-2 rounded-full bg-black/85 px-2.5 font-xiv-body text-[0.875rem] leading-[1.35rem] font-bold tracking-[0.01em] whitespace-nowrap text-[#f4eedc] shadow-[0_0_4px_3px_rgb(0_0_0/70%)] [text-shadow:0_0_1px_#000,0_0_2px_#000,0_0_6px_rgb(230_170_60/85%),0_0_10px_rgb(230_170_60/45%)]">
        <kbd className="font-[inherit]">{keys}</kbd>
        <span>{children}</span>
      </span>
      {/* The gap to the right edge, given up first when the column narrows. */}
      <span
        aria-hidden="true"
        data-hint-gap=""
        className="hidden w-[3.125rem] min-w-0 shrink"
      />
    </p>
  )
}

export {
  GilIcon,
  HighQualityIcon,
  ItemComparison,
  ItemComparisonArrow,
  ItemComparisonFooter,
  ItemComparisonHint,
  ItemComparisonPane,
  ItemComparisonPanes,
  ItemTooltip,
  ItemTooltipBonus,
  ItemTooltipBonuses,
  ItemTooltipCard,
  ItemTooltipCategory,
  ItemTooltipContent,
  ItemTooltipCrafter,
  ItemTooltipDescription,
  ItemTooltipDetails,
  ItemTooltipHeader,
  ItemTooltipIcon,
  ItemTooltipItemLevel,
  ItemTooltipMateria,
  ItemTooltipMateriaSlot,
  ItemTooltipName,
  ItemTooltipObtainedBadge,
  ItemTooltipRequirement,
  ItemTooltipSection,
  ItemTooltipSectionTitle,
  ItemTooltipStat,
  ItemTooltipStats,
  ItemTooltipTrigger,
}
