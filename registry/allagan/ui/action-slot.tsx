"use client"

import * as React from "react"
import { Button as ButtonPrimitive } from "@ui-sdk/react/button"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

const actionSlotVariants = cva(
  /* Keyboard focus is the hotbar's ring: a solid 2px outline in the ring colour, lifted to at least
     L 0.84 so it reads on the dark stage, over a dark 2px band that carries it on a pale window.
     Forced colours drop the frame's fill and shadows: the slot keeps a solid edge, keyboard focus a
     Highlight outline, and a disabled or unavailable action is GrayText. Only a truly disabled slot
     drops the pointer: an unavailable one stays reachable and says why. */
  "group/slot relative isolate inline-grid shrink-0 place-items-center overflow-visible rounded-[0.375rem] outline-none select-none focus-visible:shadow-[0_0_0_2px_rgb(0_0_0/80%)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[oklch(from_var(--ring)_max(l,0.84)_c_h)] focus-visible:outline-solid forced-colors:border forced-colors:border-[CanvasText] forced-colors:focus-visible:outline-2 forced-colors:focus-visible:outline-offset-2 forced-colors:focus-visible:outline-[Highlight] forced-colors:focus-visible:outline-solid data-disabled:not-data-unavailable:pointer-events-none forced-colors:data-disabled:border-[GrayText] forced-colors:data-disabled:text-[GrayText] forced-colors:data-disabled:[&_*]:text-[GrayText]",
  {
    variants: {
      // The keybind, cost and charges scale with the face.
      size: {
        sm: "size-8 [--slot-label:0.5625rem]",
        default: "size-10 [--slot-label:0.6875rem]",
        lg: "size-12 [--slot-label:0.825rem]",
      },
    },
    defaultVariants: { size: "default" },
  }
)

/* How long a use's white flash stays mounted: a little past its 120ms fade. */
const FLASH_MS = 200

/* Content counts when it draws something, decided once per prop: 0 counts (keybind 0, recast 0,
   cost 0, no charges left). Booleans, null, undefined and the empty string don't, and neither does
   an array or fragment holding only those, so `children={[]}` is an empty slot and `keybind={[""]}`
   draws and reads nothing. */
function present(value: React.ReactNode): boolean {
  return React.Children.toArray(value).some((child) =>
    React.isValidElement(child) && child.type === React.Fragment
      ? present((child.props as { children?: React.ReactNode }).children)
      : child !== ""
  )
}

type ActionSlotProps = Omit<
  React.ComponentProps<typeof ButtonPrimitive>,
  "children"
> &
  VariantProps<typeof actionSlotVariants> & {
    /* The icon art: an IconTile, an image or an SVG. Leave it out for an empty slot. */
    children?: React.ReactNode
    /* Key or button the slot is bound to, drawn top left: "1", "C2", "S-". It is also read out in
       the slot's description, after any aria-describedby you pass. */
    keybind?: React.ReactNode
    /* MP, GP or CP cost, drawn bottom left in pink. It is also read out as the slot's description. */
    cost?: React.ReactNode
    /* What the cost is paid in, for screen readers. */
    costResource?: string
    /* Remaining charges, drawn bottom right. It is also read out in the slot's description:
       "2 charges". */
    charges?: React.ReactNode
    /* What that number is: an action's charges, edged in orange as the game draws them, or how many
       of an item you hold, edged in black. */
    chargesKind?: "charges" | "items"
    /* What that number counts, for screen readers. Defaults to "charge" or "charges", and to
       "held" for items ("68 held"). */
    chargesUnit?: string
    /* Share of the recast still to go, from 0 to 1. */
    cooldown?: number
    /* Time left on the recast, drawn over the sweep. It is also read out in the slot's
       description: "Recast 77 seconds". */
    recast?: React.ReactNode
    /* The unit the recast is counted in, for screen readers. */
    recastUnit?: string
    /* The action is ready to combo or proc'd: the frame glows. */
    proc?: boolean
    /* Out of range or not enough resources: the icon dims and reddens. */
    unavailable?: boolean
  }

