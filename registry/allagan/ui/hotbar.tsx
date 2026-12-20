"use client"

import * as React from "react"
import { Toggle } from "@ui-sdk/react/toggle"
import { Toolbar, ToolbarButton, ToolbarGroup } from "@ui-sdk/react/toolbar"
import { cn } from "cn"

import {
  ActionSlot,
  type ActionSlotProps,
} from "@/registry/allagan/ui/action-slot"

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
 * Arrow keys move focus along a bar without scrolling, and a slot that is
 * only partly visible isn't scrolled to either. When a bar sits in a panning
 * container (a narrow screen), bring the slot that takes keyboard focus fully
 * into view. Pointer focus is left alone, so a click never moves its target.
 */
function revealKeyboardFocus(event: React.FocusEvent<HTMLElement>) {
  const target = event.target
  if (target instanceof HTMLElement && target.matches(":focus-visible")) {
    target.scrollIntoView({ block: "nearest", inline: "nearest" })
  }
}

/*
 * Keyboard focus on any hotbar control: a solid ring clear of the slot's
 * bevel. The bars sit on the game world, which is dark in every theme, so the
 * theme's ring keeps its hue but is lifted to at least oklch L 0.84 (Light's
 * #ab7124 measures 2.3:1 on the stage; lifted, 6.0:1 or better). In forced
 * colours, where the glow and the bevel are dropped, it is a Highlight
 * outline.
 */
const hudFocusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-[oklch(from_var(--ring)_max(l,0.84)_c_h)] forced-colors:focus-visible:outline-[Highlight]"

/* Columns for each layout the HUD Layout editor offers. */
const HOTBAR_LAYOUTS = {
  "12x1": 12,
  "6x2": 6,
  "4x3": 4,
  "3x4": 3,
  "2x6": 2,
  "1x12": 1,
} as const

type HotbarLayout = keyof typeof HOTBAR_LAYOUTS

type HotbarProps = React.ComponentProps<typeof Toolbar> & {
  layout?: HotbarLayout
}

/*
 * One hotbar: the number with its cycle arrows, the slot grid and the lock.
 * Wide layouts run left to right; tall ones (3x4, 2x6, 1x12) stack top to bottom.
 * `disabled` fades every control on it and ignores presses; arrow keys still reach them.
 */
function Hotbar({
  layout = "12x1",
  className,
  style,
  onFocus,
  ...props
}: HotbarProps) {
  // A layout the editor doesn't offer falls back to the default 12x1.
  const columns: number = HOTBAR_LAYOUTS[layout] ?? HOTBAR_LAYOUTS["12x1"]
  const tall = columns < 4
  const layoutVars = { "--hotbar-columns": columns } as React.CSSProperties
  return (
    <Toolbar
      data-layout={columns === HOTBAR_LAYOUTS[layout] ? layout : "12x1"}
      orientation={tall ? "vertical" : "horizontal"}
      className={withBase(
        "group/hotbar inline-flex w-fit items-center gap-2 select-none data-[orientation=vertical]:flex-col",
        className
      )}
      style={(state) => ({
        ...layoutVars,
        ...(typeof style === "function" ? style(state) : style),
      })}
      onFocus={(event) => {
        revealKeyboardFocus(event)
        onFocus?.(event)
      }}
      {...props}
    />
  )
}

/* The hotbar's number on its own, as the HUD draws it when the cycle arrows are hidden. */
function HotbarNumber({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="hotbar-number"
      className={cn(
        "font-xiv-numeric text-[0.9375rem] leading-none text-white tabular-nums [-webkit-text-stroke:0.35px_currentColor] [text-shadow:0_0_1px_#2a1400,0_0_3px_rgb(255_150_50/90%),0_0_7px_rgb(255_130_30/50%)]",
        className
      )}
      {...props}
    />
  )
}

/*
 * A cycle chevron. On the manual's bar its 2px core is neutral grey (#4c4c4c
 * on every row of both arms), and outside it, with no dark line between, a
 * warm brown bloom fades over 5px: #362b19, #211904, #1a1303, #110d02,
 * #090601. The bloom is drawn as it samples, so the grey reads against any
 * world behind it.
 */
