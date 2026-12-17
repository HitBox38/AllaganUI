"use client"

import * as React from "react"
import {
  MeterIndicator,
  MeterLabel,
  Meter as MeterPrimitive,
  MeterTrack,
  MeterValue,
} from "@ui-sdk/react/meter"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

/* UI SDK parts accept className as a function of their state: keep both forms. */
function withBase<State>(
  base: string,
  className: string | ((state: State) => string | undefined) | undefined
) {
  return typeof className === "function"
    ? (state: State) => cn(base, className(state))
    : cn(base, className)
}

/* Forced colours drop the painted fill and bevel: the track keeps a CanvasText outline (an outline,
   so even the 2px line keeps its height) and the fill turns solid CanvasText. */
const gaugeTrackVariants = cva(
  "relative w-full overflow-hidden forced-colors:outline-1 forced-colors:outline-[CanvasText] forced-colors:outline-solid",
  {
    variants: {
      variant: {
        framed: "xiv-gauge",
        // The HUD bars: a thin bright rim round fill and track alike, with a soft halo outside it.
        glow: "rounded-[1px] bg-(--gauge-track) shadow-[0_0_0_1px_var(--gauge-ring),0_0_0_2px_color-mix(in_oklab,var(--gauge-glow)_60%,transparent),0_0_4px_2px_color-mix(in_oklab,var(--gauge-glow)_30%,transparent)]",
        line: "rounded-none bg-(--gauge-track)",
      },
      size: {
        xs: "h-0.5",
        sm: "h-1",
        default: "h-1.5",
        lg: "h-2.5",
      },
    },
    compoundVariants: [
      {
        variant: "framed",
        size: "xs",
        className: "h-1 [--xiv-gauge-gap:0.5px]",
      },
      {
        variant: "framed",
        size: "sm",
        className: "h-1.5 [--xiv-gauge-gap:1px]",
      },
      { variant: "framed", size: "default", className: "h-2.5" },
      { variant: "framed", size: "lg", className: "h-3.5" },
    ],
    defaultVariants: { variant: "framed", size: "default" },
  }
)

/* A gain (a heal, MP coming back) jumps up in a straight 100ms; a hit snaps down in 100ms, easing
   out, while the trail holds the loss. `relative` keeps the fill painted over the trail. */
const gaugeIndicatorVariants = cva(
  "relative h-full rounded-[inherit] bg-(image:--gauge-fill) transition-[width,translate] duration-100 ease-linear data-falling:ease-out motion-reduce:transition-none forced-colors:bg-[CanvasText]",
  {
    variants: {
      variant: {
        framed:
          "after:absolute after:inset-0 after:rounded-[inherit] after:bg-linear-to-r after:from-black/25 after:via-transparent after:via-60% after:to-white/15",
        glow: "rounded-none",
        line: "rounded-none",
      },
    },
    defaultVariants: { variant: "framed" },
  }
)

/* Fill, rim, glow and track colors for each in-game resource, and the pale trail a loss leaves
   (or the light a gain sweeps along). hp and mp are sampled from the parameter bars: a dark top
   edge, a bright band about 40% down, then a darker lower half. */
