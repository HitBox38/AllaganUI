"use client"

import * as React from "react"
import { cn } from "cn"

import { IconTile, type IconTone } from "@/registry/allagan/ui/icon-tile"

type StatusKind = "buff" | "debuff"

/*
 * Every status icon is a shield. A debuff points down: rounded top corners
 * and a shallow point at the bottom. A buff points up: a peak at the top with
 * shoulders a quarter of the way down, and a flat foot with eased corners (the
 * full-party crop's buffs: peak at 0, shoulders at 22–24%, foot at 100%).
 */
const SHAPES: Record<StatusKind, string> = {
  debuff:
    "[clip-path:polygon(0_12%,3%_4%,10%_0,90%_0,97%_4%,100%_12%,100%_76%,50%_100%,0_76%)]",
  buff: "[clip-path:polygon(50%_0,100%_24%,100%_88%,97%_96%,90%_100%,10%_100%,3%_96%,0_88%,0_24%)]",
}

/* The same outlines as SVG points, for the edge that flashes when an effect is wearing off. */
const OUTLINES: Record<StatusKind, string> = {
  debuff: "0,12 3,4 10,0 90,0 97,4 100,12 100,76 50,100 0,76",
  buff: "50,0 100,24 100,88 97,96 90,100 10,100 3,96 0,88 0,24",
}

/* Debuff art sits on a red banner; buffs keep their own color. */
const DEBUFF_FILL =
  "linear-gradient(to bottom, #c98c8c, #b65555 18%, #993233 45%, #791e1e 72%, #8c2f2f)"

const StatusKindContext = React.createContext<StatusKind>("buff")

/* The row of buffs and debuffs, as it hangs off the party list or target bar. */
function StatusEffects({ className, ...props }: React.ComponentProps<"ul">) {
  return (
    <ul
      data-slot="status-effects"
      className={cn(
        "flex flex-wrap items-start gap-x-[0.4375rem] gap-y-1.5 select-none",
        className
      )}
      {...props}
    />
  )
}

type StatusEffectProps = React.ComponentProps<"li"> & {
  kind?: StatusKind
  /* Esuna can remove it: a pale blue bar lights above the icon. */
  dispellable?: boolean
  /* What the bar means, added to the effect's description for screen readers. */
  dispellableLabel?: string
  /* A few seconds left: the icon's edge blinks white, art and timer staying solid. */
  expiring?: boolean
}

/*
 * One effect: the dispel bar, the banner icon, its stacks and the time left
 * under it. A dispellable effect says so in its description, after any
 * aria-describedby you pass, so Silence ("Dispellable") and Bind (nothing)
 * read differently, as they look.
 */
function StatusEffect({
  kind = "buff",
  dispellable = false,
  dispellableLabel = "Dispellable",
  expiring = false,
  className,
  children,
  "aria-describedby": describedBy,
  ...props
}: StatusEffectProps) {
  const dispelId = `${React.useId()}-dispel`
  return (
    <StatusKindContext.Provider value={kind}>
      <li
        data-slot="status-effect"
        data-kind={kind}
        data-dispellable={dispellable ? "" : undefined}
        data-expiring={expiring ? "" : undefined}
        aria-describedby={
          [describedBy, dispellable ? dispelId : undefined]
            .filter(Boolean)
            .join(" ") || undefined
        }
        className={cn(
          "group/status relative flex w-[1.8125rem] flex-col items-center gap-0.5",
          className
        )}
        {...props}
      >
        {/* In forced colours, where the glow and gradient are dropped, the
            bar is a solid Highlight bar. */}
        <span
          data-slot="status-effect-dispel"
          aria-hidden="true"
          className="h-1 w-[calc(100%+0.25rem)] rounded-full bg-[linear-gradient(to_bottom,#e9f9ff,#ffffff_45%,#a8dcf7)] opacity-0 shadow-[0_0_0_1px_#3e86bd,0_0_3px_1px_rgb(70_170_255/70%)] group-data-[dispellable]/status:opacity-100 forced-colors:bg-[Highlight]"
        />
        {dispellable ? (
          <span id={dispelId} hidden>
            {dispellableLabel}
          </span>
        ) : null}
        {children}
      </li>
    </StatusKindContext.Provider>
  )
}

