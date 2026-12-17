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

/* A finite number, or the fallback. */
function finite(value: unknown, fallback: number) {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback
}

type CastBarVariant = "enemy" | "player"

const CastBarContext = React.createContext<CastBarVariant>("enemy")

type CastBarProps = Omit<
  React.ComponentProps<typeof Gauge>,
  "tone" | "variant" | "size"
> & {
  /* Enemy casts run under the target bar; the player's sits above the hotbars. */
  variant?: CastBarVariant
  /* The enemy cast can be stopped with Interject or Head Graze: a ring pulses around it. */
  interruptible?: boolean
  /* The cast was stopped: the bar flashes red, then the fill greys out. */
  interrupted?: boolean
}

/*
 * A cast in progress. `value` runs from 0 to `max` as the cast completes.
 * Put a CastBarName inside to name the action (and the bar), and a
 * CastBarTime for the seconds left on the player's bar.
 */
function CastBar({
  variant = "enemy",
  interruptible = false,
  interrupted = false,
  value,
  className,
  trackClassName,
  indicatorClassName,
  children,
  ...props
}: CastBarProps) {
  const enemy = variant === "enemy"
  // A full bar that wasn't stopped has gone off: it flares once.
  const complete = !interrupted && finite(value, 0) >= finite(props.max, 100)
  return (
    <CastBarContext.Provider value={variant}>
      <Gauge
        data-variant={variant}
        data-interruptible={interruptible ? "" : undefined}
        data-interrupted={interrupted ? "" : undefined}
        data-complete={complete ? "" : undefined}
        tone="cast"
        variant={enemy ? "glow" : "framed"}
        value={finite(value, 0)}
        className={withBase(
          cn(
            "group/cast relative font-xiv-body select-none",
            enemy ? "w-60 gap-0 pb-[0.5625rem]" : "w-72 gap-0"
          ),
          className
        )}
        trackClassName={cn(
          // Completion flares the whole bar; an interruption lights a red wash over it.
          "after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] after:bg-[#ff3b26] after:opacity-0 motion-safe:group-data-[complete]/cast:animate-[xiv-cast-done_450ms_ease-out] motion-safe:group-data-[interrupted]/cast:after:animate-[xiv-cast-flash_600ms_ease-out] forced-colors:after:hidden",
          enemy
            ? "h-[0.5625rem] rounded-full bg-[#4a2808] p-0.5 shadow-[inset_0_0_0_2px_#c44726,inset_0_0_3px_2px_rgb(200_75_35/70%),0_0_0_2px_#d7a969,0_0_0_3px_rgb(110_45_15/85%),0_0_6px_3px_rgb(150_60_20/55%)] group-data-[interrupted]/cast:bg-[#2b2421] group-data-[interrupted]/cast:shadow-[inset_0_0_0_2px_#6d5d55,0_0_0_2px_#9a8d84,0_0_0_3px_#2a1d18]"
            : "group-data-[interrupted]/cast:saturate-0",
          trackClassName
        )}
        indicatorClassName={cn(
          // A cast runs at a constant rate: follow each new reading in a straight line.
          "duration-100 ease-linear",
          enemy
            ? "rounded-[inherit] bg-white bg-none shadow-[0_0_1px_1px_rgb(240_200_190/85%)] group-data-[interrupted]/cast:bg-[#8d8580] group-data-[interrupted]/cast:shadow-none"
            : "group-data-[interrupted]/cast:brightness-75",
          // Forced colours: a stopped cast's fill turns GrayText, apart from
          // the CanvasText of a cast in progress.
          "forced-colors:group-data-[interrupted]/cast:bg-[GrayText]",
          indicatorClassName
        )}
        {...props}
      >
        {enemy && interruptible ? (
          <span
            aria-hidden="true"
            // Measured on the guide (bar 473×28px at x210–683, y164–192): the
            // ring is a faint olive line 30px left, 35px right and 16px above and
            // below the bar's gold edge.
            className="pointer-events-none absolute -top-3 -right-[1.25rem] -bottom-1 -left-[1.25rem] rounded-[0.5rem] shadow-[inset_0_0_0_1.5px_rgb(150_135_85/38%),0_0_3px_rgb(150_120_60/22%),inset_0_0_4px_rgb(150_120_60/18%)] group-data-[interrupted]/cast:hidden motion-safe:animate-[xiv-pulse_1.2s_ease-in-out_infinite]"
          />
        ) : null}
        {enemy ? (
          children
        ) : (
          // The name and time stand on the bar's top rim, as the game draws them.
          <div className="relative z-10 -mb-[0.1875rem] flex items-end justify-between gap-3 px-0.5">
            {children}
          </div>
        )}
      </Gauge>
    </CastBarContext.Provider>
  )
}

/*
 * The action being cast. On an enemy bar it sits over the right end of the
 * bar; on the player's bar it sits above the left end.
 */
function CastBarName({
  className,
  ...props
}: React.ComponentProps<typeof MeterLabel>) {
  const variant = React.useContext(CastBarContext)
  return (
    <MeterLabel
      className={withBase(
        cn(
          "font-xiv-body leading-none text-white xiv-hud-outline",
          variant === "enemy"
            ? "absolute right-[0.21875rem] -bottom-1 z-10 text-[1.125rem] font-medium forced-colors:bottom-full"
            : "truncate text-[0.875rem]"
        ),
        className
      )}
      {...props}
    />
  )
}

/* Seconds left on the player's cast, with the hundredths set small. */
function CastBarTime({
  className,
  seconds,
  ...props
}: Omit<React.ComponentProps<"span">, "children"> & { seconds: number }) {
  const [whole, fraction] = Math.max(0, finite(seconds, 0))
    .toFixed(2)
    .split(".")
  return (
    <span
      data-slot="cast-bar-time"
      className={cn(
        "shrink-0 font-xiv-numeric text-[1.0625rem] leading-none text-white tabular-nums xiv-hud-outline",
        className
      )}
      {...props}
    >
      {whole}.<span className="text-[0.75em]">{fraction}</span>
    </span>
  )
}

/*
 * The "INTERRUPTED!" flytext that bursts over an enemy whose cast was stopped.
 * On the guide its white letters are 1.5 times as wide as they are tall, set
 * so close that their thin orange outlines nearly touch: the whole word is
 * 17 times as wide as its cap height.
 */
function CastBarInterrupted({
  className,
  children,
  ...props
}: React.ComponentProps<"span">) {
  // Without text of its own it reads the game's "Interrupted!".
  const text = hasContent(children) ? children : "Interrupted!"
  return (
    <span
      data-slot="cast-bar-interrupted"
      role="status"
      className={cn(
        "inline-block origin-center scale-x-[1.4] xiv-wide text-[0.96875rem] leading-none tracking-[-0.01em] text-[#fffaf2] [--xiv-pop-from:1.5] [-webkit-text-stroke:2px_#e0721e] [paint-order:stroke_fill] [text-shadow:0_0_1px_#6a2606,0_0_3px_rgb(235_110_35/60%),0_0_6px_rgb(255_122_24/35%)] motion-safe:animate-[xiv-pop-in_150ms_ease-out]",
        className
      )}
      {...props}
    >
      {text}
    </span>
  )
}

export {
  CastBar,
  CastBarInterrupted,
  CastBarName,
  CastBarTime,
  type CastBarVariant,
}