function ActionSlot({
  className,
  size,
  keybind,
  cost,
  costResource = "MP",
  charges,
  chargesKind = "charges",
  chargesUnit,
  cooldown = 0,
  recast,
  recastUnit = "seconds",
  proc = false,
  unavailable = false,
  disabled,
  children,
  onClick,
  onPointerDown,
  onPointerUp,
  onPointerLeave,
  onPointerCancel,
  onKeyDown,
  onKeyUp,
  onBlur,
  ...props
}: ActionSlotProps) {
  // Artwork counts when it is anything React renders, 0 included.
  const empty = !present(children)
  // A share of the recast, made finite and kept to 0–1 once: NaN draws no clock.
  const sweep = Number.isFinite(cooldown)
    ? Math.min(1, Math.max(0, cooldown))
    : 0
  const usable = !empty && !disabled && !unavailable
  // Held down by pointer, Enter or Space: the icon dips. Each use flashes the icon white; the
  // count keys the flash so a second use restarts it.
  const [held, setHeld] = React.useState(false)
  const [flashes, setFlashes] = React.useState(0)
  const release = () => setHeld(false)
  // A slot disabled mid-press may never see its pointerup or keyup: release it as it goes.
  React.useEffect(() => {
    if (usable) return () => setHeld(false)
  }, [usable])
  // Timed rather than on animationend, which never fires where motion is reduced (the flash is
  // display: none there).
  React.useEffect(() => {
    if (flashes === 0) return
    const timer = setTimeout(() => setFlashes(0), FLASH_MS)
    return () => clearTimeout(timer)
  }, [flashes])
  const id = React.useId()
  const costId = `${id}-cost`
  const keybindId = `${id}-keybind`
  const recastId = `${id}-recast`
  const chargesId = `${id}-charges`
  const showKeybind = present(keybind)
  const showRecast = present(recast)
  const showCost = present(cost) && !showRecast
  const showCharges = present(charges)
  // Your own description first, then every quantity the slot draws (keybind, cost, recast,
  // charges), so a label you give the slot doesn't hide them from screen readers.
  const describedBy =
    [
      props["aria-describedby"],
      showKeybind ? keybindId : undefined,
      showCost ? costId : undefined,
      showRecast ? recastId : undefined,
      showCharges ? chargesId : undefined,
    ]
      .filter(Boolean)
      .join(" ") || undefined
  return (
    <ButtonPrimitive
      data-slot-empty={empty ? "" : undefined}
      data-proc={proc ? "" : undefined}
      data-unavailable={unavailable ? "" : undefined}
      data-cooldown={sweep > 0 ? "" : undefined}
      data-held={held && usable ? "" : undefined}
      disabled={disabled || unavailable}
      focusableWhenDisabled={unavailable && !disabled ? true : undefined}
      // The SDK accepts className as a function of the button state; keep both forms.
      className={
        typeof className === "function"
          ? (state) => cn(actionSlotVariants({ size }), className(state))
          : cn(actionSlotVariants({ size }), className)
      }
      {...props}
      aria-describedby={describedBy}
      onPointerDown={(event) => {
        onPointerDown?.(event)
        if (usable && event.button === 0 && !event.defaultPrevented)
          setHeld(true)
      }}
      onPointerUp={(event) => {
        onPointerUp?.(event)
        release()
      }}
      onPointerLeave={(event) => {
        onPointerLeave?.(event)
        release()
      }}
      onPointerCancel={(event) => {
        onPointerCancel?.(event)
        release()
      }}
      onKeyDown={(event) => {
        onKeyDown?.(event)
        if (
          usable &&
          (event.key === "Enter" || event.key === " ") &&
          !event.repeat &&
          !event.defaultPrevented
        )
          setHeld(true)
      }}
      onKeyUp={(event) => {
        onKeyUp?.(event)
        if (event.key === "Enter" || event.key === " ") release()
      }}
      onBlur={(event) => {
        onBlur?.(event)
        release()
      }}
      onClick={(event, details) => {
        // The result is returned: a Promise keeps the button pending.
        const result = onClick?.(event, details)
        // An action still recasting doesn't go off, so it doesn't flash.
        if (usable && sweep === 0 && !event.defaultPrevented)
          setFlashes((count) => count + 1)
        return result
      }}
    >
      <span
        aria-hidden={empty || undefined}
        className={cn(
          "absolute inset-0 -z-10 overflow-hidden rounded-[inherit] transition-[scale,filter] duration-[60ms] ease-out group-data-held/slot:scale-95 group-data-held/slot:brightness-[0.88] motion-reduce:transition-none",
          empty
            ? "bg-[linear-gradient(to_bottom,rgb(46_46_46/88%),rgb(37_38_37/88%))] shadow-[inset_0_0_0_1px_rgb(0_0_0/55%),inset_0_1px_0_1px_rgb(255_255_255/7%)]"
            : "border border-black/85 bg-[#1b1b1b] shadow-[0_1px_2px_rgb(0_0_0/70%)] [&>img]:size-full [&>img]:object-cover [&>svg]:size-full",
          /* Disabled, the art greys out; unavailable, it dims and reddens instead. */
          "group-data-unavailable/slot:brightness-50 group-data-unavailable/slot:hue-rotate-[-30deg] group-data-unavailable/slot:saturate-100 group-data-unavailable/slot:sepia group-data-disabled/slot:brightness-50 group-data-disabled/slot:saturate-0 forced-colors:group-data-disabled/slot:text-[GrayText] forced-colors:group-data-disabled/slot:[filter:none]"
        )}
      >
        {children}
        {!empty ? (
          <span className="pointer-events-none absolute inset-0 rounded-[inherit] bg-[linear-gradient(to_bottom,rgb(255_255_255/24%),transparent_36%,transparent_70%,rgb(0_0_0/30%))] shadow-[inset_0_0_0_1px_rgb(255_255_255/18%)]" />
        ) : null}
        {!empty ? (
          // The ready flash: held hidden at its peak while the action recasts, it shows and fades
          // when the recast ends. A transition, so it never plays when the slot first draws.
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-white opacity-0 transition-opacity duration-[250ms] ease-out group-data-cooldown/slot:invisible group-data-cooldown/slot:opacity-55 group-data-cooldown/slot:transition-none motion-reduce:hidden forced-colors:hidden"
          />
        ) : null}
        {sweep > 0 ? (
          // The recast clock: the time still to go is shaded, and the time gone is a
          // pale glass slice of the circle outlined in white, drawn in SVG so its edges stay smooth.
          <>
            <span
              className="pointer-events-none absolute inset-0 bg-[conic-gradient(transparent_0_var(--elapsed),rgb(0_0_0/55%)_var(--elapsed))]"
              style={
                {
                  "--elapsed": `${(1 - sweep) * 360}deg`,
                } as React.CSSProperties
              }
            />
            <RecastWedge elapsed={1 - sweep} />
          </>
        ) : null}
        {flashes > 0 ? (
          // A use: drawn over the recast clock, which a weaponskill starts as it goes off.
          <span
            key={flashes}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 animate-[xiv-flash_120ms_ease-out_forwards] bg-white motion-reduce:hidden forced-colors:hidden"
          />
        ) : null}
      </span>
      {proc ? (
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute -inset-0.5 size-[calc(100%+0.25rem)] overflow-visible drop-shadow-[0_0_3px_rgb(255_200_80/85%)] group-data-unavailable/slot:opacity-100 group-data-disabled/slot:opacity-45 forced-colors:group-data-disabled/slot:opacity-100"
        >
          {/* Marching gold dashes, as the game draws a combo or proc; still when motion is reduced. */}
          <rect
            x="1"
            y="1"
            rx="7"
            className="[height:calc(100%-2px)] [width:calc(100%-2px)] fill-none stroke-[#ffe9a0] stroke-2 [stroke-dasharray:6_4] group-data-disabled/slot:animate-none motion-safe:animate-[xiv-ants_0.6s_linear_infinite] forced-colors:stroke-[Highlight] forced-colors:group-data-disabled/slot:stroke-[GrayText]"
          />
        </svg>
      ) : null}
      {showKeybind ? (
        <span
          id={keybindId}
          className="pointer-events-none absolute -top-0.5 left-0.5 font-xiv-numeric text-[calc(var(--slot-label)*1.12)] leading-none text-white [text-shadow:-1px_-1px_0_#000,1px_-1px_0_#000,-1px_1px_0_#000,1px_1px_0_#000,0_0_3px_rgb(0_0_0/70%)] group-data-unavailable/slot:opacity-100 group-data-disabled/slot:opacity-45 forced-colors:group-data-disabled/slot:opacity-100"
        >
          <span className="sr-only">Key </span>
          {keybind}
        </span>
      ) : null}
      {showRecast ? (
        <span
          id={recastId}
          className="pointer-events-none absolute -bottom-0.5 left-0.5 origin-bottom-left scale-x-[0.8] font-xiv-numeric text-[calc(var(--slot-label)*1.2)] leading-none text-white xiv-hud-outline group-data-unavailable/slot:opacity-100 group-data-disabled/slot:opacity-45 forced-colors:group-data-disabled/slot:opacity-100"
        >
          <span className="sr-only">Recast </span>
          {recast}
          <span className="sr-only"> {recastUnit}</span>
        </span>
      ) : null}
      {showCost ? (
        // In neon-hotbar-manual-01 the cost stands 0.24 of the slot tall, 0.19 of it wide per digit,
        // overhangs the bottom edge by 0.13 of it, and is edged in blue-violet (#5b4a80).
        <span
          id={costId}
          className="pointer-events-none absolute -bottom-1.5 left-0 origin-bottom-left scale-x-[0.7] font-xiv-numeric text-[calc(var(--slot-label)*1.1)] leading-none whitespace-nowrap text-[#ffd5f9] [text-shadow:0_0_1px_#4e3f7a,0_0_2px_#5d4a86,0_1px_1px_rgb(0_0_0/70%)] group-data-unavailable/slot:opacity-100 group-data-disabled/slot:opacity-45 forced-colors:group-data-disabled/slot:opacity-100"
        >
          {cost}
          <span className="sr-only"> {costResource}</span>
        </span>
      ) : null}
      {showCharges ? (
        <span
          id={chargesId}
          className={cn(
            "pointer-events-none absolute right-0.5 bottom-0 font-xiv-numeric text-(length:--slot-label) leading-none text-white group-data-unavailable/slot:opacity-100 group-data-disabled/slot:opacity-45 forced-colors:group-data-disabled/slot:opacity-100",
            chargesKind === "charges"
              ? "[text-shadow:-1px_0_#b53a06,1px_0_#b53a06,0_-1px_#b53a06,0_1px_#b53a06,-1px_-1px_#b53a06,1px_-1px_#b53a06,-1px_1px_#b53a06,1px_1px_#b53a06,0_0_3px_#b53a06]"
              : "xiv-hud-outline"
          )}
        >
          {charges}
          <span className="sr-only">
            {" "}
            {chargesUnit ??
              (chargesKind === "items"
                ? "held"
                : charges === 1 || charges === "1"
                  ? "charge"
                  : "charges")}
          </span>
        </span>
      ) : null}
    </ButtonPrimitive>
  )
}

