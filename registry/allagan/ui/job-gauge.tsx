"use client"

import * as React from "react"
import { Meter } from "@ui-sdk/react/meter"
import { cn } from "cn"

import { Gauge } from "@/registry/allagan/ui/gauge"

/*
 * Simple Mode job gauges are built from the same three pieces: rows of
 * diamond or chevron stacks and a gold-rimmed bar. The tones are the
 * resource colors: blue for White Mage's lilies, pink for the blood lily.
 */
const JOB_GAUGE_TONES = {
  blue: {
    fill: "radial-gradient(circle at 50% 50%, #ffffff 0 22%, #e4f6ff 40%, #a6d4fb 72%, #6f9fd6)",
    edge: "#8faad0",
    rim: "#b4dcfd",
    glow: "rgb(130 195 255 / 80%)",
    bar: "linear-gradient(to bottom, #4d6f99, #74a4dc 22%, #5d92d0 40%, #3166a6 68%, #2b5890 86%, #344f75)",
  },
  pink: {
    // Sampled from the Blood Lily chevrons: a #fff7f5 core in a #fcadad rim
    // that fades out through #e29793 into a rose bloom.
    fill: "linear-gradient(to bottom, #fff2ef, #fff8f7 30%, #fffafb 55%, #ffeef0 85%, #ffe4e5)",
    edge: "#e29793",
    rim: "#fcb2b2",
    glow: "rgb(255 110 136 / 80%)",
    bar: "linear-gradient(to bottom, #9a4a5c, #f08cab 22%, #dc6a8e 40%, #b2405f 68%, #8f3049 86%, #6e2a3a)",
  },
  gold: {
    fill: "radial-gradient(circle at 50% 50%, #fffdf0 0 22%, #fff0b8 40%, #f2cf6a 72%, #c4952e)",
    edge: "#d9b46a",
    rim: "#ffe39a",
    glow: "rgb(255 200 90 / 75%)",
    bar: "linear-gradient(to bottom, #8e6a2a, #f7d77c 22%, #e8bb4f 40%, #bf8a28 68%, #9a6c1c 86%, #6e4c14)",
  },
  red: {
    fill: "radial-gradient(circle at 50% 50%, #fff2f0 0 22%, #ffc8c0 40%, #f0746a 72%, #b8302a)",
    edge: "#d77a70",
    rim: "#ffb3aa",
    glow: "rgb(255 90 80 / 75%)",
    bar: "linear-gradient(to bottom, #8a3a34, #f2877c 22%, #e0574c 40%, #b33328 68%, #8d2720 86%, #64201b)",
  },
} as const

type JobGaugeTone = keyof typeof JOB_GAUGE_TONES

function toneVars(tone: JobGaugeTone) {
  const colors = JOB_GAUGE_TONES[tone]
  return {
    "--job-fill": colors.fill,
    "--job-edge": colors.edge,
    "--job-rim": colors.rim,
    "--job-glow": colors.glow,
    "--gauge-fill": colors.bar,
  } as React.CSSProperties
}

/* UI SDK takes className as a string or as a function of the part's state; keep both. */
function withBase<State>(
  base: string,
  className: string | ((state: State) => string | undefined) | undefined
): string | ((state: State) => string) {
  return typeof className === "function"
    ? (state) => cn(base, className(state))
    : cn(base, className)
}

/* SVG ids must be plain: React's useId can contain characters url() rejects. */
function useSvgId() {
  return "jg" + React.useId().replace(/[^a-zA-Z0-9_-]/g, "")
}

/* A job's gauge in Simple Mode: stacks and bars in one column. */
function JobGauge({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="job-gauge"
      role="group"
      className={cn("flex w-64 flex-col select-none", className)}
      {...props}
    />
  )
}

const nub =
  "absolute z-10 size-[0.1875rem] rounded-full bg-[#d8b070] shadow-[0_0_0_1px_rgb(40_25_10/70%)]"

function DiamondPip() {
  return (
    <span
      data-slot="job-gauge-pip"
      className="relative grid h-[2.1875rem] w-[2.125rem] place-items-center group-data-[filled]/pip:drop-shadow-[0_0_3px_var(--job-glow)]"
    >
      <span
        aria-hidden="true"
        className={cn(nub, "top-px left-1/2 -translate-x-1/2")}
      />
      <span
        aria-hidden="true"
        className={cn(nub, "bottom-px left-1/2 -translate-x-1/2")}
      />
      <span
        aria-hidden="true"
        className={cn(nub, "top-1/2 right-px -translate-y-1/2")}
      />
      <span
        className={cn(
          "size-[1.375rem] rotate-45 rounded-[2px] border-2 shadow-[0_0_0_1px_rgb(0_0_0/75%),inset_0_0_0_1px_rgb(0_0_0/45%)]",
          "border-[#c5a366] bg-[rgb(0_0_0/55%)]",
          "group-data-[filled]/pip:border-(--job-edge) group-data-[filled]/pip:bg-(image:--job-fill) group-data-[filled]/pip:shadow-[0_0_0_1px_rgb(10_20_40/80%),inset_0_0_3px_rgb(255_255_255/80%)]",
          // Forced colours drop the fill: a lit lily is a solid diamond.
          "forced-colors:border-[CanvasText] forced-colors:group-data-[filled]/pip:bg-[CanvasText]"
        )}
      />
    </span>
  )
}

const chevronShape =
  "[clip-path:polygon(0_0,65%_0,100%_50%,65%_100%,0_100%,35%_50%)]"

/*
 * A chevron stack. Lit, it is a white core in a thin rim of its tone that
 * blooms outward with no dark edge (measured on the Blood Lily: 37px tall
 * at a 38px pitch under a 314px bar, right against it; drawn here at the
 * 256px bar's scale). The core fills 0.8 of the chevron's height: its rim
 * is 2 of 17.5px at the top, then #e29793 fading to dark within 3.5px
 * outside. In forced colours, where backgrounds are dropped, an empty
 * chevron is an outline and a lit one is filled.
 */
function ChevronPip() {
  return (
    <span
      data-slot="job-gauge-pip"
      className="relative -mr-1 block h-[1.875rem] w-[2.1875rem] [filter:drop-shadow(0_0_1px_rgb(60_20_20/95%))] group-data-[filled]/pip:[filter:drop-shadow(0_0_2px_var(--job-glow))_drop-shadow(0_0_6px_var(--job-glow))]"
    >
      <span
        className={cn(
          "absolute inset-0 bg-[#7a5a3a] group-data-[filled]/pip:bg-(--job-edge) forced-colors:bg-[CanvasText]",
          chevronShape
        )}
      />
      <span
        className={cn(
          "absolute inset-[0.1875rem] bg-[rgb(20_10_10/85%)] group-data-[filled]/pip:inset-px group-data-[filled]/pip:bg-(--job-rim) forced-colors:bg-[Canvas]",
          chevronShape
        )}
      />
      <span
        className={cn(
          "absolute inset-[0.1875rem] hidden bg-(image:--job-fill) blur-[0.4px] group-data-[filled]/pip:block forced-colors:bg-[CanvasText]",
          chevronShape
        )}
      />
      <span
        aria-hidden="true"
        className="absolute inset-0 bg-[#d8b070] [clip-path:polygon(0_0,12%_0,26%_20%,14%_20%)]"
      />
      <span
        aria-hidden="true"
        className="absolute inset-0 bg-[#d8b070] [clip-path:polygon(0_100%,12%_100%,26%_80%,14%_80%)]"
      />
    </span>
  )
}

type JobGaugeStacksProps = Omit<
  React.ComponentProps<typeof Meter>,
  "value" | "max" | "min"
> & {
  /* Stacks held: rounded to whole stacks and kept between 0 and max. */
  value: number
  /* Stacks the row holds, 1 to 10 (no job gauge has more). */
  max: number
  shape?: "diamond" | "chevron"
  tone?: JobGaugeTone
}

const MAX_STACKS = 10

/*
 * Whole stacks, decided once for the drawing and the meter alike, as the
 * drawn gauges round theirs: 1.2 of 3 is one lit pip, read "1 of 3". A
 * value that isn't a finite number holds none; a max that isn't is 1.
 */
