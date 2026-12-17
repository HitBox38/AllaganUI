import * as React from "react"
import { cn } from "cn"

/*
 * Glow and fill for each kind of flying text. Combat text ignores the UI theme.
 * name is what a screen reader hears first, worded as the game's guide
 * captions each kind (neon-flytext-combat-uiguide-02). Status text (Dodge,
 * Miss, Invulnerable) already says what happened, so it has none.
 */
const FLYTEXT_KINDS = {
  "damage-dealt": {
    glow: "#ff7418",
    tint: "#fffaf2",
    label: "#ffd3a0",
    name: "Damage dealt",
  },
  "damage-taken": {
    glow: "#de1a14",
    tint: "#fff6f6",
    label: "#ffc0b8",
    name: "Damage received",
  },
  heal: {
    glow: "#46d424",
    tint: "#f8fff2",
    label: "#d8ffc8",
    name: "HP recovered",
  },
  mp: {
    glow: "#36961a",
    tint: "#f4ffec",
    label: "#f4ffec",
    name: "MP recovered",
  },
  status: {
    glow: "rgb(190 190 190 / 70%)",
    tint: "#d6d6d6",
    label: "#e8e8e8",
    name: "",
  },
  exp: {
    glow: "rgb(255 255 255 / 40%)",
    tint: "#ffffff",
    label: "#ffffff",
    name: "Experience earned",
  },
  item: {
    glow: "rgb(0 0 0 / 90%)",
    tint: "#ffffff",
    label: "#ffffff",
    name: "Item found",
  },
  buff: {
    glow: "#2f8a1c",
    tint: "#ecffe4",
    label: "#ecffe4",
    name: "Enhancing effect applied",
  },
  debuff: {
    glow: "#a8120e",
    tint: "#ff6a5a",
    label: "#ffe0dc",
    name: "Detrimental effect applied",
  },
  progress: {
    glow: "#36961a",
    tint: "#f4ffec",
    label: "#f4ffec",
    name: "Synthesis progress increased",
  },
} as const

type FlytextKind = keyof typeof FLYTEXT_KINDS

type FlytextProps = React.ComponentProps<"span"> & {
  kind?: FlytextKind
  /*
   * "pop" (or true): arrive a little large and settle, as the game's text
   * does, then stay. "fly": the whole life, the pop, then a drift upward as
   * it fades, in 1.4s; unmount it on animationend. Crits pop larger.
   */
  animated?: boolean | "pop" | "fly"
  /*
   * Spoken before the text, since the kind is shown only by its glow. Defaults
   * to the kind's name ("Damage dealt"); pass "" to leave it out.
   */
  kindLabel?: string
}

/* Empty is null, undefined, a boolean, "" or a list of those; 0 is content. */
function hasContent(node: React.ReactNode) {
  return React.Children.toArray(node).some((child) => child !== "")
}

/* One piece of combat text: a hit, a heal, a miss, EXP or an item found. */
function Flytext({
  className,
  kind: kindProp = "damage-dealt",
  animated = false,
  kindLabel,
  style,
  children,
  ...props
}: FlytextProps) {
  /* An unknown kind (from untyped callers) falls back to damage dealt. */
  const kind: FlytextKind = Object.hasOwn(FLYTEXT_KINDS, kindProp)
    ? kindProp
    : "damage-dealt"
  const colors = FLYTEXT_KINDS[kind]
  const spoken = kindLabel ?? colors.name
  return (
    <span
      data-slot="flytext"
      data-kind={kind}
      className={cn(
        "group/flytext inline-flex flex-wrap items-baseline gap-x-1.5 leading-none whitespace-nowrap select-none [--fly-shadow:0_0_1px_var(--fly-glow),0_0_3px_var(--fly-glow),0_0_7px_var(--fly-glow),0_0_13px_color-mix(in_oklab,var(--fly-glow)_65%,transparent),0_1px_1px_rgb(0_0_0/80%)]",
        "has-[[data-critical]]:[--xiv-pop-from:1.6]",
        (animated === true || animated === "pop") &&
          "motion-safe:animate-[xiv-pop-in_120ms_ease-out]",
        // Where motion is reduced the text holds still for as long, so
        // animationend still tells the caller when to remove it.
        animated === "fly" &&
          "motion-safe:animate-[xiv-fly_1.4s_forwards] motion-reduce:animate-[xiv-fly-still_1.4s_forwards]",
        className
      )}
      style={
        {
          "--fly-glow": colors.glow,
          "--fly-tint": colors.tint,
          "--fly-label": colors.label,
          ...style,
        } as React.CSSProperties
      }
      {...props}
    >
      {spoken ? <span className="sr-only">{spoken}: </span> : null}
      {children}
    </span>
  )
}

