"use client"

import * as React from "react"
import { cva } from "class-variance-authority"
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

type TargetTone = "enemy" | "player"

type TargetContextValue = {
  tone: TargetTone
  /* The id of the target's visible name, which names its group and HP bar. */
  nameId?: string
}

const TargetContext = React.createContext<TargetContextValue>({
  tone: "enemy",
})

/*
 * Whether a slot has something to draw, decided once per slot: null,
 * undefined, booleans, "" and arrays of those are empty; the number 0 is not.
 */
function hasContent(node: React.ReactNode): boolean {
  return React.Children.toArray(node).some((child) => child !== "")
}

/*
 * Target info draws the same in every UI theme: enemies in glowing pink-red,
 * players (and the target's own target) in cyan.
 */
const targetTextVariants = cva("leading-none whitespace-nowrap", {
  variants: {
    tone: {
      enemy: "text-[#ffbdbf] xiv-enemy-glow",
      player: "text-[#dff7f9] xiv-party-glow",
    },
  },
  defaultVariants: { tone: "enemy" },
})

/* The row the target, its target and the focus target share: a group, so
   it can be named ("Target"). */
function TargetBar({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="target-bar"
      role="group"
      className={cn(
        "flex w-fit items-end gap-2 font-xiv-body select-none",
        className
      )}
      {...props}
    />
  )
}

const targetVariants = cva("flex min-w-0 flex-col", {
  variants: {
    variant: {
      target: "w-[30rem]",
      focus: "w-[15rem]",
      "target-of-target": "w-[10rem]",
    },
  },
  defaultVariants: { variant: "target" },
})

type TargetVariant = "target" | "focus" | "target-of-target"

/*
 * One target: its readout line (level or HP percentage, marker, name) over a
 * thin glowing HP bar. The focus target and the target's own target draw
 * shorter bars in the same style. It fades in as it appears: key it by the
 * target, so a new target fades in and its HP doesn't trail from the last one.
 *
 * Each target is a group named by its visible name, after its own
 * `aria-label` when it has one: "Black Eft", "Target of target Square
 * Enix". Its HP bar is named the same way ("Square Enix HP"), so two HP
 * bars can be told apart without the arrow.
 */
function TargetBarTarget({
  className,
  tone = "enemy",
  variant = "target",
  id,
  ...props
}: React.ComponentProps<"div"> & {
  tone?: TargetTone
  variant?: TargetVariant
}) {
  const generatedId = React.useId()
  const groupId = id ?? generatedId
  const nameId = `${generatedId}-name`
  const context = React.useMemo(() => ({ tone, nameId }), [tone, nameId])
  const labelledBy =
    props["aria-labelledby"] ??
    (props["aria-label"] !== undefined ? `${groupId} ${nameId}` : nameId)
  return (
    <TargetContext.Provider value={context}>
      <div
        data-slot="target-bar-target"
        data-tone={tone}
        data-variant={variant}
        role="group"
        id={groupId}
        className={cn(
          targetVariants({ variant }),
          "motion-safe:animate-[xiv-fade-in_150ms_ease-out]",
          className
        )}
        {...props}
        aria-labelledby={labelledBy}
      />
    </TargetContext.Provider>
  )
}

function TargetBarHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="target-bar-header"
      // On both guides the name's baseline sits on the bar's dark outer
      // edge, two rows above its bright rim (Black Eft: letters end at y63,
      // edge y64–65, rim y66), so the line overlaps the bar's 3px glow, and
      // descenders (the g of Tiny Mandragora) are drawn over the bar.
      className={cn(
        "relative z-[1] -mb-[0.1875rem] flex min-w-0 items-end gap-1 pl-0.5 forced-colors:mb-0.5",
        className
      )}
      {...props}
    />
  )
}

/* "Lv 6": the target's level, set wide at the start of the line. Nothing is
   drawn without a level. */
function TargetBarLevel({
  className,
  children,
  ...props
}: React.ComponentProps<"span">) {
  const { tone } = React.useContext(TargetContext)
  if (!hasContent(children)) return null
  return (
    <span
      data-slot="target-bar-level"
      className={cn(
        targetTextVariants({ tone }),
        "min-w-[3.75rem] font-xiv-wide text-[0.78125rem]",
        className
      )}
      {...props}
    >
      <span className="text-[0.92em]">Lv</span> {children}
    </span>
  )
}

/* Remaining HP as a percentage, shown before the name when the option is on. */
function TargetBarPercent({
  className,
  value,
  ...props
}: Omit<React.ComponentProps<"span">, "children"> & { value: number }) {
  const { tone } = React.useContext(TargetContext)
  // A percentage from 0 to 100, one decimal, as the game prints it.
  const percent =
    typeof value === "number" && Number.isFinite(value)
      ? Math.min(100, Math.max(0, value))
      : 0
  return (
    <span
      data-slot="target-bar-percent"
      className={cn(
        targetTextVariants({ tone }),
        "mr-2 text-[1rem] font-semibold tabular-nums",
        className
      )}
      {...props}
    >
      {percent.toFixed(1)}%
    </span>
  )
}

/*
 * The boxed letter of the enemy's battle marker: A, B, C... Sampled on the
 * manual's "A Black Eft": a #ffbdbf face whose letter (#a80906 at its core)
 * fills the box top to bottom, a dark red rim (#850d0e) with a lighter line
 * inside its top (#d56969) and a pink one inside its foot (#ed9798).
 */