function CycleChevron({ className, ...props }: React.ComponentProps<"svg">) {
  return (
    <svg
      viewBox="0 0 40 14"
      aria-hidden="true"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("h-3 w-9 overflow-visible", className)}
      {...props}
    >
      {/* Widest first; 1.14 units is 1px. The outer steps thin out so the
          bloom fades into a lit world instead of ringing it. */}
      {[
        ["#090601", 14, 0.25],
        ["#110d02", 11.8, 0.45],
        ["#1a1303", 9.5, 0.7],
        ["#211904", 7.2, 0.9],
        ["#362b19", 4.9, 1],
      ].map(([stroke, width, opacity]) => (
        <path
          key={stroke}
          d="M2.5 12 20 2.5 37.5 12"
          stroke={String(stroke)}
          strokeWidth={width}
          opacity={opacity}
          className="forced-colors:hidden"
        />
      ))}
      <path
        d="M2.5 12 20 2.5 37.5 12"
        stroke="currentColor"
        strokeWidth="2.6"
      />
    </svg>
  )
}

const cycleButtonClassName = cn(
  "grid h-3.5 w-9 place-items-center rounded-sm text-[#4c4c4c] transition-colors outline-none hover:text-[#9a917e] focus-visible:text-[#d9cfb6] motion-safe:active:translate-y-px motion-reduce:transition-none forced-colors:text-[ButtonText] data-disabled:hover:text-[#4c4c4c] data-disabled:active:translate-y-0 forced-colors:data-disabled:text-[GrayText]",
  // Faded with the rest of a disabled bar; chevrons without `onCycle` keep their ink.
  "group-data-disabled/hotbar:opacity-50",
  hudFocusRing
)

/*
 * The number with the thin up and down chevrons that page through hotbar sets.
 * `onCycle` gets the direction the player pressed; without it the chevrons
 * are drawn but disabled.
 */
function HotbarCycle({
  className,
  children,
  onCycle,
  ...props
}: React.ComponentProps<"div"> & {
  onCycle?: (direction: "up" | "down") => void
}) {
  return (
    <div
      data-slot="hotbar-cycle"
      className={cn(
        "grid w-9 shrink-0 justify-items-center gap-0.5 group-data-[orientation=horizontal]/hotbar:mt-2",
        className
      )}
      {...props}
    >
      <ToolbarButton
        aria-label="Cycle hotbar up"
        disabled={!onCycle}
        className={cycleButtonClassName}
        onClick={() => onCycle?.("up")}
      >
        <CycleChevron />
      </ToolbarButton>
      <HotbarNumber>{children}</HotbarNumber>
      <ToolbarButton
        aria-label="Cycle hotbar down"
        disabled={!onCycle}
        className={cycleButtonClassName}
        onClick={() => onCycle?.("down")}
      >
        <CycleChevron className="rotate-180" />
      </ToolbarButton>
    </div>
  )
}

/* The slot grid. Its column count follows the hotbar's layout. On the manual's bar the 48px
   slots stand on a 52px pitch. */
function HotbarSlots({
  className,
  ...props
}: React.ComponentProps<typeof ToolbarGroup>) {
  return (
    <ToolbarGroup
      className={withBase(
        "grid grid-cols-[repeat(var(--hotbar-columns),max-content)] gap-x-1 gap-y-3 pt-1.5",
        className
      )}
      {...props}
    />
  )
}

/*
 * An ActionSlot that takes its place in the hotbar's arrow-key order. An
 * empty slot stays enabled: it's a well an action can be dropped onto. A
 * `disabled` slot (one the bar hides) is skipped by the arrow keys; an
 * `unavailable` action stays reachable and says why it can't be used. Large
 * by default, as the manual's keyboard bar draws its slots.
 */
function HotbarSlot({
  size = "lg",
  disabled,
  unavailable,
  className,
  ...props
}: ActionSlotProps) {
  return (
    <ToolbarButton
      disabled={Boolean(disabled || unavailable)}
      focusableWhenDisabled={!disabled}
      render={
        <ActionSlot
          size={size}
          disabled={disabled}
          unavailable={unavailable}
          className={withBase(hudFocusRing, className)}
          {...props}
        />
      }
    />
  )
}

