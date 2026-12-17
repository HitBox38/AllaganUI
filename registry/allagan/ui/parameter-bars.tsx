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
 * Whether a slot has something to draw, decided once per slot: null,
 * undefined, booleans, "" and arrays of those are empty; the number 0 is not.
 */
function hasContent(node: React.ReactNode): boolean {
  return React.Children.toArray(node).some((child) => child !== "")
}

/* A figure as the game draws it: a whole number, never negative. */
function wholeAmount(value: unknown) {
  return typeof value === "number" && Number.isFinite(value)
    ? Math.max(0, Math.round(value))
    : 0
}

/* A maximum: a whole number above zero, or none. */
function wholeLimit(value: unknown) {
  return typeof value === "number" && Number.isFinite(value) && value > 0
    ? Math.round(value)
    : undefined
}

const count = (value: number) => value.toLocaleString("en-US")

/*
 * The player's Parameter Bar: HP and MP (or GP and CP) side by side in
 * gold-trimmed frames with their values set large underneath, and the long
 * EXP bar running below both.
 */
function ParameterBars({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="parameter-bars"
      role="group"
      className={cn(
        "inline-grid grid-cols-[5.8125rem_auto_auto_8rem] gap-x-3.5 font-xiv-body select-none",
        className
      )}
      {...props}
    />
  )
}

/*
 * The gold sword-hilt emblem beside ALL: pommel up and to the right, a broad
 * gilded blade leaning down to the left onto the HP frame's corner.
 */