function wholeStacks(value: number, max: number) {
  const total = Number.isFinite(max)
    ? Math.min(MAX_STACKS, Math.max(1, Math.round(max)))
    : 1
  const held = clamp(Math.round(value), total)
  return { held, total }
}

/* A row of stacks, like White Mage's lilies (diamonds) or blood lily (chevrons). */
function JobGaugeStacks({
  value,
  max,
  shape = "diamond",
  tone = "blue",
  className,
  style,
  children,
  ...props
}: JobGaugeStacksProps) {
  const vars = toneVars(tone)
  const Pip = shape === "diamond" ? DiamondPip : ChevronPip
  const { held, total } = wholeStacks(value, max)
  return (
    <Meter
      value={held}
      min={0}
      max={total}
      getValueLabel={(current) => `${current} of ${total}`}
      data-shape={shape}
      data-tone={tone}
      className={withBase(
        cn(
          "relative flex items-center",
          shape === "diamond" ? "z-10 pl-1" : "pl-2.5"
        ),
        className
      )}
      style={(state) => ({
        ...vars,
        ...(typeof style === "function" ? style(state) : style),
      })}
      {...props}
    >
      {(state) => (
        <>
          {typeof children === "function" ? children(state) : children}
          {Array.from({ length: total }, (_, index) => (
            <span
              key={index}
              aria-hidden="true"
              data-filled={index < held ? "" : undefined}
              className="group/pip contents"
            >
              <Pip />
            </span>
          ))}
        </>
      )}
    </Meter>
  )
}

/*
 * The gold-rimmed bar, like the lily timer. Value and max work like Gauge's.
 * On the guide's timer the rim is a lit tube, 4px a side at 1x: a dark outer
 * line, then champagne gold (#dab277), mid bronze (#6e5335) and a dark line
 * along the top; along the bottom the gold (#d7ae76) is the inner line and
 * the bronze (#6b5032) the outer. The fill sits inside all of it, half the
 * bar's height.
 */
function JobGaugeBar({
  tone = "blue",
  className,
  style,
  trackClassName,
  indicatorClassName,
  ...props
}: Omit<React.ComponentProps<typeof Gauge>, "tone" | "variant" | "size"> & {
  tone?: JobGaugeTone
}) {
  const vars = toneVars(tone)
  return (
    <Gauge
      data-tone={tone}
      tone="neutral"
      variant="glow"
      className={className}
      trackClassName={cn(
        "h-[1.375rem] rounded-full border-2 border-x-[#a88a5a] border-t-[#dab277] border-b-[#6b5032] bg-[linear-gradient(to_bottom,#3a2a20,#544338_22%,#4b3a31_40%,#2d1c13_68%,#31251b)] p-[3px] shadow-[0_0_0_1px_rgb(0_0_0/80%),inset_0_2px_0_#6e5335,inset_0_-2px_0_#d2a872,inset_2px_0_0_#7a6143,inset_-2px_0_0_#7a6143] forced-colors:border-[CanvasText] forced-colors:bg-[Canvas]",
        trackClassName
      )}
      indicatorClassName={cn(
        "relative rounded-l-full rounded-r-none shadow-[inset_0_0_0_1px_rgb(0_0_0/25%)] after:absolute after:inset-0 after:rounded-[inherit] after:bg-linear-to-r after:from-black/35 after:via-transparent after:via-45% after:to-white/30 forced-colors:bg-[CanvasText]",
        indicatorClassName
      )}
      style={(state) => ({
        ...vars,
        ...(typeof style === "function" ? style(state) : style),
      })}
      {...props}
    />
  )
}

/* Screen-reader values for the drawn gauges, which are pictures. */
function HiddenMeter({
  label,
  value,
  max,
  unit,
}: {
  label: string
  value: number
  max: number
  unit?: string
}) {
  return (
    <Meter
      value={value}
      min={0}
      max={max}
      aria-label={label}
      getValueLabel={(current) =>
        unit ? `${current} ${unit}` : `${current} of ${max}`
      }
      className="sr-only"
    />
  )
}

/* Kept between 0 and max; anything that isn't a finite number is 0. */
function clamp(value: number, max: number) {
  return Number.isFinite(value) ? Math.min(max, Math.max(0, value)) : 0
}

const LILY_OUTLINE =
  "M-40-72 30-80 64-50 74 8 84 52 52 40 36 76 8 50-14 82-30 48-62 66-58 28-84 30-64-12-64-50Z"

/*
 * A faceted crystal bell, one of White Mage's lilies, centered on 0,0 with
 * its spiked rim at the bottom.
 */
/* The sky-blue bloom a lily throws into the dark around it, drawn under all of them. */
function LilyBloom({ id, transform }: { id: string; transform: string }) {
  return (
    <g transform={transform}>
      <path
        transform="scale(1.12)"
        d={LILY_OUTLINE}
        fill="#4ea8ff"
        opacity=".6"
        filter={`url(#${id}-bloom)`}
      />
      {/* A tighter, brighter rim of light hugging the crystal's edge. */}
      <path
        transform="scale(1.06)"
        d={LILY_OUTLINE}
        fill="#7cc4ff"
        opacity=".85"
        filter={`url(#${id}-soft)`}
      />
    </g>
  )
}

/*
 * Sampled on the guide's two lilies: deep facets #314690 to #3f4f9a, mid
 * blues #466eac to #5284c5, sky-blue facets #5f9fbe to #6ba9df and lavender
 * glints #b5bdf6 to #c9baf0, with a few peach-pink sparks.
 */
function Lily({ id, transform }: { id: string; transform: string }) {
  return (
    <g transform={transform}>
      <path
        d={LILY_OUTLINE}
        fill={`url(#${id}-lily)`}
        stroke="#13245a"
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <path d="M-40-72 30-80 64-50-4-38-64-50Z" fill="#c4bdf2" opacity=".8" />
      <path d="M-64-50-4-38-12 30-64-12Z" fill="#5a86d0" opacity=".75" />
      <path d="M-4-38 64-50 74 8-12 30Z" fill="#4668b4" opacity=".8" />
      <path d="M-64-12-12 30-30 48-58 28Z" fill="#3a5098" opacity=".75" />
      <path d="M-12 30 74 8 52 40 8 50Z" fill="#2f4289" opacity=".85" />
      {/* Small diamond facets that catch the light. */}
      <path d="M-30-30-14-44 2-30-14-16Z" fill="#6ba9df" opacity=".9" />
      <path d="M22-30 40-40 52-24 34-14Z" fill="#5f9fbe" opacity=".85" />
      <path d="M-46 4-32-8-20 6-34 18Z" fill="#6ba9df" opacity=".7" />
      <path d="M20 18 34 8 46 20 32 30Z" fill="#8cadc3" opacity=".6" />
      <path d="M-22-18-4-30 10-14-8-2Z" fill="#f2b8c8" opacity=".8" />
      <path d="M28 0 42-8 46 6 32 12Z" fill="#e8a6c0" opacity=".6" />
      <path d="M-50-34-40-40-36-26-46-22Z" fill="#ffffff" opacity=".9" />
      <path d="M14-62 30-66 34-56 18-52Z" fill="#ffffff" opacity=".7" />
      <path d="M50-44 58-48 62-38 54-34Z" fill="#e6eeff" opacity=".7" />
      {/* Pale edges where the facets meet. */}
      <path
        d="M-64-50-4-38 64-50M-4-38-12 30M-64-12-12 30 74 8M-12 30 8 50M-30 48-12 30"
        fill="none"
        stroke="#c8d8ff"
        strokeWidth="2.5"
        strokeLinejoin="round"
        opacity=".5"
      />
    </g>
  )
}

/* The silver star a lily hangs from; it stays when the lily is spent. */
function Calyx({ x, y }: { x: number; y: number }) {
  return (
    <path
      transform={`translate(${x} ${y})`}
      d="M0-20 6-6 22-8 10 4 16 20 0 10-16 20-10 4-22-8-6-6Z"
      fill="#eef0f2"
      stroke="#3a3d42"
      strokeWidth="3"
      strokeLinejoin="round"
    />
  )
}