/* The elapsed slice of the recast clock, from 12 o'clock clockwise: a pie washed pale and
   outlined in white, inset in the slot. In neon-hotbar-recast-uiguide-02 its radius is 0.93 of
   the slot's half-width, and both edges end at the arc. */
const WEDGE_RADIUS = 46

function RecastWedge({ elapsed }: { elapsed: number }) {
  const glass = `${React.useId()}-glass`
  const angle = elapsed * 2 * Math.PI
  const arcX = 50 + WEDGE_RADIUS * Math.sin(angle)
  const arcY = 50 - WEDGE_RADIUS * Math.cos(angle)
  const top = 50 - WEDGE_RADIUS
  const largeArc = elapsed > 0.5 ? 1 : 0
  const pie = `M50 50L50 ${top}A${WEDGE_RADIUS} ${WEDGE_RADIUS} 0 ${largeArc} 1 ${arcX} ${arcY}Z`
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      className="pointer-events-none absolute inset-0 size-full"
    >
      <defs>
        {/* Glass: clear near the hub, a little brighter toward the arc. In the reference the slice
            is mostly the icon at full brightness, so the wash stays light. */}
        <radialGradient
          id={glass}
          gradientUnits="userSpaceOnUse"
          cx="50"
          cy="50"
          r={WEDGE_RADIUS}
        >
          <stop offset="0" stopColor="white" stopOpacity="0.08" />
          <stop offset="0.7" stopColor="white" stopOpacity="0.16" />
          <stop offset="1" stopColor="white" stopOpacity="0.25" />
        </radialGradient>
      </defs>
      <path d={pie} fill={`url(#${glass})`} />
      {/* The edges stay bright: the reference radius line samples #dbdbdc over the dimmed icon. */}
      <path
        d={pie}
        fill="none"
        stroke="rgb(255 255 255 / 74%)"
        strokeWidth={1.25}
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
        style={{ filter: "drop-shadow(0 0 1.5px rgb(255 255 255 / 45%))" }}
      />
    </svg>
  )
}

export { ActionSlot, actionSlotVariants, type ActionSlotProps }