function TargetBarMarker({
  className,
  children,
  ...props
}: React.ComponentProps<"span">) {
  const { tone } = React.useContext(TargetContext)
  // No letter, no box.
  if (!hasContent(children)) return null
  return (
    <span
      data-slot="target-bar-marker"
      data-tone={tone}
      className={cn(
        "mb-[0.3125rem] inline-grid size-[0.9375rem] shrink-0 place-items-center rounded-[2px] text-[1.125rem] leading-[0.8] font-semibold forced-colors:outline-1 forced-colors:outline-[CanvasText] forced-colors:outline-solid",
        "bg-[#ffbdbf] text-[#a80a08] shadow-[inset_0_1px_0_#d56969,inset_0_-1px_0_#ed9798,0_0_0_1px_#850d0e,0_0_2px_1px_rgb(150_15_20/55%)]",
        "data-[tone=player]:bg-[#d6f1f8] data-[tone=player]:text-[#0f4f8c] data-[tone=player]:shadow-[inset_0_1px_0_#6fb4dc,inset_0_-1px_0_#a6d6ee,0_0_0_1px_#06305c,0_0_2px_1px_rgb(40_140_255/55%)]",
        className
      )}
      {...props}
    >
      {children}
    </span>
  )
}

/* The target's name. Its text names the target's group and HP bar. */
function TargetBarName({
  className,
  children,
  ...props
}: React.ComponentProps<"span">) {
  const { tone, nameId } = React.useContext(TargetContext)
  return (
    <span
      data-slot="target-bar-name"
      className={cn(
        targetTextVariants({ tone }),
        "-mb-0.5 truncate pb-0.5 text-[1rem] font-semibold",
        className
      )}
      {...props}
    >
      <span id={nameId}>{children}</span>
    </span>
  )
}

const hpTrackClassName = {
  enemy:
    "h-[0.3125rem] rounded-[2px] bg-[#471516] shadow-[0_0_0_1px_#ff8989,0_0_0_2px_#91191a,0_0_3px_2px_rgb(110_6_10/85%)]",
  player:
    "h-[0.3125rem] rounded-[2px] bg-[#172d44] shadow-[0_0_0_1px_#8fd0f5,0_0_0_2px_#0b4377,0_0_3px_2px_rgb(30_120_220/60%)]",
}

const hpIndicatorClassName = {
  enemy: "rounded-none bg-[#ffbdbf] bg-none shadow-none",
  player:
    "rounded-none bg-[linear-gradient(to_bottom,#ffffff,#d9f6ff)] shadow-none",
}

/*
 * The HP bar under the readout. Value and max work like Gauge's. Screen
 * readers hear the remaining HP to one decimal, as TargetBarPercent prints
 * it ("41.7%"); pass `format` or `getValueLabel` to say it another way.
 */
function TargetBarHp({
  className,
  trackClassName,
  indicatorClassName,
  id,
  format,
  ...props
}: Omit<React.ComponentProps<typeof Gauge>, "tone" | "variant" | "size">) {
  const { tone, nameId } = React.useContext(TargetContext)
  const generatedId = React.useId()
  const hpId = id ?? generatedId
  const named =
    props["aria-label"] !== undefined || props["aria-labelledby"] !== undefined
  return (
    <Gauge
      tone={tone === "enemy" ? "enemy" : "party"}
      variant="glow"
      id={hpId}
      // "Black Eft HP": the target's visible name, then this bar's own label.
      aria-label="HP"
      aria-labelledby={named || !nameId ? undefined : `${nameId} ${hpId}`}
      format={
        format ??
        (props.getValueLabel
          ? undefined
          : {
              style: "percent",
              minimumFractionDigits: 1,
              maximumFractionDigits: 1,
            })
      }
      className={withBase("px-0.5", className)}
      trackClassName={cn(hpTrackClassName[tone], trackClassName)}
      indicatorClassName={cn(hpIndicatorClassName[tone], indicatorClassName)}
      {...props}
    />
  )
}

/* The two cyan chevrons that lead from the target to the target's own target. */
function TargetBarArrow({
  className,
  ...props
}: Omit<React.ComponentProps<"svg">, "children">) {
  return (
    <svg
      data-slot="target-bar-arrow"
      viewBox="0 0 36 24"
      aria-hidden="true"
      className={cn(
        "mb-[-0.6875rem] h-[1.5625rem] w-[2.4375rem] shrink-0 overflow-visible [filter:drop-shadow(0_0_1px_#04305a)_drop-shadow(0_0_2px_rgb(70_195_255/95%))_drop-shadow(0_0_5px_rgb(40_150_255/60%))] motion-safe:animate-[xiv-fade-in_150ms_ease-out]",
        className
      )}
      {...props}
    >
      <path d="M1 6h8.6l5 6-5 6H1l3.2-6Z" fill="#e6f8ff" />
      <path d="M13 1h9.6L34 12 22.6 23H13l11.4-11Z" fill="#f6fdff" />
    </svg>
  )
}

export {
  TargetBar,
  TargetBarArrow,
  TargetBarHeader,
  TargetBarHp,
  TargetBarLevel,
  TargetBarMarker,
  TargetBarName,
  TargetBarPercent,
  TargetBarTarget,
  type TargetTone,
  type TargetVariant,
}