/*
 * The blood lily: a pink star that blooms as it fills. Its three stages
 * grow the petals; an empty blood lily is a small grey bud.
 */
function BloodLily({ id, stage }: { id: string; stage: number }) {
  const scale = [0.38, 0.62, 0.82, 1][stage]
  const petals = [118, 96, 112, 92, 120, 98, 108, 94]
  return (
    <g transform={`translate(678 702) scale(${scale})`}>
      {petals.map((length, index) => (
        <path
          key={index}
          transform={`rotate(${index * 45 - 12})`}
          d={`M0 0C40-24 30-${length * 0.72} 0-${length}-30-${length * 0.72}-40-24 0 0Z`}
          fill={stage ? `url(#${id}-blood)` : "#7d7f86"}
          stroke={stage ? "#8e2350" : "#3a3c40"}
          strokeWidth="4"
          strokeLinejoin="round"
        />
      ))}
      {stage
        ? petals.map((length, index) => (
            <path
              key={index}
              transform={`rotate(${index * 45 - 12})`}
              d={`M0-18C6-40 6-${length * 0.6} 0-${length * 0.86}`}
              fill="none"
              stroke="#ffe2ee"
              strokeWidth="6"
              strokeLinecap="round"
              opacity=".7"
            />
          ))
        : null}
      <circle r="26" fill={stage ? "#f58ab4" : "#8e9096"} />
      <circle cx="-6" cy="-8" r="9" fill="#ffffff" opacity=".55" />
    </g>
  )
}

/* Where each lily hangs: the lowest fills first. */
const LILY_SLOTS = [
  { bell: "translate(246 552) rotate(14) scale(1.02)", calyx: [300, 462] },
  { bell: "translate(424 414) rotate(10) scale(.94)", calyx: [492, 334] },
  { bell: "translate(562 252) rotate(6) scale(.86)", calyx: [604, 176] },
] as const

/* The curling tendrils at the vine's foot: a wide loop, a tight spiral inside
   it, a curl in the middle and the fork that reaches for the blood lily. */
const TENDRILS = [
  "M318 664C258 692 220 760 262 800 302 834 352 792 326 764",
  "M292 724C276 744 286 772 310 770 330 768 330 744 312 742",
  "M366 618C424 638 434 700 392 720 362 734 344 704 370 694",
  "M470 612C526 600 586 612 626 652",
  "M502 640C470 670 478 700 512 700",
  "M540 606C560 580 594 578 600 600 604 616 588 624 578 614",
]

/* The vine's lower path, bottom to top, which the lily timer lights up. */
const VINE_GLOW =
  "M292 800C240 782 222 722 268 682 300 656 334 628 382 600 432 556 500 522 560 490 622 452 662 382 668 300 670 222 650 142 610 82"

/* A drawn picture with its own accessible name, so it takes no children. */
type JobGaugeWhiteMageProps = Omit<React.ComponentProps<"div">, "children"> & {
  /* Lilies ready to spend, 0 to 3. */
  lilies: number
  /* The blood lily's bloom, 0 to 3. */
  bloodLily: number
  /* The lily timer, 0 to 100: the glow climbing the vine. */
  timer: number
}

/*
 * White Mage's Healing Gauge as the game draws it by default: a silver vine
 * with crystal lilies hanging from it, a pink blood lily at its foot and a
 * blue glow that climbs the vine as the next lily grows.
 */