const GAUGE_TONES = {
  hp: {
    fill: "linear-gradient(to bottom, #4a5f1c, #7eb136 22%, #86bc3a 40%, #5a9023 56%, #4f861e 82%, #568624)",
    ring: "#b4ec7a",
    glow: "#8fd14f",
    track: "#1c2a12",
    trail: "linear-gradient(to bottom, #e6dfc0, #fffdf4 40%, #ece4c6)",
  },
  mp: {
    fill: "linear-gradient(to bottom, #6a2a40, #d0588a 22%, #ef66a1 40%, #bf3c78 56%, #b2306c 82%, #ab4e67)",
    ring: "#f6a6d4",
    glow: "#e86fb4",
    track: "#2a1220",
    trail: "linear-gradient(to bottom, #f2d8e4, #fffafc 40%, #f0d2df)",
  },
  gp: {
    fill: "linear-gradient(to bottom, color-mix(in oklab, var(--xiv-gp-deep), black 40%), color-mix(in oklab, var(--xiv-gp), black 8%) 22%, var(--xiv-gp) 40%, color-mix(in oklab, var(--xiv-gp-deep), white 12%) 56%, var(--xiv-gp-deep) 82%, color-mix(in oklab, var(--xiv-gp-deep), white 8%))",
    ring: "#9adcf8",
    glow: "#5fc4f0",
    track: "#0e2230",
    trail: "linear-gradient(to bottom, #bfe6f8, #effaff 40%, #a6d8f0)",
  },
  cp: {
    fill: "linear-gradient(to bottom, color-mix(in oklab, var(--xiv-cp-deep), black 40%), color-mix(in oklab, var(--xiv-cp), black 8%) 22%, var(--xiv-cp) 40%, color-mix(in oklab, var(--xiv-cp-deep), white 12%) 56%, var(--xiv-cp-deep) 82%, color-mix(in oklab, var(--xiv-cp-deep), white 8%))",
    ring: "#dcb4f8",
    glow: "#c88ef0",
    track: "#22122e",
    trail: "linear-gradient(to bottom, #e2cdf6, #f8f0ff 40%, #d2b6f0)",
  },
  cast: {
    fill: "linear-gradient(to bottom, #fff6d6, var(--xiv-cast) 45%, var(--xiv-cast-deep))",
    ring: "#f8e4a8",
    glow: "#f0d68a",
    track: "#2a2210",
    trail: "linear-gradient(#fffbe8, #fffbe8)",
  },
  exp: {
    fill: "linear-gradient(to bottom, #fab655, #fefffb 50%, #f09d0f)",
    ring: "#f2c04a",
    glow: "#f2c04a",
    track: "var(--xiv-exp-track)",
    trail: "linear-gradient(rgb(255 255 255 / 55%), rgb(255 255 255 / 55%))",
  },
  // party and enemy: sampled from the party list and the enemy target bar. Their fills are near
  // white, so a loss shows as a see-through ghost of the fill (party) or brighter than it (enemy).
  party: {
    fill: "linear-gradient(to bottom, #e6f7ff, #ffffff 35%, #ffffff 65%, #cdeafc)",
    ring: "#66bdf2",
    glow: "var(--xiv-party-glow)",
    track: "#0c1f33",
    trail: "linear-gradient(rgb(160 214 250 / 62%), rgb(160 214 250 / 62%))",
  },
  enemy: {
    fill: "linear-gradient(to bottom, #ffc8ca, #ffbdbf 50%, #ffb2b4)",
    ring: "#ff8989",
    glow: "#d42a32",
    track: "#471516",
    trail: "linear-gradient(#ffffff, #ffffff)",
  },
  neutral: {
    fill: "linear-gradient(to bottom, #f4efe2, #b9b2a2)",
    ring: "#d8d2c4",
    glow: "#ffffff",
    track: "#1d1d1d",
    trail: "linear-gradient(rgb(255 255 255 / 45%), rgb(255 255 255 / 45%))",
  },
} as const

type GaugeTone = keyof typeof GAUGE_TONES

/*
 * What a change of reading leaves behind. "loss": after a drop the lost chunk holds as a pale
 * trail, then drains to the new reading, as HP does in game. "gain": the newly filled stretch
 * lights up with a sweep, as EXP does. "none": the fill alone moves (a cast, which restarts at 0).
 */
type GaugeTrail = "loss" | "gain" | "none"

const DEFAULT_TRAIL: Partial<Record<GaugeTone, GaugeTrail>> = {
  cast: "none",
  exp: "gain",
}

const LOSS_HOLD_MS = 350
const LOSS_DRAIN_MS = 300
const GAIN_SWEEP_MS = 600

/* Where the reading sits in the track, from 0 to 100, clamped as the meter clamps its fill. */
function gaugePercent(value: unknown, min: unknown, max: unknown) {
  const low = typeof min === "number" && Number.isFinite(min) ? min : 0
  const high = typeof max === "number" && Number.isFinite(max) ? max : 100
  const reading =
    typeof value === "number" && Number.isFinite(value) ? value : low
  if (high <= low) return 0
  return Math.min(100, Math.max(0, ((reading - low) / (high - low)) * 100))
}

/*
 * The reading the bar last settled on. It lags the live one while a trail is drawn (after a drop
 * for "loss", a rise for "gain") and catches up straight away otherwise, so comparing the two
 * tells which way the bar just moved without reading a ref during render. `draining` covers the
 * 300ms after a loss's hold, while the trail shrinks to the new reading. `last` is the previous
 * live reading: under "loss" any rise from it, even a partial heal during the hold, ends the trail
 * at once.
 *
 * A reading kept under another trail counts for nothing, so switching trails never replays a
 * stale one, and with "none" (a cast, updated every frame) nothing is kept at all.
 */
function useSettledPercent(percent: number, trail: GaugeTrail) {
  const [state, setState] = React.useState({
    settled: percent,
    last: percent,
    draining: false,
    trail,
  })
  const current = state.trail === trail && trail !== "none"
  const rose = current && trail === "loss" && percent > state.last
  const settled = current && !rose ? state.settled : percent
  const draining = current && !rose && state.draining
  React.useEffect(() => {
    if (state.trail !== trail) {
      const timer = setTimeout(() =>
        setState({ settled: percent, last: percent, draining: false, trail })
      )
      return () => clearTimeout(timer)
    }
    if (trail === "none") return
    if (state.last !== percent) {
      const timer = setTimeout(() =>
        setState({ settled, last: percent, draining, trail })
      )
      return () => clearTimeout(timer)
    }
    if (settled === percent) {
      if (!draining) return
      const timer = setTimeout(
        () => setState({ settled, last: percent, draining: false, trail }),
        LOSS_DRAIN_MS
      )
      return () => clearTimeout(timer)
    }
    const loss = trail === "loss" && percent < settled
    const hold = loss
      ? LOSS_HOLD_MS
      : trail === "gain" && percent > settled
        ? GAIN_SWEEP_MS
        : 0
    const timer = setTimeout(
      () =>
        setState({ settled: percent, last: percent, draining: loss, trail }),
      hold
    )
    return () => clearTimeout(timer)
  }, [percent, settled, draining, trail, state.trail, state.last])
  return { settled, draining }
}