/* The padlock at the end of the bar: pressed, the slots can't be dragged. */
function HotbarLock({
  className,
  "aria-label": ariaLabel = "Lock hotbar",
  ...props
}: Omit<React.ComponentProps<typeof Toggle>, "children">) {
  return (
    <Toggle
      aria-label={ariaLabel}
      className={withBase(
        cn(
          "group/lock grid min-h-5 min-w-5 shrink-0 place-items-center rounded-sm text-[#e6e6e6] drop-shadow-[0_1px_1px_rgb(0_0_0/90%)] outline-none hover:text-white data-pressed:text-[#b9b9b9] data-disabled:pointer-events-none data-disabled:opacity-50 forced-colors:data-disabled:text-[GrayText]",
          hudFocusRing
        ),
        className
      )}
      {...props}
    >
      <svg
        viewBox="0 0 14 18"
        aria-hidden="true"
        className="h-(--hotbar-lock-height,1.125rem) w-auto overflow-visible"
      >
        {/* Unlocked, the shackle's left leg lifts clear: on the manual's
            bar it stops at the arch (row 76 of a 71–91 padlock) while the
            right leg runs into the body at row 80, a 4px gap in 21. */}
        <path
          d="M10.6 7.5V4.2a3.6 3.6 0 0 0-7.2 0"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.1"
          className="group-data-pressed/lock:hidden"
        />
        <path
          d="M3.4 7.5V4.2a3.6 3.6 0 0 1 7.2 0v3.3"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.1"
          className="hidden group-data-pressed/lock:block"
        />
        <rect x="0" y="7" width="14" height="11" rx="2" fill="currentColor" />
        <path
          d="M7 9.4a1.75 1.75 0 0 0-.9 3.25L5.6 15.9h2.8l-.5-3.25A1.75 1.75 0 0 0 7 9.4Z"
          fill="#1b1b1b"
        />
      </svg>
    </Toggle>
  )
}

/*
 * The cross hotbar for gamepads: two halves held with L2 or R2, each a pair
 * of four-slot diamonds (the d-pad, then the face buttons), the lock on the
 * divider between them and the set number underneath.
 */
function CrossHotbar({
  className,
  onFocus,
  ...props
}: Omit<React.ComponentProps<typeof Toolbar>, "orientation">) {
  return (
    <Toolbar
      data-cross-hotbar=""
      orientation="horizontal"
      className={withBase(
        "inline-grid w-fit grid-cols-[auto_1.8125rem_auto] items-start select-none",
        className
      )}
      onFocus={(event) => {
        revealKeyboardFocus(event)
        onFocus?.(event)
      }}
      {...props}
    />
  )
}

