"use client"

import * as React from "react"
import { MeterLabel } from "@ui-sdk/react/meter"
import { cn } from "cn"

import { Gauge } from "@/registry/allagan/ui/gauge"

/* UI SDK takes className as a string or as a function of the part's state; keep both. */
function withBase<State>(
  base: string,
  className: string | ((state: State) => string | undefined) | undefined
): string | ((state: State) => string) {
  return typeof className === "function"
    ? (state) => cn(base, className(state))
    : cn(base, className)
}

/*
 * Where the player stands on each enemy's enmity table, shown by the gem at
 * the start of the row: a rounded square at the top of the table, an orb
 * below it, colored by rank.
 */
const ENMITY_RANKS = {
  1: { label: "Top enmity", color: "var(--xiv-enmity-1)" },
  2: { label: "High enmity", color: "var(--xiv-enmity-2)" },
  3: { label: "Medium enmity", color: "var(--xiv-enmity-3)" },
  4: { label: "Low enmity", color: "var(--xiv-enmity-4)" },
} as const

type EnmityRank = keyof typeof ENMITY_RANKS

/* A rank outside 1 to 4 reads as 4, the bottom of the table. */
function toRank(rank: unknown): EnmityRank {
  return rank === 1 || rank === 2 || rank === 3 ? rank : 4
}

/*
 * Whether a label has anything to draw, decided once for its box and its
 * text: null, undefined, booleans, "" and arrays of those are empty; 0 is
 * not.
 */
function hasContent(node: React.ReactNode) {
  return React.Children.toArray(node).some((child) => child !== "")
}

const EnemyRankContext = React.createContext<EnmityRank>(4)

/* The Enemy List: every enemy you're engaged with, one compact row each. */
function EnemyList({ className, ...props }: React.ComponentProps<"ol">) {
  return (
    <ol
      data-slot="enemy-list"
      className={cn("flex w-fit flex-col font-xiv-body select-none", className)}
      {...props}
    />
  )
}

type EnemyListItemProps = React.ComponentProps<"li"> & {
  /* Your place on this enemy's enmity table, 1 to 4 (4 for anything lower). */
  rank?: EnmityRank
  /* Your current target: a rimmed olive plate lights behind the row. */
  targeted?: boolean
  /* Read after a targeted row's content, for screen readers. */
  targetedLabel?: string
}

/*
 * One enemy: the enmity orb, the boxed letter and name on top, the HP bar
 * beneath, and the cast bar beside it while the enemy is casting. The
 * targeted row is the list's current item (`aria-current="true"`) and ends
 * with a hidden "Current target", so moving the target changes what that
 * one row reads; the enmity gem keeps its own label.
 */
