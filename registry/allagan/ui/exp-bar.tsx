"use client"

import * as React from "react"
import { cn } from "cn"

import { Gauge } from "@/registry/allagan/ui/gauge"

type ExpBarContextValue = {
  value: number
  max: number
  capped: boolean
  /* Ids the parts render with, so the meter can name itself from them. */
  ids?: { job: string; level: string; rested: string }
  /* The moon reports that it is mounted, so the meter only points at it then. */
  setRested?: (rested: boolean) => void
}

const ExpBarContext = React.createContext<ExpBarContextValue>({
  value: 0,
  max: 1,
  capped: false,
})

type ExpBarProps = Omit<
  React.ComponentProps<typeof Gauge>,
  "tone" | "variant" | "value" | "max"
> &
  (
    | { value: number; max: number; capped?: false }
    /* At the level cap the bar stays empty and reads EXP -/-. */
    | { capped: true; value?: never; max?: never }
  )

/*
 * The thin EXP line under the parameter bars: gold over teal, with a 1px gold
 * cap at each end, and the job, level and EXP beneath.
 */
const expBarClassName =
  "relative flex-col-reverse gap-0.5 pr-[1.875rem] font-xiv-body"

/* Empty is null, undefined, a boolean, "" or a list of those; 0 is content. */
function hasContent(node: React.ReactNode) {
  return React.Children.toArray(node).some((child) => child !== "")
}

/*
 * EXP is counted in whole points. Normalised once, for the drawing, the meter
 * and the caption alike: max is a whole number of at least 1, and value a
 * whole number from 0 to max. Anything not finite counts as 0 (value) or 1 (max).
 */
function normalizeExp(value: number, max: number) {
  const safeMax = Number.isFinite(max) ? Math.max(1, Math.floor(max)) : 1
  const safeValue = Number.isFinite(value)
    ? Math.min(safeMax, Math.max(0, Math.floor(value)))
    : 0
  return { value: safeValue, max: safeMax }
}

function ExpBar({
  className,
  trackClassName,
  indicatorClassName,
  value: valueProp = 0,
  max: maxProp = 1,
  capped = false,
  children,
  ...props
}: ExpBarProps) {
  const { value, max } = normalizeExp(valueProp, maxProp)
  const id = React.useId()
  const ids = React.useMemo(
    () => ({
      job: `${id}-job`,
      level: `${id}-level`,
      exp: `${id}-exp`,
      rested: `${id}-rested`,
    }),
    [id]
  )
  const [rested, setRested] = React.useState(false)
  const context = React.useMemo(
    () => ({ value, max, capped, ids, setRested }),
    [value, max, capped, ids]
  )
  /*
   * A meter's contents are presentational, so the caption beneath it isn't
   * read on its own. The meter is named from the parts that are actually
   * mounted ("LNC Lv6 EXP"), by id: a part that isn't rendered leaves a
   * dangling id, which the name ignores. The resting moon describes it. Ids
   * rather than child types, so this holds when the parts come from a server
   * component. A name you give (aria-label or aria-labelledby) wins.
   */
  const named = props["aria-label"] != null || props["aria-labelledby"] != null
  const describedBy =
    [props["aria-describedby"], rested ? ids.rested : undefined]
      .filter(Boolean)
      .join(" ") || undefined
  return (
    <ExpBarContext.Provider value={context}>
      <Gauge
        tone="exp"
        variant="line"
        size="sm"
        value={capped ? 0 : value}
        max={capped ? 1 : max}
        aria-labelledby={
          named ? undefined : `${ids.job} ${ids.level} ${ids.exp}`
        }
        getValueLabel={(current) =>
          capped
            ? "Level cap"
            : `${current.toLocaleString("en-US")} of ${max.toLocaleString("en-US")}`
        }
        data-name="exp-bar"
        data-capped={capped ? "" : undefined}
        {...props}
        aria-describedby={describedBy}
        className={
          typeof className === "function"
            ? (state) => cn(expBarClassName, className(state))
            : cn(expBarClassName, className)
        }
        trackClassName={cn(
          "h-[3px] shadow-[0_0_0_1px_rgb(68_50_24/90%),0_0_3px_1px_rgb(40_28_10/55%)] before:absolute before:inset-y-0 before:left-0 before:z-1 before:w-[1.5px] before:bg-[linear-gradient(to_bottom,#f7b652,#ffffff_50%,#f79e08)] after:absolute after:inset-y-0 after:right-0 after:z-1 after:w-[1.5px] after:bg-[linear-gradient(to_bottom,#f7b652,#ffffff_50%,#f79e08)]",
          trackClassName
        )}
        indicatorClassName={cn(
          "bg-[linear-gradient(to_bottom,#f7b652,#ffffff_50%,#f79e08)] shadow-[0_0_3px_1px_rgb(246_166_58/65%)]",
          indicatorClassName
        )}
      >
        <div
          data-slot="exp-bar-label"
          className="-ml-1 flex items-baseline gap-2 text-[0.9375rem] leading-none font-semibold whitespace-nowrap xiv-gold-glow"
        >
          {children}
        </div>
        <span id={ids.exp} hidden>
          EXP
        </span>
      </Gauge>
    </ExpBarContext.Provider>
  )
}