/*
 * The banner-shaped icon. Pass a lucide icon as `icon` for stand-in art (on
 * a red banner for debuffs, or a tone of your choice for buffs), your own art
 * as children, or both (children draw over the icon).
 */
function StatusEffectIcon({
  className,
  icon,
  tone = "steel",
  children,
  ...props
}: React.ComponentProps<"span"> & {
  icon?: React.ComponentType<React.SVGProps<SVGSVGElement>> | React.ReactElement
  tone?: IconTone
}) {
  const kind = React.useContext(StatusKindContext)
  const shape = SHAPES[kind]
  const Icon = icon && !React.isValidElement(icon) ? icon : null
  return (
    <span
      data-slot="status-effect-icon"
      data-kind={kind}
      className={cn(
        // The rim is silver along the top (sampled #9f9f9f over #828282 on the
        // guide's debuffs), darkening to near black down the sides. On a buff
        // the silver lights the peak. A newly applied effect pops in.
        "relative block h-[2.125rem] w-[1.8125rem] bg-[linear-gradient(to_bottom,#a3a3a3,#7a7a7a_9%,#3a2a22_32%,#0d0908)] p-px drop-shadow-[0_1px_1px_rgb(0_0_0/80%)] data-[kind=buff]:bg-[linear-gradient(to_bottom,#c8c8c0,#8a8a80_14%,#2e2a24_40%,#0d0908)] motion-safe:animate-[xiv-pop-in_150ms_ease-out]",
        // Forced colours drop the gradients: the shield is a CanvasText rim
        // round a Canvas face, so buffs and debuffs keep their shapes.
        "forced-colors:bg-[CanvasText]",
        shape,
        className
      )}
      {...props}
    >
      <span
        className={cn(
          "relative block size-full overflow-hidden forced-colors:bg-[Canvas]",
          shape
        )}
      >
        <IconTile
          tone={tone}
          className="text-white [&>*]:col-start-1 [&>*]:row-start-1 [&>svg]:size-[64%] [&>svg]:drop-shadow-[0_1px_0_rgb(0_0_0/90%)]"
          style={kind === "debuff" ? { background: DEBUFF_FILL } : undefined}
        >
          {React.isValidElement(icon) ? (
            icon
          ) : Icon ? (
            <Icon aria-hidden="true" strokeWidth={2.25} />
          ) : null}
          {children}
        </IconTile>
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_bottom,rgb(255_255_255/24%),transparent_26%,transparent_70%,rgb(0_0_0/18%))]"
        />
      </span>
      {/* Wearing off: the rim and the face's outer pixel blink white (the stroke's outer half is
          clipped away). Steady where motion is reduced. */}
      <svg
        aria-hidden="true"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 size-full opacity-0 group-data-[expiring]/status:motion-safe:animate-[xiv-status-edge_0.5s_linear_infinite] group-data-[expiring]/status:motion-reduce:opacity-100"
      >
        <polygon
          points={OUTLINES[kind]}
          fill="none"
          strokeWidth={4}
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
          className="stroke-white forced-colors:stroke-[Highlight]"
        />
      </svg>
    </span>
  )
}

/* The time left, under the icon: seconds, then "2m" or "1h" past a minute. */
function StatusEffectTimer({
  className,
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="status-effect-timer"
      className={cn(
        "-mt-px font-xiv-numeric text-[0.6875rem] leading-none text-white tabular-nums xiv-hud-outline",
        className
      )}
      {...props}
    />
  )
}

/* The stack count drawn over the icon's top right corner. */
function StatusEffectStacks({
  className,
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="status-effect-stacks"
      className={cn(
        "absolute top-1.5 -right-1 font-xiv-numeric text-[0.6875rem] leading-none text-white xiv-hud-outline",
        className
      )}
      {...props}
    />
  )
}

export {
  DEBUFF_FILL,
  StatusEffect,
  StatusEffectIcon,
  StatusEffects,
  StatusEffectStacks,
  StatusEffectTimer,
  type StatusKind,
}