function EnemyListItem({
  rank: rankProp = 4,
  targeted = false,
  targetedLabel = "Current target",
  className,
  children,
  ...props
}: EnemyListItemProps) {
  const rank = toRank(rankProp)
  return (
    <EnemyRankContext.Provider value={rank}>
      <li
        data-slot="enemy-list-item"
        data-rank={rank}
        data-targeted={targeted ? "" : undefined}
        aria-current={targeted ? "true" : undefined}
        className={cn(
          "relative isolate grid h-[1.9375rem] w-[13rem] grid-cols-[1.1875rem_minmax(0,1fr)] grid-rows-[0.9375rem_0.5rem] content-start pt-0.5 pl-px",
          className
        )}
        {...props}
      >
        {targeted ? (
          // Sampled on the Scylla row: a 1px champagne rim (#c4bb8e) along
          // the top, left and bottom, an olive plate (#8d8058) shaded brown
          // toward both edges (#735532), solid for the first 99px of its 30px
          // height and gone by 171px, rim and all.
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 bottom-px -z-10 rounded-[0.25rem] bg-[linear-gradient(to_bottom,rgb(80_40_0/30%),rgb(80_40_0/10%)_25%,transparent_45%,transparent_55%,rgb(80_40_0/10%)_75%,rgb(80_40_0/30%)),linear-gradient(to_right,#837a52,#8d8058_12%)] [mask-image:linear-gradient(to_right,black_48%,rgb(0_0_0/45%)_66%,transparent_82%)] shadow-[inset_0_0_0_1px_#c4bb8e] motion-safe:animate-[xiv-fade-in_150ms_ease-out] forced-colors:border-2 forced-colors:border-[Highlight] forced-colors:[mask-image:none]"
          />
        ) : null}
        {children}
        {targeted ? <span className="sr-only">, {targetedLabel}</span> : null}
      </li>
    </EnemyRankContext.Provider>
  )
}

/*
 * The glossy gem at the start of the row: square for top enmity, round below.
 * The square, sampled on the focus-target crop's Striking Dummies: a cream
 * band across the top (#fffff7 to #fffbd0, 2.5 of 18 rows), a deeper shade
 * under it (#c85021 to #d95b2c), the hue at the middle (#ff9b51), a hotter
 * band low down (#ff6032) and light peach toward every edge (#ffd294,
 * #ffc29c), in a 1px dark brown rim (#6e330a).
 */
function EnemyListEnmity({
  className,
  style,
  ...props
}: React.ComponentProps<"span">) {
  const rank = React.useContext(EnemyRankContext)
  const { label, color } = ENMITY_RANKS[rank]
  return (
    <span
      data-slot="enemy-list-enmity"
      data-rank={rank}
      role="img"
      aria-label={label}
      className={cn(
        "col-start-1 row-start-1 size-3.5 self-center justify-self-center rounded-full data-[rank='1']:size-[1.0625rem] data-[rank='1']:rounded-[0.25rem]",
        // Forced colours drop the gloss: the gem keeps its shape, square or round.
        "forced-colors:bg-[CanvasText]",
        "bg-[radial-gradient(circle_at_50%_26%,rgb(255_255_255/60%),transparent_42%),radial-gradient(circle_at_50%_62%,var(--enmity),color-mix(in_oklab,var(--enmity)_62%,black))]",
        "shadow-[0_0_0_1px_color-mix(in_oklab,var(--enmity)_35%,black),0_0_2px_1px_rgb(0_0_0/55%)]",
        "data-[rank='1']:bg-[linear-gradient(to_bottom,#fffff4,rgb(255_251_215/90%)_11%,transparent_21%),radial-gradient(ellipse_at_50%_52%,transparent_42%,color-mix(in_oklab,var(--enmity)_30%,#ffe6b4)_100%),linear-gradient(to_bottom,color-mix(in_oklab,var(--enmity)_70%,#8a2000)_22%,var(--enmity)_46%,color-mix(in_oklab,var(--enmity)_80%,#ff2a00)_68%,color-mix(in_oklab,var(--enmity)_45%,#ffd0a0))]",
        className
      )}
      style={{ "--enmity": color, ...style } as React.CSSProperties}
      {...props}
    />
  )
}

/* The enemy's letter, boxed: A, B, C... in the order you engaged them. */
function EnemyListMarker({
  className,
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="enemy-list-marker"
      className={cn(
        "inline-grid h-[0.6875rem] min-w-[0.6875rem] shrink-0 place-items-center rounded-[1px] bg-[#e7e1d7] px-px text-[0.625rem] leading-none font-bold text-[#2c2a27] shadow-[0_0_1px_1px_rgb(0_0_0/60%)]",
        className
      )}
      {...props}
    />
  )
}

/* Letter and name on the row's top line. */
function EnemyListName({
  className,
  marker,
  children,
  ...props
}: React.ComponentProps<"div"> & { marker?: React.ReactNode }) {
  return (
    <div
      data-slot="enemy-list-name"
      className={cn(
        // The alliance crop puts the name's caps 3px under the row's top
        // edge and 5px over its HP bar: 2px higher than the centered line.
        "relative -top-0.5 col-start-2 row-start-1 flex min-w-0 items-center gap-px pl-px",
        className
      )}
      {...props}
    >
      {hasContent(marker) ? <EnemyListMarker>{marker}</EnemyListMarker> : null}
      <span className="truncate text-[0.8125rem] leading-none font-semibold whitespace-nowrap text-[#fbfbf9] xiv-hud-outline">
        {children}
      </span>
    </div>
  )
}

/*
 * HP and cast bars share one frame. On both crops the rim is neutral grey
 * #8c8a8c on all four sides (the Scylla adds' HP bars at x34–87, their cast
 * bars, and the Striking Dummies' HP bars), on a #212021 track with a dark
 * #141517 line outside.
 */
const barTrackClassName =
  "h-[0.4375rem] rounded-[2px] border border-[#8c8a8c] bg-[#212021] shadow-[0_0_0_1px_rgb(0_0_0/55%),0_0_3px_1px_rgb(0_0_0/45%)]"

/* The enemy's HP bar: white on a dark track. Value and max work like Gauge's. */
function EnemyListHp({
  className,
  trackClassName,
  indicatorClassName,
  ...props
}: Omit<React.ComponentProps<typeof Gauge>, "tone" | "variant" | "size">) {
  return (
    <Gauge
      tone="neutral"
      variant="glow"
      aria-label="HP"
      className={withBase("col-start-2 row-start-2 mt-px w-14", className)}
      trackClassName={cn(barTrackClassName, trackClassName)}
      indicatorClassName={cn(
        "rounded-none bg-white bg-none shadow-none",
        indicatorClassName
      )}
      {...props}
    />
  )
}

/*
 * The enemy's cast, beside its HP bar: a grey bar with the action's name over
 * its right end. Put the action's name in as children. As in the game, the
 * name stands on the bar's top edge at the same size as the enemy's name and
 * covers a long enemy name's end. On the alliance crop the caps of "Searing
 * Chain" (rows 213–222) start 4px below those of "Staff of Eldering" (rows
 * 209–218), end 2px above the cast bar's rim, and hide the name's "ng":
 * the label sits on a dark plate the height of its caps, a couple of pixels
 * wider than the words, that dims what's behind to about a quarter (right
 * of "Chain" the blue floor #025fb0 drops to #041c2f across rows 214–222).
 */
function EnemyListCast({
  className,
  trackClassName,
  indicatorClassName,
  children,
  ...props
}: Omit<React.ComponentProps<typeof Gauge>, "tone" | "variant" | "size">) {
  // Without an action's name there's no label to draw (nor its plate), and
  // the bar is named "Cast" unless you name it.
  const named = hasContent(children)
  return (
    <Gauge
      tone="neutral"
      // A new cast starts from empty: no trail of the last one.
      trail="none"
      variant="glow"
      aria-label={named ? undefined : "Cast"}
      className={withBase(
        "relative col-start-2 row-start-2 mt-px ml-[4.375rem] w-[7.125rem]",
        className
      )}
      trackClassName={cn(barTrackClassName, trackClassName)}
      indicatorClassName={cn(
        "rounded-none bg-[#d2d1d2] bg-none shadow-none duration-100 ease-linear",
        indicatorClassName
      )}
      {...props}
    >
      {named ? (
        <MeterLabel className="absolute right-px bottom-full z-10 text-[0.8125rem] leading-none font-semibold whitespace-nowrap text-[#efece7] xiv-hud-outline before:absolute before:inset-x-[-0.1875rem] before:top-px before:bottom-0 before:-z-10 before:rounded-[2px] before:bg-[rgb(2_6_10/74%)] before:shadow-[0_0_2px_1px_rgb(2_6_10/45%)] forced-colors:before:bg-[Canvas]">
          {children}
        </MeterLabel>
      ) : null}
    </Gauge>
  )
}

export {
  EnemyList,
  EnemyListCast,
  EnemyListEnmity,
  EnemyListHp,
  EnemyListItem,
  EnemyListMarker,
  EnemyListName,
  ENMITY_RANKS,
  type EnmityRank,
}