/*
 * The game sets numbers in old-style figures: 0, 1 and 2 sit at x-height,
 * 3, 5, 7 and 9 hang below the line, 6 and 8 rise above it, and 4 does both.
 * Cinzel only has lining figures, so each digit is set smaller and stretched.
 */
const OLD_STYLE: Record<string, string> = {
  "0": "",
  "1": "",
  "2": "",
  "3": "origin-top scale-y-[1.25]",
  "5": "origin-top scale-y-[1.25]",
  "7": "origin-top scale-y-[1.25]",
  "9": "origin-top scale-y-[1.25]",
  "4": "origin-[50%_42%] scale-y-[1.5]",
  "6": "origin-bottom scale-y-[1.25]",
  "8": "origin-bottom scale-y-[1.25]",
}

function oldStyleFigures(children: React.ReactNode) {
  /* A number prop (417, or 0) is set the same way as the string "417". */
  const text =
    typeof children === "number" && Number.isFinite(children)
      ? String(children)
      : children
  if (typeof text !== "string" || !/\d/.test(text)) return children
  return Array.from(text).map((char, index) =>
    char in OLD_STYLE ? (
      <span
        key={index}
        className={cn(
          "mx-[0.05em] inline-block text-[0.74em]",
          OLD_STYLE[char]
        )}
      >
        {char}
      </span>
    ) : (
      char
    )
  )
}

type FlytextValueProps = React.ComponentProps<"span"> & {
  /* A critical hit: one slanted ! after the number. */
  critical?: boolean
  /* A direct hit: !! instead. */
  directHit?: boolean
}

/* The number, or word, in the game's old-style serif: 417!, Dodge, Miss. */
function FlytextValue({
  className,
  critical = false,
  directHit = false,
  children,
  ...props
}: FlytextValueProps) {
  const marks = directHit ? "!!" : critical ? "!" : null
  return (
    <span
      data-slot="flytext-value"
      data-critical={marks ? "" : undefined}
      className={cn(
        // A critical or direct hit stays larger once its pop settles: 1.35 times a plain hit.
        marks ? "text-[5.25rem]" : "text-[3.875rem]",
        "font-xiv-serif leading-none font-semibold text-(--fly-tint) [font-variant-numeric:oldstyle-nums] [text-shadow:var(--fly-shadow)]",
        "group-data-[kind=status]/flytext:font-normal",
        className
      )}
      {...props}
    >
      {oldStyleFigures(children)}
      {marks ? (
        <>
          <span
            aria-hidden="true"
            className="ml-[0.08em] inline-block -skew-x-12 font-xiv-serif text-[1.05em] font-normal tracking-[-0.1em]"
          >
            {marks}
          </span>
          <span className="sr-only">
            {directHit ? " (direct hit)" : " (critical hit)"}
          </span>
        </>
      ) : null}
    </span>
  )
}

/* MP and EXP after the number, in wide capitals. */
function FlytextUnit({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="flytext-unit"
      className={cn(
        "font-xiv-wide text-[1.125rem] text-(--fly-tint) [text-shadow:var(--fly-shadow)]",
        className
      )}
      {...props}
    />
  )
}

/* Plain sans text: the action name before a hit, a gained status, an item's name. */
function FlytextLabel({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="flytext-label"
      className={cn(
        "font-xiv-body text-[1.375rem] font-medium text-(--fly-label) [text-shadow:0_0_1px_rgb(0_0_0),0_0_3px_rgb(0_0_0/80%),0_0_6px_color-mix(in_oklab,var(--fly-glow)_55%,transparent)]",
        className
      )}
      {...props}
    />
  )
}

/* A second line under the value, such as the EXP bonus (+49%). */
function FlytextNote({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="flytext-note"
      className={cn(
        "basis-full pl-[3.6em] font-xiv-body text-[1.375rem] text-(--fly-tint) [text-shadow:var(--fly-shadow)]",
        className
      )}
      {...props}
    />
  )
}

/*
 * A status or item icon beside the text. Put an IconTile or an image inside.
 * Status icons are cut like the game's: enhancements point up, enfeeblements
 * point down. rank is the white roman numeral some status icons carry at the
 * bottom (Raptor Form's II); it overhangs the icon's lower edge. It is drawn
 * only: say it in the text too where it matters.
 */