/* One half of the cross hotbar, with the trigger that brings it up. */
function CrossHotbarSide({
  label,
  className,
  children,
  ...props
}: React.ComponentProps<typeof ToolbarGroup> & {
  /* The trigger drawn over the half: "L2" or "R2". */
  label: React.ReactNode
}) {
  return (
    <ToolbarGroup
      data-cross-hotbar-side=""
      className={withBase("relative flex gap-[1.125rem]", className)}
      {...props}
    >
      {(state) => (
        <>
          {/* White letters in a thin warm edge: on the expanded crop the
              edge pixels sample #ac9163 and #e4dac9 round a #ffffff core. */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-3.5 left-1/2 z-10 -translate-x-1/2 xiv-wide text-[0.9375rem] leading-none tracking-[0.06em] text-white [text-shadow:-1px_-1px_0_#4a3510,1px_-1px_0_#4a3510,-1px_1px_0_#4a3510,1px_1px_0_#4a3510,0_0_2px_rgb(120_84_20/90%),0_0_4px_rgb(214_168_70/55%)]"
          >
            {label}
          </span>
          {typeof children === "function" ? children(state) : children}
        </>
      )}
    </ToolbarGroup>
  )
}

/* Four slots in a diamond. Place each slot with its `position`. */
function CrossHotbarCluster({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="cross-hotbar-cluster"
      className={cn("relative h-[7.5rem] w-[10.4375rem]", className)}
      {...props}
    />
  )
}

const CROSS_POSITIONS = {
  up: "top-0 left-14",
  left: "top-8 left-0",
  right: "top-8 left-28",
  down: "top-[4.0625rem] left-14",
} as const

type CrossHotbarPosition = keyof typeof CROSS_POSITIONS

/* A slot in a cluster: up, left, right or down. */
function CrossHotbarSlot({
  position,
  className,
  disabled,
  unavailable,
  ...props
}: ActionSlotProps & { position: CrossHotbarPosition }) {
  return (
    <ToolbarButton
      disabled={Boolean(disabled || unavailable)}
      focusableWhenDisabled={!disabled}
      render={
        <ActionSlot
          size="lg"
          data-position={position}
          disabled={disabled}
          unavailable={unavailable}
          className={withBase(
            cn(
              // The cross crop's costs and counts are sized on their own, not with the face.
              "absolute size-[3.4375rem] [--slot-label:0.75rem]",
              CROSS_POSITIONS[position],
              hudFocusRing
            ),
            className
          )}
          {...props}
        />
      }
    />
  )
}

/*
 * The divider between the halves, with the lock under it. On the expanded
 * crop it is a 1px white core (#ffffff) between 1px dark-gold edges (#95831b
 * to #9d7a09), 66px tall and lit from its top end.
 */
function CrossHotbarDivider({
  className,
  children,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="cross-hotbar-divider"
      className={cn(
        "flex flex-col items-center pt-6 [--hotbar-lock-height:1.6875rem]",
        className
      )}
      {...props}
    >
      <span
        aria-hidden="true"
        className="-mb-px h-[4.3125rem] w-px bg-white shadow-[-1px_0_0_#9c8214,1px_0_0_#9c8214,0_0_2px_1px_rgb(0_0_0/45%),0_0_4px_1px_rgb(240_212_140/30%)]"
      />
      {children}
    </div>
  )
}

/*
 * "SET 2" and the pill of the button that pages through the sets. Measured on
 * the cross hotbar crop, where a slot is 55px as here: "SET" 47.5px wide and
 * 11px tall, the "2" 15.5×16, the pill 58×20.5 with "R1" 29×10 set a little
 * high. The pill's rim is a cream line (#f8e9d2) between thin dark-gold edges
 * (#946b02), open in the middle.
 */
/*
 * Whether a label has anything to draw, decided once for its box and its
 * text: null, undefined, booleans, "" and arrays of those are empty; 0 is
 * not.
 */
function hasContent(node: React.ReactNode) {
  return React.Children.toArray(node).some((child) => child !== "")
}

function CrossHotbarSet({
  set,
  button = "R1",
  className,
  children = "Set",
  ...props
}: React.ComponentProps<"div"> & {
  /* The set on show, drawn larger after the label. */
  set: React.ReactNode
  /* The button that changes sets, drawn in the gold pill. */
  button?: React.ReactNode
}) {
  return (
    <div
      data-slot="cross-hotbar-set"
      className={cn(
        "col-span-full grid grid-cols-[1fr_1.8125rem_1fr] items-center pt-1.5",
        className
      )}
      {...props}
    >
      <span className="-mr-[0.35rem] flex items-baseline gap-[0.3125rem] justify-self-end xiv-wide leading-none text-white xiv-hud-outline">
        <span className="inline-block origin-right scale-x-[1.22] text-[0.875rem] tracking-[0.09em]">
          {children}
        </span>
        <span className="text-[1.375rem]">{set}</span>
      </span>
      {hasContent(button) ? (
        <span
          aria-hidden="true"
          className="col-start-3 -ml-[0.75rem] grid h-[1.3125rem] w-[3.75rem] place-items-center justify-self-start rounded-[0.4375rem] border-2 border-[#f8e9d2] bg-[rgb(0_0_0/12%)] pb-[3px] xiv-wide text-[0.875rem] leading-none text-white shadow-[0_0_0_1px_#946b02,inset_0_0_0_1px_#9b7313,0_0_4px_1px_rgb(224_170_60/45%)] xiv-hud-outline"
        >
          <span className="inline-block scale-x-[1.2] tracking-[0.1em]">
            {button}
          </span>
        </span>
      ) : null}
    </div>
  )
}

export {
  CrossHotbar,
  CrossHotbarCluster,
  CrossHotbarDivider,
  CrossHotbarSet,
  CrossHotbarSide,
  CrossHotbarSlot,
  Hotbar,
  HotbarCycle,
  HotbarLock,
  HotbarNumber,
  HotbarSlot,
  HotbarSlots,
  HOTBAR_LAYOUTS,
  type CrossHotbarPosition,
  type HotbarLayout,
}
