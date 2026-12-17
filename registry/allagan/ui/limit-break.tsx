"use client"

import * as React from "react"
import { Meter, MeterLabel } from "@ui-sdk/react/meter"
import { cn } from "cn"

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
 * Each bar is a bronze-gold parallelogram leaning right. Its two sharp tips
 * are cut off square, a quarter of the bar's height, with the corners eased
 * (measured on the guide: the 25px bar's tips run straight down for 6px).
 * --lb-cut is where the cut meets the slant, slant × cut ÷ height.
 */
const barShape =
  "[--lb-cut:calc(var(--lb-slant)*0.2222)] [clip-path:polygon(var(--lb-slant)_0,calc(100%-var(--lb-cut)-0.125rem)_0,calc(100%-var(--lb-cut)-0.03rem)_0.06rem,calc(100%-var(--lb-cut))_0.1875rem,calc(100%-var(--lb-cut))_0.25rem,calc(100%-var(--lb-slant))_100%,calc(var(--lb-cut)+0.125rem)_100%,calc(var(--lb-cut)+0.03rem)_calc(100%-0.06rem),var(--lb-cut)_calc(100%-0.1875rem),var(--lb-cut)_calc(100%-0.25rem))]"
const fillShape =
  "[clip-path:polygon(var(--lb-slant)_0,100%_0,calc(100%-var(--lb-slant))_100%,0_100%)]"

/* One bar solo or in a light party, two in some duties, three in a full party. */
type LimitBreakBarCount = 1 | 2 | 3

type LimitBreakProps = Omit<
  React.ComponentProps<typeof Meter>,
  "value" | "max" | "min"
> & {
  /* Charge in bars: 2.4 is two full bars and the third 40% filled. */
  value: number
  bars?: LimitBreakBarCount
}

/*
 * The bar count and charge are resolved once, for the drawing and the meter
 * alike: a count outside 1–3, fractional or not finite (from untyped callers)
 * becomes a whole number from 1 to 3, and the charge a finite number from 0
 * to that count.
 */
function normalizeBars(bars: unknown): LimitBreakBarCount {
  const whole =
    typeof bars === "number" && Number.isFinite(bars) ? Math.floor(bars) : 1
  return Math.min(3, Math.max(1, whole)) as LimitBreakBarCount
}

function normalizeCharge(value: unknown, bars: number) {
  const charge = typeof value === "number" && Number.isFinite(value) ? value : 0
  return Math.min(bars, Math.max(0, charge))
}

/*
 * What a screen reader hears: the full bars, how far the next one has
 * filled, and the total, as "1 full, next bar 50%, 3 total". The partial
 * bar rounds down, so a bar never reads 100% before it is full.
 */
function describeCharge(charge: number, bars: number) {
  const full = Math.floor(charge)
  if (full >= bars) return `${bars} full, ${bars} total`
  const next = Math.floor((charge - full) * 100 + 1e-9)
  return `${full} full, next bar ${next}%, ${bars} total`
}

/*
 * The Limit Gauge above the party list: LIMIT BREAK in glowing wide capitals
 * over one to three bars that fill blue as the party fights and turn
 * yellow when full.
 */
function LimitBreak({
  value,
  bars = 1,
  className,
  style,
  children,
  getValueLabel,
  ...props
}: LimitBreakProps) {
  const count = normalizeBars(bars)
  const charge = normalizeCharge(value, count)
  const slant = { "--lb-slant": "0.9375rem" } as React.CSSProperties
  return (
    <Meter
      value={charge}
      min={0}
      max={count}
      getValueLabel={
        getValueLabel ?? ((current) => describeCharge(current, count))
      }
      data-bars={count}
      data-ready={charge >= 1 ? "" : undefined}
      className={withBase("flex w-fit flex-col gap-0 select-none", className)}
      style={(state) => ({
        ...slant,
        ...(typeof style === "function" ? style(state) : style),
      })}
      {...props}
    >
      {(state) => (
        <>
          {/* The LimitBreakLabel, or a function of the meter's state. */}
          {typeof children === "function" ? children(state) : children}
          <LimitBreakBars bars={count} charge={charge} />
        </>
      )}
    </Meter>
  )
}

/*
 * The one to three bars, each filling blue, then gold when full. On both
 * references the bars sit 0.63 of their height apart at mid-height (7–8px
 * between 12px bars on the full-party crop), so the boxes overlap by 4px:
 * the slanted ends are cut out of them.
 *
 * Forced colours drop the gradients, shadows and clip path, so each bar
 * becomes a CanvasText frame round a Canvas channel with a Highlight fill,
 * and a full bar adds a CanvasText end mark that a partial one lacks.
 */
function LimitBreakBars({ bars, charge }: { bars: number; charge: number }) {
  return (
    <div
      data-slot="limit-break-bars"
      aria-hidden="true"
      className="flex [--lb-gap:-0.25rem] forced-colors:[--lb-gap:0.375rem]"
    >
      {Array.from({ length: bars }, (_, index) => {
        const fill = Math.min(1, Math.max(0, charge - index))
        return (
          <span
            key={index}
            data-slot="limit-break-bar"
            data-full={fill >= 1 ? "" : undefined}
            className={cn(
              "group/bar relative h-[1.125rem] w-[14.5rem] shrink-0 bg-[linear-gradient(to_bottom,#8a7a55,#f0e2a0_8%,#dcc276_14%,#ad8e48_30%,#a58445_60%,#94753f_80%,#dbd171_86%,#877b43_94%,#3a2f1a)] not-first:ml-(--lb-gap)",
              barShape,
              "forced-colors:outline-1 forced-colors:-outline-offset-1 forced-colors:outline-[CanvasText] forced-colors:outline-solid forced-colors:[clip-path:none]"
            )}
          >
            {/* The end caps: a darker bronze facet along each slanted end,
                  lit by a pale streak on the left one. */}
            <span
              aria-hidden="true"
              className={cn(
                "absolute inset-y-0 left-0 w-[calc(var(--lb-slant)*1.75)] bg-[linear-gradient(to_right,rgb(70_45_15/40%),rgb(255_240_190/40%)_45%,transparent_80%)]",
                fillShape
              )}
            />
            <span
              aria-hidden="true"
              className={cn(
                "absolute inset-y-0 right-0 w-[calc(var(--lb-slant)*1.75)] bg-[linear-gradient(to_left,rgb(70_45_15/45%),rgb(70_45_15/20%)_45%,transparent_80%)]",
                fillShape
              )}
            />
            <span className="absolute inset-x-[calc(var(--lb-slant)*1.75)] inset-y-[0.21875rem] overflow-hidden rounded-full bg-[linear-gradient(to_bottom,#1a232d,#30445e_45%,#263648)] shadow-[inset_0_0_0_1px_#3a3020,0_0_0_1px_rgb(70_55_25/80%)] forced-colors:bg-[Canvas] forced-colors:outline-1 forced-colors:outline-[CanvasText] forced-colors:outline-solid">
              {/* The charge ticks up in a short straight step, as the game's chunks jump. */}
              <span
                className={cn(
                  "block h-full rounded-full transition-[width] duration-[120ms] ease-linear motion-reduce:transition-none forced-colors:bg-[Highlight]",
                  fill >= 1
                    ? "bg-xiv-lb bg-[linear-gradient(to_bottom,rgb(45_40_0/70%),rgb(45_40_0/40%)_14%,rgb(255_255_255/12%)_26%,rgb(255_255_255/45%)_36%,rgb(255_255_255/40%)_72%,rgb(60_50_0/12%)_84%,rgb(60_50_0/28%)_94%)]"
                    : "bg-[linear-gradient(to_bottom,rgb(0_20_40/55%),transparent_30%,transparent_80%,rgb(0_20_40/25%)),linear-gradient(to_right,#0f8ee0,#4fdbf8)]"
                )}
                style={{ width: `${fill * 100}%` }}
              />
              {/* The fill flash: held hidden at its peak while the bar fills, it shows and fades as
                  the bar turns full. A transition, so a bar that is full when it first draws never flashes. */}
              <span
                aria-hidden="true"
                className="pointer-events-none invisible absolute inset-0 bg-[#fffbe6] opacity-85 group-data-[full]/bar:visible group-data-[full]/bar:opacity-0 group-data-[full]/bar:transition-opacity group-data-[full]/bar:duration-200 group-data-[full]/bar:ease-out motion-reduce:hidden forced-colors:hidden"
              />
              {fill >= 1 ? (
                // Then a pale band crosses the full bar every 2.4s.
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 -translate-x-full animate-[xiv-lb-sheen_2.4s_linear_200ms_infinite] bg-[linear-gradient(100deg,transparent_30%,rgb(255_255_235/70%)_50%,transparent_70%)] motion-reduce:hidden forced-colors:hidden"
                />
              ) : null}
            </span>
            {/* The full bar's end mark, drawn only in forced colours. */}
            <span
              data-slot="limit-break-bar-full-mark"
              className="absolute top-1/2 right-[calc(var(--lb-slant)*0.5)] hidden size-2 -translate-y-1/2 bg-[CanvasText] forced-colors:group-data-[full]/bar:block"
            />
          </span>
        )
      })}
    </div>
  )
}

/* "LIMIT BREAK" in wide capitals with an orange glow. */
function LimitBreakLabel({
  className,
  ...props
}: React.ComponentProps<typeof MeterLabel>) {
  return (
    <MeterLabel
      className={withBase(
        "origin-left scale-x-[1.12] pl-4 xiv-wide text-[1.0625rem] leading-none tracking-[0.05em] text-[#fffaf4] [-webkit-text-stroke:2.5px_#d27a2c] [paint-order:stroke_fill] [text-shadow:0_0_1px_#6a2c06,0_0_3px_rgb(170_75_10/95%),0_0_5px_rgb(255_130_35/80%),0_0_10px_rgb(255_110_20/50%)]",
        className
      )}
      {...props}
    />
  )
}

export { LimitBreak, LimitBreakLabel, type LimitBreakBarCount }