function FlytextIcon({
  className,
  shape = "square",
  rank,
  children,
  ...props
}: React.ComponentProps<"span"> & {
  shape?: "square" | "enhancement" | "enfeeblement"
  rank?: React.ReactNode
}) {
  return (
    <span
      data-slot="flytext-icon"
      data-shape={shape}
      className={cn(
        "[container-type:size] relative inline-grid h-10 w-9 shrink-0 self-center",
        "data-[shape=square]:rounded-[0.25rem] data-[shape=square]:shadow-[0_0_0_1px_rgb(0_0_0/80%),0_1px_3px_rgb(0_0_0/70%)] data-[shape=square]:[&>:not([data-slot=flytext-icon-rank])]:overflow-hidden data-[shape=square]:[&>:not([data-slot=flytext-icon-rank])]:rounded-[0.25rem]",
        "data-[shape=enhancement]:[filter:drop-shadow(0_0_0.5px_rgb(0_0_0))_drop-shadow(0_0_1px_rgb(0_0_0))_drop-shadow(0_1px_2px_rgb(0_0_0/70%))] data-[shape=enhancement]:[&>:not([data-slot=flytext-icon-rank])]:[clip-path:polygon(50%_0,100%_20%,100%_100%,0_100%,0_20%)]",
        "data-[shape=enfeeblement]:[filter:drop-shadow(0_0_0.5px_rgb(0_0_0))_drop-shadow(0_0_1px_rgb(0_0_0))_drop-shadow(0_1px_2px_rgb(0_0_0/70%))] data-[shape=enfeeblement]:[&>:not([data-slot=flytext-icon-rank])]:[clip-path:polygon(0_0,100%_0,100%_80%,50%_100%,0_80%)]",
        "data-[shape=enfeeblement]:[&>:not([data-slot=flytext-icon-rank])]:rounded-none! data-[shape=enhancement]:[&>:not([data-slot=flytext-icon-rank])]:rounded-none!",
        className
      )}
      {...props}
    >
      {children}
      {hasContent(rank) ? (
        <span
          aria-hidden="true"
          data-slot="flytext-icon-rank"
          className="pointer-events-none absolute -bottom-[0.45em] left-1/2 -translate-x-1/2 font-xiv-serif text-[66cqh] leading-none font-semibold text-[#f6f6f2] [text-shadow:-1px_-1px_0_#1a1a1a,1px_-1px_0_#1a1a1a,-1px_1px_0_#1a1a1a,1px_1px_0_#1a1a1a,0_0_2px_rgb(0_0_0/80%)]"
        >
          {rank}
        </span>
      ) : null}
    </span>
  )
}

/* The small damage-type mark before a hit: a blade for physical, a spark for magic. */
function FlytextDamageType({
  className,
  type = "physical",
  ...props
}: Omit<React.ComponentProps<"svg">, "children"> & {
  type?: "physical" | "magical"
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      data-slot="flytext-damage-type"
      data-type={type}
      className={cn(
        "size-7 shrink-0 self-center drop-shadow-[0_0_2px_rgb(0_0_0/90%)]",
        className
      )}
      {...props}
    >
      {type === "physical" ? (
        <>
          <path
            d="M20.6 2.4 21.2 6 10.6 16.6 7.4 13.4 18 2.8z"
            fill="#6ec8ff"
            stroke="#0c3a66"
            strokeWidth="1"
            strokeLinejoin="round"
          />
          <path d="M19.8 3.4 9.4 13.8" stroke="#e8f7ff" strokeWidth="1.2" />
          <path
            d="M5.6 12.4 11.6 18.4M7.6 16.4 3.4 20.6"
            stroke="#1d4d82"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </>
      ) : (
        <>
          <path
            d="M12 2.5 14.2 9.8 21.5 12 14.2 14.2 12 21.5 9.8 14.2 2.5 12 9.8 9.8z"
            fill="#b58cff"
            stroke="#3a1a7a"
            strokeWidth="1"
            strokeLinejoin="round"
          />
          <circle cx="12" cy="12" r="2.6" fill="#f4ecff" />
        </>
      )}
    </svg>
  )
}

export {
  FLYTEXT_KINDS,
  Flytext,
  FlytextDamageType,
  FlytextIcon,
  FlytextLabel,
  FlytextNote,
  FlytextUnit,
  FlytextValue,
  type FlytextKind,
}