/* The job's three-letter abbreviation: CNJ, LNC. */
function ExpBarJob({ className, ...props }: React.ComponentProps<"span">) {
  const { ids } = React.useContext(ExpBarContext)
  return (
    <span
      data-slot="exp-bar-job"
      className={className}
      {...props}
      id={ids?.job ?? props.id}
    />
  )
}

/* The level, with Lv in the game's small wide face. Renders nothing without a level. */
function ExpBarLevel({
  className,
  children,
  ...props
}: React.ComponentProps<"span">) {
  const { ids } = React.useContext(ExpBarContext)
  if (!hasContent(children)) return null
  return (
    <span
      data-slot="exp-bar-level"
      className={cn("mr-1 -ml-0.5 font-xiv-wide text-[0.6875rem]", className)}
      {...props}
      id={ids?.level ?? props.id}
    >
      Lv{children}
    </span>
  )
}

/* EXP 100/450, read from the bar's value and max, or EXP -/- at the level cap. */
function ExpBarValue({
  className,
  children,
  ...props
}: React.ComponentProps<"span">) {
  const { value, max, capped } = React.useContext(ExpBarContext)
  return (
    <span
      data-slot="exp-bar-value"
      className={cn("tabular-nums", className)}
      {...props}
    >
      {hasContent(children)
        ? children
        : capped
          ? "EXP -/-"
          : `EXP ${value.toLocaleString("en-US")}/${max.toLocaleString("en-US")}`}
    </span>
  )
}

/*
 * The crescent moon at the end of the bar: the character is resting and earning
 * bonus EXP. On neon-parameter-bars-manual-01 it is 17px tall and its top sits
 * 1px under the bar's centre row.
 */
function ExpBarRested({
  className,
  "aria-label": ariaLabel = "Resting",
  ...props
}: Omit<React.ComponentProps<"svg">, "children">) {
  const { ids, setRested } = React.useContext(ExpBarContext)
  React.useEffect(() => {
    setRested?.(true)
    return () => setRested?.(false)
  }, [setRested])
  return (
    <svg
      viewBox="0 0 20 20"
      role="img"
      aria-label={ariaLabel}
      data-slot="exp-bar-rested"
      className={cn(
        "absolute -top-[2px] right-0 size-6 [filter:drop-shadow(0_0_1px_#7a5010)_drop-shadow(0_0_2.5px_rgb(220_160_50/75%))]",
        className
      )}
      {...props}
      id={ids?.rested ?? props.id}
    >
      <path
        d="M9.34 2.53A8 8 0 1 1 2.13 9.05 5.4 5.4 0 1 0 9.34 2.53z"
        fill="#fffdf6"
        stroke="#8a5a10"
        strokeWidth="1"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export { ExpBar, ExpBarJob, ExpBarLevel, ExpBarRested, ExpBarValue }