function ParameterBarsEmblem({
  className,
  ...props
}: Omit<React.ComponentProps<"svg">, "children">) {
  const id = React.useId().replace(/:/g, "")
  return (
    <svg
      data-slot="parameter-bars-emblem"
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={cn(
        "size-7 shrink-0 overflow-visible [filter:drop-shadow(0_0_1px_#2a1604)_drop-shadow(0_0_1.5px_rgb(120_110_70/80%))]",
        className
      )}
      {...props}
    >
      <defs>
        <linearGradient id={`${id}-gold`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fff0b0" />
          <stop offset=".35" stopColor="#f2c050" />
          <stop offset=".7" stopColor="#c8861e" />
          <stop offset="1" stopColor="#7a4c0c" />
        </linearGradient>
      </defs>
      <g
        transform="rotate(45 12 12)"
        fill={`url(#${id}-gold)`}
        stroke="#3a2608"
        strokeWidth="1.1"
        strokeLinejoin="round"
      >
        <path d="M8.2 12.4h7.6l-.6 6.4L12 23.2l-3.2-4.4Z" />
        <rect x="6.6" y="9.6" width="10.8" height="2.9" rx="1.3" />
        <rect x="10.5" y="4.6" width="3" height="5.2" rx=".6" />
        <circle cx="12" cy="3" r="2.3" />
      </g>
      <path
        d="M10.9 13.4 7.4 16.9"
        stroke="#fff6d0"
        strokeWidth="1.1"
        strokeLinecap="round"
        opacity=".8"
      />
    </svg>
  )
}

/*
 * The small tag over the HP bar, like "ALL" beside its icon. It draws the
 * game's gold hilt emblem unless you pass your own `icon` element (or null
 * for none). Elements, not components, so Server Components can render it.
 */
function ParameterBarsTag({
  className,
  icon,
  children,
  ...props
}: React.ComponentProps<"div"> & {
  icon?: React.ReactElement | null
}) {
  return (
    <div
      data-slot="parameter-bars-tag"
      className={cn(
        "col-span-2 col-start-2 row-start-1 flex items-end gap-0.5 pb-1 pl-0.5",
        className
      )}
      {...props}
    >
      {/* Measured on the manual against its 150px HP frame: a 17px gold
          hilt (1.8 times ALL's cap height) whose blade rests on the frame's
          corner, and ALL 37px wide with a 9.5px cap height, white in an
          orange edge and a wide amber halo. */}
      {icon === undefined ? (
        <ParameterBarsEmblem className="-mb-2 -ml-1.5" />
      ) : icon ? (
        <span
          aria-hidden="true"
          className="contents [&>svg]:-mb-1.5 [&>svg]:size-6 [&>svg]:fill-[#e0a032] [&>svg]:stroke-[#3c2204] [&>svg]:[stroke-width:1.6] [&>svg]:[filter:drop-shadow(0_0_1px_#2a1604)_drop-shadow(0_0_2px_rgb(255_160_50/55%))]"
        >
          {icon}
        </span>
      ) : null}
      {hasContent(children) ? (
        <span className="xiv-wide text-[1.125rem] leading-none tracking-[0.16em] xiv-glow-orange [-webkit-text-stroke:0.6px_currentColor]">
          {children}
        </span>
      ) : null}
    </div>
  )
}

const PARAMETER_FILLS = {
  hp: "linear-gradient(to bottom, #5f8229, #92c63e 30%, #4c8c1e 62%, #2d530a)",
  mp: "linear-gradient(to bottom, #a8436f, #ea63a2 30%, #b0306b 62%, #74173f)",
  gp: "linear-gradient(to bottom, #2c6f95, #6cc9f2 30%, #2a86bd 62%, #12466a)",
  cp: "linear-gradient(to bottom, #6a3e95, #c592f0 30%, #8146b8 62%, #3e1d63)",
} as const

type ParameterKind = keyof typeof PARAMETER_FILLS

type ParameterBarProps = Omit<
  React.ComponentProps<typeof Gauge>,
  "tone" | "variant" | "size" | "children"
> & {
  kind?: ParameterKind
  /*
   * The current figure, drawn large under the bar. With `max`, screen
   * readers hear both, as "144 of 144 HP"; pass `getValueLabel` or
   * `format` to say it another way.
   */
  value: number
}

/*
 * The figures' edge. On both parameter-bar crops the pixel beside a stroke
 * is warm dark brown (#3c3427 on the manual, #534430 on the HP/MP crop) and
 * the next one is already black, so the edge is a 1px brown line in a dark
 * falloff, not a bloom.
 */
const figureEdge =
  "[text-shadow:-1px_0_1px_rgb(70_52_28/92%),1px_0_1px_rgb(70_52_28/92%),0_-1px_1px_rgb(70_52_28/92%),0_1px_1px_rgb(70_52_28/92%),0_0_3px_rgb(0_0_0/70%),0_0_5px_rgb(0_0_0/40%)]"

/*
 * One framed gauge with its label and the value set large beneath. On the
 * manual the figures' tops stand one pixel above the frame's lower gold rim,
 * just under the fill.
 */
function ParameterBar({
  kind = "hp",
  value,
  max,
  className,
  style,
  trackClassName,
  indicatorClassName,
  getValueLabel,
  format,
  ...props
}: ParameterBarProps) {
  const fill = { "--gauge-fill": PARAMETER_FILLS[kind] } as React.CSSProperties
  // Resolved once: the bar, the large figure and the spoken value read these.
  const limit = wholeLimit(max)
  const amount = Math.min(wholeAmount(value), limit ?? Infinity)
  const unit = kind.toUpperCase()
  return (
    <Gauge
      data-kind={kind}
      value={amount}
      max={limit}
      format={format}
      getValueLabel={
        getValueLabel ??
        (format === undefined
          ? () =>
              limit === undefined
                ? `${count(amount)} ${unit}`
                : `${count(amount)} of ${count(limit)} ${unit}`
          : undefined)
      }
      tone={kind}
      variant="framed"
      size="lg"
      className={withBase(
        cn(
          "row-start-2 w-52 flex-col-reverse gap-0",
          kind === "hp" ? "col-start-2" : "col-start-3"
        ),
        className
      )}
      trackClassName={trackClassName}
      indicatorClassName={indicatorClassName}
      style={(state) => ({
        ...fill,
        ...(typeof style === "function" ? style(state) : style),
      })}
      {...props}
    >
      {/* In forced colours the figures' text plates would cut the bar, so
          they drop clear of it. */}
      <div className="relative z-10 -mt-[0.3125rem] grid grid-cols-[2.75rem_1fr] items-end px-0.5 forced-colors:mt-2.5">
        <MeterLabel
          className={cn(
            "xiv-wide text-[1.0625rem] leading-none tracking-[0.1em] text-white",
            figureEdge
          )}
        >
          {unit}
        </MeterLabel>
        <span
          aria-hidden="true"
          className={cn(
            "pr-3 text-center font-xiv-numeric text-[1.625rem] leading-none text-white tabular-nums",
            figureEdge
          )}
        >
          {amount}
        </span>
      </div>
    </Gauge>
  )
}

/* The crescent that marks rested EXP bonus at the end of the EXP bar. */
function RestedMoon({ className, ...props }: React.ComponentProps<"svg">) {
  return (
    <svg
      viewBox="0 0 20 20"
      role="img"
      aria-label="Rested EXP bonus"
      className={cn(
        "size-[1.75rem] [filter:drop-shadow(0_0_1px_#7a5010)_drop-shadow(0_0_2.5px_rgb(220_160_50/75%))]",
        className
      )}
      {...props}
    >
      <path
        d="M10.09 3A8 8 0 1 1 2 10.72 5.6 5.6 0 0 0 10.09 3z"
        fill="#fff6dc"
        stroke="#8a5a10"
        strokeWidth="1"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/*
 * The EXP bar: gold for what's earned, teal for what's left, with the job,
 * level and EXP count beneath and the rested moon at the end. At the level
 * cap (`capped`) the count reads "-/-" and screen readers hear "Level cap",
 * as on ExpBar; an ordinary empty bar reads "0 of 1,940".
 */
function ParameterBarsExp({
  className,
  value,
  max = 100,
  job,
  level,
  rested = false,
  capped = false,
  getValueLabel,
  format,
  ...props
}: Omit<
  React.ComponentProps<typeof Gauge>,
  "tone" | "variant" | "size" | "children" | "className"
> & {
  /* Classes for the row (bar, moon and caption together, a plain element). */
  className?: string
  value: number
  max?: number
  job?: React.ReactNode
  level?: React.ReactNode
  rested?: boolean
  capped?: boolean
}) {
  const needed = wholeLimit(max) ?? 100
  const earned = Math.min(wholeAmount(value), needed)
  return (
    <div
      data-slot="parameter-bars-exp"
      data-rested={rested ? "" : undefined}
      className={cn(
        "col-span-full row-start-3 grid grid-cols-[1fr_auto] items-center gap-x-1.5 pt-[0.6875rem]",
        className
      )}
    >
      <Gauge
        value={capped ? 0 : earned}
        max={capped ? 1 : needed}
        tone="exp"
        variant="line"
        aria-label="EXP"
        format={format}
        getValueLabel={
          getValueLabel ??
          (format === undefined || capped
            ? () =>
                capped ? "Level cap" : `${count(earned)} of ${count(needed)}`
            : undefined)
        }
        trackClassName="h-1 shadow-[0_0_0_1px_rgb(0_0_0/55%)]"
        indicatorClassName="bg-[linear-gradient(to_bottom,#fff2c4,#ffd36e_40%,#f2b23a)] shadow-[0_0_2px_rgb(255_210_110/90%),0_0_5px_rgb(255_170_50/60%)]"
        {...props}
      />
      {rested ? <RestedMoon className="row-span-2 self-center" /> : <span />}
      {/* Warm white in a brown halo: on the manual the letters sample
          #fff9eb to #fcf6e9, edged #9c8d78 fading to #76635c. */}
      <div className="-ml-2 flex items-baseline gap-4 pt-1 text-[1.0625rem] leading-none tracking-[0.03em] text-[#fff8ea] [text-shadow:-1px_0_1px_rgb(40_26_10/90%),1px_0_1px_rgb(40_26_10/90%),0_-1px_1px_rgb(40_26_10/90%),0_1px_1px_rgb(40_26_10/90%),0_0_3px_rgb(120_92_56/75%)]">
        {hasContent(job) || hasContent(level) ? (
          <span className="flex items-baseline gap-2">
            {job}
            {hasContent(level) ? (
              <span className="font-xiv-wide text-[0.9375rem]">
                <span className="text-[0.8em]">Lv</span>
                {level}
              </span>
            ) : null}
          </span>
        ) : null}
        <span className="tabular-nums">
          EXP {capped ? "-/-" : `${count(earned)}/${count(needed)}`}
        </span>
      </div>
    </div>
  )
}

export {
  ParameterBar,
  ParameterBars,
  ParameterBarsEmblem,
  ParameterBarsExp,
  ParameterBarsTag,
  type ParameterKind,
}