function JobGaugeWhiteMage({
  lilies,
  bloodLily,
  timer,
  className,
  ...props
}: JobGaugeWhiteMageProps) {
  const id = useSvgId()
  const lit = clamp(Math.round(lilies), 3)
  const stage = clamp(Math.round(bloodLily), 3)
  const glow = clamp(timer, 100)
  return (
    <div
      data-slot="job-gauge-white-mage"
      role="group"
      aria-label="Healing Gauge"
      className={cn(
        "relative inline-block aspect-[840/870] w-[14.375rem] select-none",
        className
      )}
      {...props}
    >
      <HiddenMeter label="Lilies" value={lit} max={3} />
      <HiddenMeter label="Lily timer" value={glow} max={100} unit="%" />
      <HiddenMeter label="Blood Lily" value={stage} max={3} />
      <svg
        viewBox="0 0 840 870"
        aria-hidden="true"
        className="absolute inset-0 size-full overflow-visible"
      >
        <defs>
          <linearGradient id={`${id}-silver`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset=".45" stopColor="#cfd2d6" />
            <stop offset="1" stopColor="#8a8e94" />
          </linearGradient>
          <radialGradient id={`${id}-lily`} cx=".4" cy=".35" r=".75">
            <stop offset="0" stopColor="#b9cdf6" />
            <stop offset=".5" stopColor="#4e72c0" />
            <stop offset="1" stopColor="#2c3f88" />
          </radialGradient>
          <linearGradient id={`${id}-blood`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#ffc2da" />
            <stop offset=".45" stopColor="#f2709f" />
            <stop offset="1" stopColor="#c4386c" />
          </linearGradient>
          <filter
            id={`${id}-blur`}
            x="-20%"
            y="-20%"
            width="140%"
            height="140%"
          >
            <feGaussianBlur stdDeviation="14" />
          </filter>
          <filter
            id={`${id}-soft`}
            x="-20%"
            y="-20%"
            width="140%"
            height="140%"
          >
            <feGaussianBlur stdDeviation="4" />
          </filter>
          <filter
            id={`${id}-bloom`}
            x="-50%"
            y="-50%"
            width="200%"
            height="200%"
          >
            <feGaussianBlur stdDeviation="16" />
          </filter>
        </defs>

        {glow > 0 ? (
          <g fill="none" strokeLinecap="round">
            <path
              d={VINE_GLOW}
              pathLength={100}
              strokeDasharray={`${glow} 100`}
              stroke="#1f7dff"
              strokeWidth="58"
              filter={`url(#${id}-blur)`}
            />
            <path
              d={VINE_GLOW}
              pathLength={100}
              strokeDasharray={`${glow} 100`}
              stroke="#7cc4ff"
              strokeWidth="18"
              filter={`url(#${id}-soft)`}
            />
          </g>
        ) : null}

        {LILY_SLOTS.slice(0, lit).map((slot, index) => (
          <LilyBloom key={index} id={id} transform={slot.bell} />
        ))}

        {/* Taupe-silver tendrils curling at the vine's foot, haloed blue
            while the timer runs. Sampled on the guide at #888878 to #8a9587,
            about 3px wide in a #2576cf to #429bed glow. */}
        {glow > 0 ? (
          <g
            fill="none"
            stroke="#2a8cff"
            strokeWidth="26"
            strokeLinecap="round"
            opacity=".8"
            filter={`url(#${id}-soft)`}
          >
            {TENDRILS.map((d) => (
              <path key={d} d={d} />
            ))}
          </g>
        ) : null}
        <g fill="none" stroke="#1d2a36" strokeWidth="15" strokeLinecap="round">
          {TENDRILS.map((d) => (
            <path key={d} d={d} />
          ))}
        </g>
        <g fill="none" stroke="#8c8d80" strokeWidth="9" strokeLinecap="round">
          {TENDRILS.map((d) => (
            <path key={d} d={d} />
          ))}
        </g>

        {/* The silver vine: outline, body, then a highlight. */}
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          {[
            ["#3a3d42", 6],
            [`url(#${id}-silver)`, 0],
          ].map(([stroke, extra]) => (
            <g key={String(stroke)} stroke={String(stroke)}>
              <path
                d="M300 126C360 96 450 82 530 88 600 92 640 130 655 200 668 270 662 350 630 420 600 470 560 496 515 520"
                strokeWidth={30 + Number(extra)}
              />
              <path
                d="M610 62C650 102 680 220 668 320"
                strokeWidth={16 + Number(extra)}
              />
              <path
                d="M560 490C500 522 430 556 380 600 340 636 314 672 310 704"
                strokeWidth={40 + Number(extra)}
              />
              <path
                d="M590 94C602 60 580 40 554 50 576 28 628 40 626 76"
                strokeWidth={18 + Number(extra)}
              />
              <path
                d="M640 300C600 298 540 302 494 330"
                strokeWidth={9 + Number(extra)}
              />
              <path
                d="M472 524C420 480 360 452 304 458"
                strokeWidth={9 + Number(extra)}
              />
            </g>
          ))}
          <path
            d="M320 116C380 92 450 84 530 90 590 94 630 126 646 196"
            stroke="#ffffff"
            strokeWidth="8"
            opacity=".85"
          />
        </g>

        {/* The leafy flourish at the top of the vine. */}
        <g
          fill={`url(#${id}-silver)`}
          stroke="#3a3d42"
          strokeWidth="5"
          strokeLinejoin="round"
        >
          <path d="M318 114C270 102 222 118 196 148 150 184 96 234 36 292 96 268 140 262 176 262 184 284 214 290 230 270 244 284 272 278 278 256 302 250 316 220 320 188Z" />
          <path d="M290 112C280 72 264 42 268 12 288 42 302 74 308 110Z" />
          <path d="M440 98C432 80 428 64 432 52 446 68 456 84 460 98Z" />
          <path d="M436 806C468 770 520 756 552 774 522 782 502 800 490 820 472 826 450 820 436 806Z" />
          <path d="M440 140C452 128 470 128 478 142 466 150 470 164 482 176 462 176 444 164 440 140Z" />
          <path d="M196 140C214 120 240 118 252 132 236 140 226 156 224 172Z" />
        </g>

        {LILY_SLOTS.map((slot, index) => (
          <g key={index}>
            {index < lit ? <Lily id={id} transform={slot.bell} /> : null}
            <Calyx x={slot.calyx[0]} y={slot.calyx[1]} />
          </g>
        ))}

        <BloodLily id={id} stage={stage} />
      </svg>
    </div>
  )
}

/*
 * One sword guard of the Sen gauge, engraved for its sen. The view box is the
 * reference at 3×: Getsu's guard spans x82–151 and y73–140 there, so its
 * centre is (116.5, 106.5) with a rim 34px out; Setsu's spans x125–195.
 */
const SEN = {
  setsu: { x: 485, y: 100, r: 102, glow: "#bfe8ff", label: "Setsu" },
  getsu: { x: 350, y: 320, r: 98, glow: "#7fa2ff", label: "Getsu" },
  ka: { x: 620, y: 310, r: 68, glow: "#ff8fb0", label: "Ka" },
} as const

type Sen = keyof typeof SEN

function Tsuba({ id, sen, lit }: { id: string; sen: Sen; lit: boolean }) {
  const { x, y, r, glow } = SEN[sen]
  const body =
    sen === "ka" ? (
      <g>
        {[0, 1, 2, 3, 4].map((petal) => {
          const angle = ((petal * 72 - 90) * Math.PI) / 180
          return (
            <circle
              key={petal}
              cx={x + Math.cos(angle) * 62}
              cy={y + Math.sin(angle) * 62}
              r="42"
            />
          )
        })}
        <circle cx={x} cy={y} r={r} />
      </g>
    ) : (
      <circle cx={x} cy={y} r={r} />
    )
  return (
    <g
      filter={lit ? `url(#${id}-glow-${sen})` : undefined}
      data-lit={lit ? "" : undefined}
    >
      <mask id={`${id}-cut-${sen}`}>
        <rect width="990" height="675" fill="#fff" />
        {sen === "setsu"
          ? [45, 135, 225, 315].map((deg) => {
              const angle = (deg * Math.PI) / 180
              return (
                <circle
                  key={deg}
                  cx={x + Math.cos(angle) * 100}
                  cy={y + Math.sin(angle) * 100}
                  r="24"
                  fill="#000"
                />
              )
            })
          : null}
        {sen === "getsu" ? (
          <>
            <circle cx={x + 24} cy={y - 8} r="84" fill="#000" />
            <circle cx={x + 30} cy={y + 10} r="64" fill="#fff" />
          </>
        ) : null}
        <path
          d={`M${x - 13} ${y + 42}V${y - 24}Q${x} ${y - 50} ${x + 13} ${y - 24}V${y + 42}Z`}
          fill="#000"
        />
      </mask>
      <g mask={`url(#${id}-cut-${sen})`}>
        <g
          fill="#0e0e0f"
          transform={`translate(${x} ${y}) scale(1.05) translate(${-x} ${-y})`}
        >
          {body}
        </g>
        {/* The raised rim follows the cut silhouette, notches and slot
            included, so it is drawn by a filter on the masked iron. */}
        <g filter={`url(#${id}-rim)`}>
          <g fill={`url(#${id}-iron)`} mask={`url(#${id}-cut-${sen})`}>
            {body}
          </g>
        </g>
        {lit ? (
          <g fill={glow} opacity=".55">
            {body}
          </g>
        ) : null}
        <g
          fill="none"
          stroke={lit ? "#ffffff" : "#8c8c90"}
          strokeWidth="4"
          strokeLinecap="round"
          opacity=".7"
        >
          {sen === "setsu" ? (
            <>
              <path
                d={`M${x - 52} ${y - 52}l16 10 16-10M${x + 20} ${y - 52}l16 10 16-10`}
              />
              <path
                d={`M${x - 52} ${y + 40}l16-10 16 10M${x + 20} ${y + 40}l16-10 16 10`}
              />
              <path d={`M${x - 20} ${y - 72}h40M${x - 20} ${y + 66}h40`} />
            </>
          ) : sen === "getsu" ? (
            <>
              <path
                d={`M${x + 30} ${y - 40}q30 10 34 40M${x + 34} ${y + 10}q24 6 26 34M${x + 26} ${y + 50}q14 14 6 34`}
              />
            </>
          ) : (
            <>
              <circle cx={x - 58} cy={y - 6} r="20" />
              <path
                d={`M${x + 20} ${y - 60}l30 24M${x + 36} ${y + 30}l22 18M${x - 40} ${y + 50}l20-12`}
              />
            </>
          )}
        </g>
      </g>
    </g>
  )
}

/*
 * The katana's blade and its darker back, in the view box's units (3 to a
 * reference pixel). The top edge is shared; the back ends at the ridge line,
 * 3px under it.
 */
const BLADE_TOP =
  "M282 531C380 534 520 539 600 538 690 537 790 531 840 525 880 520 905 518 924 513 938 509 946 503 954 503"
const BLADE =
  BLADE_TOP +
  "C960 503 964 506 962 510 957 518 950 525 936 531 926 536 918 538 912 540 890 545 868 548 840 552 760 562 680 567 600 567 480 567 380 564 282 557Z"
const BLADE_BACK =
  BLADE_TOP +
  "C946 508 935 516 915 523 890 530 870 532 840 534 760 541 680 548 600 548 480 547 380 543 282 540Z"

/* A drawn picture with its own accessible name, so it takes no children. */
type JobGaugeSamuraiProps = Omit<React.ComponentProps<"div">, "children"> & {
  /* The sen held: Setsu, Getsu and Ka. */
  sen?: Partial<Record<Sen, boolean>>
  /* Kenki, 0 to 100, shown on the blade and as a number over the hilt. */
  kenki: number
  /* Meditation stacks, 0 to 3. */
  meditation: number
}

/*
 * Samurai's gauges: the three sword guards of the Sen gauge, then the Kenki
 * gauge as a katana with its value over the hilt and the meditation
 * diamonds beneath it.
 */
function JobGaugeSamurai({
  sen = {},
  kenki,
  meditation,
  className,
  ...props
}: JobGaugeSamuraiProps) {
  const id = useSvgId()
  const value = clamp(Math.round(kenki), 100)
  const stacks = clamp(Math.round(meditation), 3)
  const held = (Object.keys(SEN) as Sen[]).filter((key) => sen[key])
  return (
    <div
      data-slot="job-gauge-samurai"
      role="group"
      aria-label="Samurai gauges"
      className={cn(
        "relative inline-block aspect-[990/675] w-[16.875rem] select-none",
        className
      )}
      {...props}
    >
      <Meter
        value={held.length}
        min={0}
        max={3}
        aria-label="Sen Gauge"
        getValueLabel={() =>
          held.length
            ? `${held.map((key) => SEN[key].label).join(", ")}, ${held.length} of 3`
            : "No sen, 0 of 3"
        }
        className="sr-only"
      />
      <HiddenMeter label="Kenki Gauge" value={value} max={100} />
      <HiddenMeter label="Meditation" value={stacks} max={3} />
      <svg
        viewBox="0 0 990 675"
        aria-hidden="true"
        className="absolute inset-0 size-full overflow-visible"
      >
        <defs>
          <radialGradient id={`${id}-iron`} cx=".38" cy=".32" r=".8">
            <stop offset="0" stopColor="#6e6e72" />
            <stop offset=".5" stopColor="#333336" />
            <stop offset="1" stopColor="#151517" />
          </radialGradient>
          <linearGradient id={`${id}-blade`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#b9bab9" />
            <stop offset=".6" stopColor="#a6a8a6" />
            <stop offset="1" stopColor="#999b99" />
          </linearGradient>
          <linearGradient id={`${id}-kenki`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#a8231b" />
            <stop offset="1" stopColor="#ff7a45" />
          </linearGradient>
          <radialGradient id={`${id}-med`} cx=".5" cy=".5" r=".6">
            <stop offset="0" stopColor="#f6dcff" />
            <stop offset=".5" stopColor="#b47af2" />
            <stop offset="1" stopColor="#6a2aa6" />
          </radialGradient>
          {(Object.keys(SEN) as Sen[]).map((key) => (
            <filter
              key={key}
              id={`${id}-glow-${key}`}
              x="-30%"
              y="-30%"
              width="160%"
              height="160%"
            >
              <feDropShadow
                dx="0"
                dy="0"
                stdDeviation="10"
                floodColor={SEN[key].glow}
              />
            </filter>
          ))}
          {/* The guards' raised rim, measured across Setsu's left edge
              and top: a dark outline, a 1px rim (#302f30 on the sides,
              #616361 lit along the top, #494949 along the bottom), a 1px
              groove (#121212), then the iron. 3 units are 1px of the
              reference. */}
          <filter
            id={`${id}-rim`}
            x="-5%"
            y="-5%"
            width="110%"
            height="110%"
            colorInterpolationFilters="sRGB"
          >
            <feMorphology
              in="SourceAlpha"
              operator="erode"
              radius="5"
              result="inner"
            />
            <feMorphology
              in="SourceAlpha"
              operator="erode"
              radius="8"
              result="core"
            />
            <feComposite
              in="SourceAlpha"
              in2="inner"
              operator="out"
              result="ring"
            />
            <feComposite in="inner" in2="core" operator="out" result="groove" />
            <feOffset in="SourceAlpha" dy="5" result="down" />
            <feComposite
              in="SourceAlpha"
              in2="down"
              operator="out"
              result="top"
            />
            <feOffset in="SourceAlpha" dy="-5" result="up" />
            <feComposite
              in="SourceAlpha"
              in2="up"
              operator="out"
              result="bottom"
            />
            <feFlood floodColor="#121213" />
            <feComposite in2="groove" operator="in" result="grooveInk" />
            <feFlood floodColor="#353538" />
            <feComposite in2="ring" operator="in" result="ringInk" />
            <feFlood floodColor="#4b4b4e" />
            <feComposite in2="bottom" operator="in" result="bottomInk" />
            <feFlood floodColor="#68696c" />
            <feComposite in2="top" operator="in" result="topInk" />
            <feMerge>
              <feMergeNode in="SourceGraphic" />
              <feMergeNode in="grooveInk" />
              <feMergeNode in="ringInk" />
              <feMergeNode in="bottomInk" />
              <feMergeNode in="topInk" />
            </feMerge>
          </filter>
          <clipPath id={`${id}-blade-clip`}>
            <path d={BLADE} />
          </clipPath>
        </defs>

        {(Object.keys(SEN) as Sen[]).map((key) => (
          <Tsuba key={key} id={id} sen={key} lit={Boolean(sen[key])} />
        ))}

        {/* The tassel, then the hilt with its diamond wrap. */}
        <g fill="none" strokeLinecap="round">
          <path
            d="M22 524C20 560 26 600 30 640"
            stroke="#1b2633"
            strokeWidth="7"
          />
          <path
            d="M30 600 20 650M30 600 32 655M30 600 42 648"
            stroke="#2c3e52"
            strokeWidth="4"
          />
        </g>
        <circle
          cx="23"
          cy="576"
          r="8"
          fill="#4d8aa6"
          stroke="#10222c"
          strokeWidth="3"
        />
        <path
          d="M24 500 256 516V550L24 536Z"
          fill="#231a1a"
          stroke="#0c0909"
          strokeWidth="4"
        />
        <g fill="none" stroke="#8d8a86" strokeWidth="3" opacity=".75">
          {Array.from({ length: 9 }, (_, index) => {
            const x = 38 + index * 25
            const top = 501 + index * 1.7
            return (
              <path key={index} d={`M${x} ${top + 2}l12 16-12 16-12-16Z`} />
            )
          })}
        </g>
        <path
          d="M8 496H30V540H8Z"
          fill="#c9a46b"
          stroke="#3b2a10"
          strokeWidth="4"
        />
        {/* The guard, seen edge on, then the habaki. On the reference the
            guard is a thin gold bar 3–4px wide (x84–88, rows 165–196) and
            the habaki a 5×12px collar (x89–93, rows 174–185) where the
            blade begins at x94. */}
        <ellipse
          cx="258.5"
          cy="541.5"
          rx="7"
          ry="46.5"
          fill="#a9874f"
          stroke="#2e2010"
          strokeWidth="4"
        />
        <path
          d="M267 521H283V559H267Z"
          fill="#d6b778"
          stroke="#3b2a10"
          strokeWidth="3"
        />

        {/* The blade, filling red from the hilt as Kenki builds. Its edges
            are traced from the reference: 9–10px of steel from the habaki
            to x280 (rows 177–186 at x100, 179–189 at x200, 175–184 at
            x280), then the tip rising to row 168 at x313–318 and ending at
            x321. Across it the reference runs dark to light: a 3px grey
            back (#4c4b4c), a bright ridge line (#e0dde0), then the pale
            steel down to the edge (#a6a8a6), in a 1px dark outline. */}
        <path
          d={BLADE}
          fill="none"
          stroke="#1d1c1e"
          strokeWidth="6"
          strokeLinejoin="round"
        />
        <path d={BLADE} fill={`url(#${id}-blade)`} />
        {value > 0 ? (
          <rect
            x="282"
            y="490"
            width={(680 * value) / 100}
            height="90"
            fill={`url(#${id}-kenki)`}
            opacity=".85"
            clipPath={`url(#${id}-blade-clip)`}
          />
        ) : null}
        <path d={BLADE_BACK} fill="#4b4b4c" />
        <path
          d="M282 541.5C380 544 480 547.5 600 549 680 549 760 542 840 535.5 880 532 900 527 915 524 930 520 942 512 950 507"
          fill="none"
          stroke="#e4e2e4"
          strokeWidth="3"
        />
        <path
          d="M300 554C420 561 540 564.5 600 564.5 700 563 790 556 840 549.5 870 546 900 540 920 535"
          fill="none"
          stroke="#ffffff"
          strokeWidth="3"
          opacity=".3"
        />

        {/* The meditation diamonds on their dark plate. */}
        <path
          d="M36 592C100 566 206 570 276 594 236 644 120 652 36 628Z"
          fill="#15151b"
          opacity=".85"
        />
        <circle
          cx="268"
          cy="612"
          r="7"
          fill="#c0303a"
          stroke="#2a0a0c"
          strokeWidth="3"
        />
        {[
          [97, 602],
          [162, 594],
          [222, 610],
        ].map(([cx, cy], index) => (
          <path
            key={index}
            d={`M${cx - 50} ${cy}L${cx} ${cy - 32} ${cx + 50} ${cy} ${cx} ${cy + 32}Z`}
            fill={index < stacks ? `url(#${id}-med)` : "#271c3a"}
            stroke="#c9a46b"
            strokeWidth="5"
            strokeLinejoin="round"
          />
        ))}
      </svg>
      {/* The game sets the Kenki number on a soft dark backing: in the
          reference a 44×20px patch of #131518 over the #2e313a floor. Its
          0 is heavy and wider than tall, 15×11px with 3–4px sides round a
          6×5 hole, 0.66 along the hilt and 6–8px above it: Michroma at
          11px, widened 1.2 times and stroked, comes to 12×9 at this scale. */}
      <span
        aria-hidden="true"
        className="absolute top-[65%] left-[10.75%] grid h-[8.5%] w-[14.5%] place-items-center bg-[radial-gradient(closest-side,rgb(0_0_0/70%),rgb(0_0_0/60%)_70%,transparent)] font-xiv-numeric text-[0.6875rem] leading-none text-white tabular-nums [-webkit-text-stroke:0.6px_currentColor] xiv-hud-outline"
      >
        <span className="inline-block scale-x-[1.2]">{value}</span>
      </span>
    </div>
  )
}

/*
 * Black Mage, measured on grok-job-gauge-machinist-02 (a level 100 Black Mage
 * at rest). The view box is that crop's own pixels. Which part shows what
 * follows the job guides (Icy Veins, The Balance, the console games wiki's
 * Elemental Gauge page): the three spikes at the top are the Astral Fire or
 * Umbral Ice stacks, the arrows at the crescent's lower left the Umbral
 * Hearts, the crystal on the left Paradox, the dial at the lower right the
 * meter that builds a Polyglot, and the crystals under it the Polyglots.
 * The crest above is the Astral Gauge's six Astral Soul stacks.
 */
const BLM = {
  crest: { x: 116.7, y: 30.8 },
  /* The crescent is the outer circle less the inner one; they almost meet
     at the upper right, where the gap between its two points opens. */
  outer: { x: 108.75, y: 166.25, r: 60 },
  inner: { x: 112.4, y: 158.47, r: 51.02 },
  tips: [
    [100.6, 108.75],
    [161.25, 136.25],
  ],
  orb: { x: 108.75, y: 163.75, r: 22.5 },
  dial: { x: 111.25, y: 167.5 },
  polyglots: [110, 135, 160],
} as const

type BlackMageElement = "fire" | "ice"

const BLM_GLOW = {
  fire: "#ff8a3c",
  ice: "#7cc8ff",
  heart: "#9fd6ff",
  polyglot: "#ff6ec7",
  soul: "#ff7a45",
  paradox: "#ffe0f6",
} as const

function polar(cx: number, cy: number, r: number, degrees: number) {
  const angle = (degrees * Math.PI) / 180
  return [
    Math.round((cx + r * Math.cos(angle)) * 100) / 100,
    Math.round((cy + r * Math.sin(angle)) * 100) / 100,
  ] as const
}

/* An annular sector, for the dial's bands and the Umbral Heart plates. */
function sector(
  cx: number,
  cy: number,
  r0: number,
  r1: number,
  from: number,
  to: number
) {
  const [ax, ay] = polar(cx, cy, r1, from)
  const [bx, by] = polar(cx, cy, r1, to)
  const [c, d] = polar(cx, cy, r0, to)
  const [e, f] = polar(cx, cy, r0, from)
  const large = Math.abs(to - from) > 180 ? 1 : 0
  return `M${ax} ${ay}A${r1} ${r1} 0 ${large} 1 ${bx} ${by}L${c} ${d}A${r0} ${r0} 0 ${large} 0 ${e} ${f}Z`
}

/* A needle from one point to another, widest a little before its middle. */
function needle(
  [x0, y0]: readonly [number, number],
  [x1, y1]: readonly [number, number],
  width: number
) {
  const dx = x1 - x0
  const dy = y1 - y0
  const length = Math.hypot(dx, dy)
  const nx = (-dy / length) * width
  const ny = (dx / length) * width
  const mx = x0 + dx * 0.45
  const my = y0 + dy * 0.45
  const p = (n: number) => Math.round(n * 100) / 100
  return `M${p(x0)} ${p(y0)}L${p(mx + nx)} ${p(my + ny)}L${p(x1)} ${p(y1)}L${p(mx - nx)} ${p(my - ny)}Z`
}

const CREST_ANGLES = [-90, -30, 30, 90, 150, 210]
/* The engraved triangle in each crest circle points down, except the two
   lower side circles, whose point up. */
const CREST_POINTS_UP = [false, false, true, false, true, false]

/* The Astral Fire or Umbral Ice spikes, crossing the crescent's top point. */
const BLM_SPIKES = [
  [
    [46.25, 103.1],
    [87.5, 143.75],
  ],
  [
    [41.9, 131.25],
    [75, 146.9],
  ],
  [
    [75, 101.9],
    [89.4, 128.75],
  ],
] as const

/* A drawn picture with its own accessible name, so it takes no children. */
type JobGaugeBlackMageProps = Omit<React.ComponentProps<"div">, "children"> & {
  /* Astral Fire or Umbral Ice, or neither. */
  element?: BlackMageElement
  /* Its stacks, 0 to 3; none without an element. */
  stacks?: number
  /* Umbral Hearts, 0 to 3. */
  umbralHearts?: number
  /* Polyglots held, 0 to 3. */
  polyglot?: number
  /* The meter building the next Polyglot, 0 to 100. */
  polyglotTimer?: number
  /* Paradox is ready. */
  paradox?: boolean
  /* Astral Soul, 0 to 6. */
  astralSoul?: number
}

const ELEMENT_LABEL = { fire: "Astral Fire", ice: "Umbral Ice" } as const

/*
 * Black Mage's gauges: the Astral Gauge's crest of six circles, and the
 * Elemental Gauge below it, a black crescent round a grey orb with the
 * Paradox crystal at its left, the stack spikes at its top, the Umbral
 * Heart arrows at its foot and the Polyglot dial and crystals at its lower
 * right.
 */
function JobGaugeBlackMage({
  element: elementProp,
  stacks = 0,
  umbralHearts = 0,
  polyglot = 0,
  polyglotTimer = 0,
  paradox = false,
  astralSoul = 0,
  className,
  ...props
}: JobGaugeBlackMageProps) {
  const id = useSvgId()
  // Anything but the two elements is neither.
  const element =
    elementProp === "fire" || elementProp === "ice" ? elementProp : undefined
  const held = element ? clamp(Math.round(stacks), 3) : 0
  const hearts = clamp(Math.round(umbralHearts), 3)
  const polyglots = clamp(Math.round(polyglot), 3)
  const timer = clamp(polyglotTimer, 100)
  const soul = clamp(Math.round(astralSoul), 6)
  const { crest, outer, inner, tips, orb, dial } = BLM
  const [[t1x, t1y], [t2x, t2y]] = tips
  const crescent = `M${t1x} ${t1y}A${outer.r} ${outer.r} 0 1 0 ${t2x} ${t2y}A${inner.r} ${inner.r} 0 1 1 ${t1x} ${t1y}Z`
  const glow = (key: keyof typeof BLM_GLOW) => `url(#${id}-glow-${key})`
  return (
    <div
      data-slot="job-gauge-black-mage"
      role="group"
      aria-label="Black Mage gauges"
      className={cn(
        "relative inline-block aspect-[205/322] w-[10.5rem] select-none",
        className
      )}
      {...props}
    >
      <HiddenMeter label="Astral Soul" value={soul} max={6} />
      <Meter
        value={held}
        min={0}
        max={3}
        aria-label="Astral Fire and Umbral Ice"
        getValueLabel={() =>
          element
            ? `${ELEMENT_LABEL[element]}, ${held} of 3`
            : "No element, 0 of 3"
        }
        className="sr-only"
      />
      <HiddenMeter label="Umbral Hearts" value={hearts} max={3} />
      <HiddenMeter label="Polyglot" value={polyglots} max={3} />
      <HiddenMeter label="Polyglot timer" value={timer} max={100} unit="%" />
      <Meter
        value={paradox ? 1 : 0}
        min={0}
        max={1}
        aria-label="Paradox"
        getValueLabel={() => (paradox ? "Ready" : "Not ready")}
        className="sr-only"
      />
      <svg
        viewBox="15 -27 205 322"
        aria-hidden="true"
        className="absolute inset-0 size-full overflow-visible"
      >
        <defs>
          {(Object.keys(BLM_GLOW) as (keyof typeof BLM_GLOW)[]).map((key) => (
            <filter
              key={key}
              id={`${id}-glow-${key}`}
              x="-50%"
              y="-50%"
              width="200%"
              height="200%"
            >
              <feDropShadow
                dx="0"
                dy="0"
                stdDeviation="2.5"
                floodColor={BLM_GLOW[key]}
              />
            </filter>
          ))}
          {/* The raised rims of the crest, lit from above: #252425 along
              the top, near black (#0a0a0a) at the sides. */}
          <linearGradient id={`${id}-rim`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#2c2b2d" />
            <stop offset=".45" stopColor="#141415" />
            <stop offset="1" stopColor="#0a0a0a" />
          </linearGradient>
          <radialGradient id={`${id}-soul`} cx=".5" cy=".45" r=".6">
            <stop offset="0" stopColor="#ffe2b8" />
            <stop offset=".5" stopColor="#f0702e" />
            <stop offset="1" stopColor="#6a1a08" />
          </radialGradient>
          {/* The orb: #727272 lit at the upper left, #3d3d3d through the
              middle, a mottled #454545 patch low on the right. */}
          <radialGradient id={`${id}-orb`} cx=".34" cy=".3" r=".75">
            <stop offset="0" stopColor="#787878" />
            <stop offset=".28" stopColor="#4c4c4c" />
            <stop offset=".6" stopColor="#363636" />
            <stop offset="1" stopColor="#161616" />
          </radialGradient>
          <radialGradient id={`${id}-orb-fire`} cx=".4" cy=".35" r=".7">
            <stop offset="0" stopColor="#fff1c8" />
            <stop offset=".45" stopColor="#ff8a3c" />
            <stop offset="1" stopColor="#8a1e0a" />
          </radialGradient>
          <radialGradient id={`${id}-orb-ice`} cx=".4" cy=".35" r=".7">
            <stop offset="0" stopColor="#f0fbff" />
            <stop offset=".45" stopColor="#7cc8ff" />
            <stop offset="1" stopColor="#1a4a96" />
          </radialGradient>
          {/* The Paradox crystal: a white edge along its upper left, then
              steel greys. */}
          <linearGradient id={`${id}-silver`} x1="0" y1="0" x2=".4" y2="1">
            <stop offset="0" stopColor="#f4f4f4" />
            <stop offset=".35" stopColor="#a6a6a8" />
            <stop offset="1" stopColor="#4e4e52" />
          </linearGradient>
          <radialGradient id={`${id}-polyglot`} cx=".5" cy=".45" r=".6">
            <stop offset="0" stopColor="#ffe6f6" />
            <stop offset=".5" stopColor="#f06ab8" />
            <stop offset="1" stopColor="#7a1c56" />
          </radialGradient>
          <linearGradient id={`${id}-heart`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#e8f7ff" />
            <stop offset="1" stopColor="#4a8fd8" />
          </linearGradient>
          {/* The crescent's inner bevel brightens toward its foot:
              #121212 on the left, #2c2c2c along the bottom. */}
          <linearGradient id={`${id}-bevel`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#101012" />
            <stop offset=".55" stopColor="#151516" />
            <stop offset="1" stopColor="#2e2e2f" />
          </linearGradient>
          <clipPath id={`${id}-crescent`}>
            <path d={crescent} />
          </clipPath>
        </defs>

        {/* The Astral Gauge: six circles round a centre, each a black disc
            in a raised rim with a triangle engraved in it. Astral Soul
            lights them from the top, clockwise. */}
        {CREST_ANGLES.map((angle, index) => {
          const [x, y] = polar(crest.x, crest.y, 38, angle)
          const lit = index < soul
          const up = CREST_POINTS_UP[index] ? -1 : 1
          const tri = (r: number, dir: number) =>
            [0, 120, 240]
              .map((turn) => polar(x, y, r, 90 * dir + turn))
              .map(([px, py], point) => `${point ? "L" : "M"}${px} ${py}`)
              .join("") + "Z"
          return (
            <g key={angle} filter={lit ? glow("soul") : undefined}>
              <circle
                cx={x}
                cy={y}
                r="18.3"
                fill={lit ? `url(#${id}-soul)` : "#070607"}
              />
              <circle
                cx={x}
                cy={y}
                r="17.3"
                fill="none"
                stroke={`url(#${id}-rim)`}
                strokeWidth="1.8"
              />
              <circle
                cx={x}
                cy={y}
                r="14.6"
                fill="none"
                stroke="#1a1a1c"
                strokeWidth=".8"
              />
              <g
                fill="none"
                stroke={lit ? "#ffe6c8" : "#232225"}
                strokeWidth=".8"
                strokeLinejoin="round"
              >
                <path d={tri(11.5, up)} />
                <path d={tri(5.5, -up)} />
              </g>
            </g>
          )
        })}
        <circle cx={crest.x} cy={crest.y} r="18.6" fill="#0f0f12" />
        <circle
          cx={crest.x}
          cy={crest.y}
          r="17.6"
          fill="none"
          stroke={`url(#${id}-rim)`}
          strokeWidth="1.6"
        />
        <circle
          cx={crest.x}
          cy={crest.y}
          r="15"
          fill="none"
          stroke="#1e1e22"
          strokeWidth=".8"
        />
        <g
          transform={`translate(${crest.x} ${crest.y})`}
          fill="#0b0b0d"
          stroke="#28272b"
          strokeWidth=".8"
        >
          {[0, 60, 120, 180, 240, 300].map((turn) => (
            <path
              key={turn}
              transform={`rotate(${turn})`}
              d="M0-4C3-6 3.5-10 0-13-3.5-10-3-6 0-4Z"
            />
          ))}
          <circle r="4.6" fill="none" />
          <circle r="2.6" fill="#1b1b1e" stroke="none" />
        </g>

        {/* The Polyglot dial, a quarter round from the orb's right to its
            foot. Measured along its radius: a web of spokes every 15° and
            arcs at 27.5 and 39 (#4d4127 to #584a25), the crescent's arm,
            then a gold band (57.5–63.5, #3c2d10), a groove (#120d04 to
            #1e1608), a second band (73–77.5, #35280e) and a black rim to
            81. Arrows run out at 0°, 15°, 30° and 45° to 104. */}
        <path d={sector(dial.x, dial.y, 57, 81, 0, 90)} fill="#040000" />
        <path d={sector(dial.x, dial.y, 63.5, 73, 0, 90)} fill="#17110a" />
        <path d={sector(dial.x, dial.y, 66.5, 70, 0, 90)} fill="#1e1608" />
        {timer > 0 ? (
          <path
            d={sector(dial.x, dial.y, 64, 72.5, 90 - (90 * timer) / 100, 90)}
            fill={BLM_GLOW.polyglot}
            opacity=".85"
            filter={glow("polyglot")}
          />
        ) : null}
        <g filter={element ? glow(element) : undefined}>
          <path
            d={sector(dial.x, dial.y, 57.5, 63.5, 0, 90)}
            fill={element ? "#b08a3c" : "#3c2d10"}
          />
          <path
            d={sector(dial.x, dial.y, 73, 77.5, 0, 90)}
            fill={element ? "#a07e34" : "#35280e"}
          />
        </g>
        <g fill="none" stroke="#4d4127" strokeWidth=".9" opacity=".9">
          {[0, 15, 30, 45, 60, 75, 90].map((angle) => {
            const [x0, y0] = polar(dial.x, dial.y, orb.r, angle)
            const [x1, y1] = polar(dial.x, dial.y, 47, angle)
            return <path key={angle} d={`M${x0} ${y0}L${x1} ${y1}`} />
          })}
          {[27.5, 39].map((r) => {
            const [x0, y0] = polar(dial.x, dial.y, r, 0)
            const [x1, y1] = polar(dial.x, dial.y, r, 90)
            return (
              <path key={r} d={`M${x0} ${y0}A${r} ${r} 0 0 1 ${x1} ${y1}`} />
            )
          })}
        </g>
        <g stroke="#5a4a1c" strokeWidth="1.4" fill="#5a4a1c">
          <path
            d={`M${dial.x} ${dial.y + orb.r}V${dial.y + 81}`}
            stroke="#4d4226"
          />
          {[0, 15, 30, 45].map((angle) => {
            const [x0, y0] = polar(dial.x, dial.y, angle ? 81 : 16, angle)
            const [x1, y1] = polar(dial.x, dial.y, 98, angle)
            const [hx, hy] = polar(dial.x, dial.y, 104.5, angle)
            const [lx, ly] = polar(dial.x, dial.y, 97, angle - 2.4)
            const [rx, ry] = polar(dial.x, dial.y, 97, angle + 2.4)
            return (
              <g key={angle}>
                <path d={`M${x0} ${y0}L${x1} ${y1}`} fill="none" />
                <path
                  d={`M${hx} ${hy}L${lx} ${ly}L${x1} ${y1}L${rx} ${ry}Z`}
                  strokeWidth=".6"
                />
              </g>
            )
          })}
        </g>

        {/* The orb, tinted by the element it holds. */}
        <g filter={element ? glow(element) : undefined}>
          <circle
            cx={orb.x}
            cy={orb.y}
            r={orb.r}
            fill={element ? `url(#${id}-orb-${element})` : `url(#${id}-orb)`}
            stroke="#0c0c0c"
            strokeWidth=".8"
          />
          {element ? null : (
            <g fill="#555555" opacity=".5">
              <ellipse cx="116" cy="172" rx="8" ry="6" />
              <ellipse cx="111" cy="178" rx="5" ry="3" />
              <circle cx="122" cy="165" r="2.4" />
            </g>
          )}
          <circle cx="101" cy="154" r="2.4" fill="#bdbdbd" opacity=".35" />
        </g>

        {/* The crescent: black outside, a charcoal bevel inside that
            lightens toward its foot, and a navy sheen on its outer left. */}
        <path d={crescent} fill="#050507" />
        <g clipPath={`url(#${id}-crescent)`} fill="none">
          <circle
            cx={inner.x}
            cy={inner.y}
            r={inner.r + 4}
            stroke={`url(#${id}-bevel)`}
            strokeWidth="8"
          />
          <circle
            cx={outer.x}
            cy={outer.y}
            r={outer.r - 1.5}
            stroke="#0e0d1e"
            strokeWidth="2.2"
          />
        </g>

        {/* The Umbral Heart arrows, three plates on the crescent's lower
            left, from its foot upward. */}
        {[
          [102, 117],
          [119, 134],
          [136, 151],
        ].map(([from, to], index) => {
          const lit = index < hearts
          const [ox0, oy0] = polar(outer.x, outer.y, 61.5, from)
          const [ox1, oy1] = polar(outer.x, outer.y, 61.5, to)
          const [ix1, iy1] = polar(outer.x, outer.y, 46, to)
          const [ix0, iy0] = polar(outer.x, outer.y, 46, from)
          const [tx, ty] = polar(outer.x, outer.y, 53.75, from - 3)
          return (
            <path
              key={from}
              d={`M${ox0} ${oy0}L${ox1} ${oy1}L${ix1} ${iy1}L${ix0} ${iy0}L${tx} ${ty}Z`}
              fill={lit ? `url(#${id}-heart)` : "#121216"}
              stroke={lit ? "#e8f7ff" : "#26263a"}
              strokeWidth=".8"
              strokeLinejoin="round"
              filter={lit ? glow("heart") : undefined}
            />
          )
        })}

        {/* The hand across the dial. */}
        <path
          d={needle(
            polar(dial.x, dial.y, 24, 44),
            polar(dial.x, dial.y, 64, 44),
            1.3
          )}
          fill="#0e0e1c"
          stroke="#2c2c5c"
          strokeWidth=".5"
        />
        <circle
          cx={polar(dial.x, dial.y, 62, 44)[0]}
          cy={polar(dial.x, dial.y, 62, 44)[1]}
          r="1.1"
          fill="#4a5ad0"
        />

        {/* The stack spikes: dark needles edged in navy. */}
        {BLM_SPIKES.map(([from, to], index) => {
          const lit = index < held && element
          return (
            <path
              key={index}
              d={needle(from, to, 2.6)}
              fill={lit ? BLM_GLOW[element] : "#12121c"}
              stroke={lit ? "#ffffff" : "#2c2c5a"}
              strokeWidth=".6"
              strokeLinejoin="round"
              filter={lit ? glow(element) : undefined}
            />
          )
        })}

        {/* The Paradox crystal: a silver blade pointing left on a gold
            tip, with a navy bead and a gold point toward the orb. */}
        <g
          filter={paradox ? glow("paradox") : undefined}
          strokeLinejoin="round"
        >
          <path
            d="M18.5 197.8 32 190.6 33.4 194.4Z"
            fill="#a8873c"
            stroke="#3a2a10"
            strokeWidth=".6"
          />
          <path
            d="M31.5 192 44.5 177.5 70 178.8 69.4 183 56 190.6Z"
            fill={paradox ? "#ffffff" : `url(#${id}-silver)`}
            stroke="#1a1a1e"
            strokeWidth=".8"
          />
          <path
            d="M32.6 191.2 44.8 178.4"
            fill="none"
            stroke="#ffffff"
            strokeWidth="1.1"
          />
          <ellipse
            cx="74"
            cy="178.5"
            rx="3.4"
            ry="4.6"
            fill="#1d1d4a"
            stroke="#3a3a8a"
            strokeWidth=".8"
          />
          <path
            d="M77 175.6 84.8 174.8 77.6 180.6Z"
            fill="#b8963e"
            stroke="#3a2a10"
            strokeWidth=".5"
          />
        </g>

        {/* The Polyglot crystals hanging under the dial: gold-edged
            diamonds (#4e4b3c) on near black (#060301), with a finial
            above and below. */}
        {BLM.polyglots.map((x, index) => {
          const y = 266.25
          const lit = index < polyglots
          return (
            <g key={x} filter={lit ? glow("polyglot") : undefined}>
              <path
                d={`M${x} ${y - 16.25}L${x + 12.5} ${y}L${x} ${y + 16.25}L${x - 12.5} ${y}Z`}
                fill={lit ? `url(#${id}-polyglot)` : "#060301"}
                stroke="#4e4b3c"
                strokeWidth="2.2"
                strokeLinejoin="miter"
              />
              <path
                d={`M${x} ${y - 12}L${x + 9.2} ${y}L${x} ${y + 12}L${x - 9.2} ${y}Z`}
                fill="none"
                stroke={lit ? "#ffe6f6" : "#2a2111"}
                strokeWidth=".8"
              />
              <g fill="none" stroke="#4e4b3c" strokeWidth="1.2">
                <path
                  d={`M${x} ${y - 16.25}V${y - 26.5}M${x - 3.4} ${y - 19}q3.4-.6 3.4-4.6q0 4 3.4 4.6`}
                />
                <path
                  d={`M${x} ${y + 16.25}V${y + 26.5}M${x - 3.4} ${y + 19}q3.4.6 3.4 4.6q0-4 3.4-4.6`}
                />
              </g>
            </g>
          )
        })}
      </svg>
    </div>
  )
}

export {
  JobGauge,
  JobGaugeBar,
  JobGaugeBlackMage,
  JobGaugeSamurai,
  JobGaugeStacks,
  JobGaugeWhiteMage,
  JOB_GAUGE_TONES,
  type BlackMageElement,
  type JobGaugeTone,
}
