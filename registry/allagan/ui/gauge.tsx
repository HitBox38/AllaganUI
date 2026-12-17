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

const gaugeIndicatorVariants = cva(
  "h-full rounded-[inherit] bg-(image:--gauge-fill) transition-[width,translate] duration-300 ease-out forced-colors:bg-[CanvasText]",
  {
    variants: {
      variant: {
        framed:
          "relative after:absolute after:inset-0 after:rounded-[inherit] after:bg-linear-to-r after:from-black/25 after:via-transparent after:via-60% after:to-white/15",
        glow: "rounded-none",
        line: "rounded-none",
      },
    },
    defaultVariants: { variant: "framed" },
  }
)

/* Fill, rim, glow and track colors for each in-game resource. hp and mp are sampled from the
   parameter bars: a dark top edge, a bright band about 40% down, then a darker lower half. */
const GAUGE_TONES = {
  hp: {
    fill: "linear-gradient(to bottom, #4a5f1c, #7eb136 22%, #86bc3a 40%, #5a9023 56%, #4f861e 82%, #568624)",
    ring: "#b4ec7a",
    glow: "#8fd14f",
    track: "#1c2a12",
  },
  mp: {
    fill: "linear-gradient(to bottom, #6a2a40, #d0588a 22%, #ef66a1 40%, #bf3c78 56%, #b2306c 82%, #ab4e67)",
    ring: "#f6a6d4",
    glow: "#e86fb4",
    track: "#2a1220",
  },
  gp: {
    fill: "linear-gradient(to bottom, color-mix(in oklab, var(--xiv-gp-deep), black 40%), color-mix(in oklab, var(--xiv-gp), black 8%) 22%, var(--xiv-gp) 40%, color-mix(in oklab, var(--xiv-gp-deep), white 12%) 56%, var(--xiv-gp-deep) 82%, color-mix(in oklab, var(--xiv-gp-deep), white 8%))",
    ring: "#9adcf8",
    glow: "#5fc4f0",
    track: "#0e2230",
  },
  cp: {
    fill: "linear-gradient(to bottom, color-mix(in oklab, var(--xiv-cp-deep), black 40%), color-mix(in oklab, var(--xiv-cp), black 8%) 22%, var(--xiv-cp) 40%, color-mix(in oklab, var(--xiv-cp-deep), white 12%) 56%, var(--xiv-cp-deep) 82%, color-mix(in oklab, var(--xiv-cp-deep), white 8%))",
    ring: "#dcb4f8",
    glow: "#c88ef0",
    track: "#22122e",
  },
  cast: {
    fill: "linear-gradient(to bottom, #fff6d6, var(--xiv-cast) 45%, var(--xiv-cast-deep))",
    ring: "#f8e4a8",
    glow: "#f0d68a",
    track: "#2a2210",
  },
  exp: {
    fill: "linear-gradient(to bottom, #fab655, #fefffb 50%, #f09d0f)",
    ring: "#f2c04a",
    glow: "#f2c04a",
    track: "var(--xiv-exp-track)",
  },
  // party and enemy: sampled from the party list and the enemy target bar.
  party: {
    fill: "linear-gradient(to bottom, #e6f7ff, #ffffff 35%, #ffffff 65%, #cdeafc)",
    ring: "#66bdf2",
    glow: "var(--xiv-party-glow)",
    track: "#0c1f33",
  },
  enemy: {
    fill: "linear-gradient(to bottom, #ffc8ca, #ffbdbf 50%, #ffb2b4)",
    ring: "#ff8989",
    glow: "#d42a32",
    track: "#471516",
  },
  neutral: {
    fill: "linear-gradient(to bottom, #f4efe2, #b9b2a2)",
    ring: "#d8d2c4",
    glow: "#ffffff",
    track: "#1d1d1d",
  },
} as const

type GaugeTone = keyof typeof GAUGE_TONES

type GaugeProps = Omit<
  React.ComponentProps<typeof MeterPrimitive>,
  "children"
> &
  VariantProps<typeof gaugeTrackVariants> & {
    tone?: GaugeTone
    children?: React.ReactNode
    trackClassName?: string
    indicatorClassName?: string
  }

function Gauge({
  className,
  style,
  tone = "hp",
  variant = "framed",
  size = "default",
  children,
  trackClassName,
  indicatorClassName,
  ...props
}: GaugeProps) {
  const colors = GAUGE_TONES[tone]
  const toneVars = {
    "--gauge-fill": colors.fill,
    "--gauge-ring": colors.ring,
    "--gauge-glow": colors.glow,
    "--gauge-track": colors.track,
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
        <MeterIndicator
          className={cn(
            gaugeIndicatorVariants({ variant }),
            indicatorClassName
          )}
        />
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