/* The trail's frame: the track's content box (its padding inherited), so a percentage of it lines
   up with the fill's. Decoration only, and left out where motion is reduced or colours forced. */
const trailFrame =
  "pointer-events-none absolute inset-0 rounded-[inherit] p-[inherit] motion-reduce:hidden forced-colors:hidden"

type GaugeProps = Omit<
  React.ComponentProps<typeof MeterPrimitive>,
  "children"
> &
  VariantProps<typeof gaugeTrackVariants> & {
    tone?: GaugeTone
    /* Defaults to "none" for cast, "gain" for exp and "loss" for every other tone. */
    trail?: GaugeTrail
    children?: React.ReactNode
    trackClassName?: string
    indicatorClassName?: string
  }

function Gauge({
  className,
  style,
  tone = "hp",
  trail: trailProp,
  variant = "framed",
  size = "default",
  children,
  trackClassName,
  indicatorClassName,
  ...props
}: GaugeProps) {
  const colors = GAUGE_TONES[tone]
  const trail = trailProp ?? DEFAULT_TRAIL[tone] ?? "loss"
  const percent = gaugePercent(props.value, props.min, props.max)
  const { settled, draining } = useSettledPercent(percent, trail)
  const falling = trail === "loss" && percent < settled
  const gaining = trail === "gain" && percent > settled
  // The loss trail holds after a drop and shrinks during the drain; any rise hides it at once.
  const lossTrail = falling ? "hold" : draining ? "drain" : undefined
  const toneVars = {
    "--gauge-fill": colors.fill,
    "--gauge-ring": colors.ring,
    "--gauge-glow": colors.glow,
    "--gauge-track": colors.track,
    "--gauge-trail": colors.trail,
  } as React.CSSProperties
  return (
    <MeterPrimitive
      data-tone={tone}
      className={withBase("flex w-full flex-col gap-0.5", className)}
      style={(state) => ({
        ...toneVars,
        ...(typeof style === "function" ? style(state) : style),
      })}
      {...props}
    >
      {children}
      <MeterTrack
        className={cn(gaugeTrackVariants({ variant, size }), trackClassName)}
      >
        {trail === "loss" ? (
          // A full-length trail slid back so its end sits at the old reading (translated, not
          // scaled, so its rounded end keeps its shape). Unseen at rest, it follows the fill.
          <span
            aria-hidden="true"
            data-gauge-trail="loss"
            data-state={lossTrail}
            className={cn(
              trailFrame,
              "group/trail opacity-0 data-state:opacity-100"
            )}
          >
            <span className="block size-full overflow-hidden rounded-[inherit]">
              <span
                className="block size-full translate-x-(--trail-shift) rounded-[inherit] bg-(image:--gauge-trail) group-data-[state=drain]/trail:transition-[translate] group-data-[state=drain]/trail:duration-300 group-data-[state=drain]/trail:ease-out rtl:-translate-x-(--trail-shift)"
                style={
                  {
                    "--trail-shift": `${Math.max(settled, percent) - 100}%`,
                  } as React.CSSProperties
                }
              />
            </span>
          </span>
        ) : null}
        <MeterIndicator
          data-falling={falling ? "" : undefined}
          className={cn(
            gaugeIndicatorVariants({ variant }),
            indicatorClassName
          )}
        />
        {gaining ? (
          <span
            aria-hidden="true"
            data-gauge-trail="gain"
            className={trailFrame}
          >
            <span
              key={`${settled}:${percent}`}
              className="relative block h-full animate-[xiv-gauge-gain_600ms_linear_forwards] overflow-hidden rounded-[inherit] bg-(image:--gauge-trail)"
              style={{
                marginInlineStart: `${settled}%`,
                width: `${percent - settled}%`,
              }}
            >
              <span className="absolute inset-y-0 left-0 w-[300%] animate-[xiv-gauge-sweep_600ms_linear] bg-[linear-gradient(to_right,transparent_20%,rgb(255_255_255/90%)_50%,transparent_80%)]" />
            </span>
          </span>
        ) : null}
      </MeterTrack>
    </MeterPrimitive>
  )
}

function GaugeLabel({
  className,
  ...props
}: React.ComponentProps<typeof MeterLabel>) {
  return (
    <MeterLabel
      className={withBase(
        "xiv-wide text-[0.625rem] text-[#f4f1ea] xiv-hud-outline",
        className
      )}
      {...props}
    />
  )
}

function GaugeValue({
  className,
  ...props
}: React.ComponentProps<typeof MeterValue>) {
  return (
    <MeterValue
      className={withBase(
        "font-xiv-numeric text-sm text-white tabular-nums [-webkit-text-stroke:0.5px_currentColor] xiv-outline",
        className
      )}
      {...props}
    />
  )
}

export { Gauge, GaugeLabel, GaugeValue, GAUGE_TONES, type GaugeTone }
