"use client"

import * as React from "react"
import { Switch as SwitchPrimitive, SwitchThumb } from "@ui-sdk/react/switch"
import { cn } from "cn"

/*
 * FFXIV has no sliding switch. Its two-state control is the rocker at the top
 * of Character Configuration's icon rail, drawn here as a real rocker: one
 * paddle in a gold-rimmed housing, its two halves meeting at a shallow angle
 * and pivoting on the crease like a light switch. The end that is on lies flush
 * and lit cyan; the other stands proud as a silver key, so you press the raised
 * end to rock it over. The first half (top, or start when horizontal) is the
 * unchecked side and the second the checked side. `uncheckedIcon` and
 * `checkedIcon` label them: an svg is filled with --xiv-switch-ink and stroked
 * with --xiv-switch-detail, and its parts can read either variable.
 */
const SIZES = {
  vertical: {
    sm: "h-[2.875rem] w-6 rounded-[4px] [--r:2px] perspective-[11rem]",
    default: "h-[4.375rem] w-9 rounded-[5px] [--r:3px] perspective-[16.75rem]",
    lg: "h-[6.25rem] w-[3.25rem] rounded-[6px] [--r:4px] perspective-[24rem]",
  },
  horizontal: {
    sm: "h-6 w-[2.875rem] rounded-[4px] [--r:2px] perspective-[11rem]",
    default: "h-9 w-[4.375rem] rounded-[5px] [--r:3px] perspective-[16.75rem]",
    lg: "h-[3.25rem] w-[6.25rem] rounded-[6px] [--r:4px] perspective-[24rem]",
  },
} as const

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
 * The raised end's silver face, measured from the game: shaded under the end
 * cap, brightening toward the crease, where a single dark line meets the other
 * half.
 */
const KEY_FACE =
  "before:absolute before:inset-0 before:-z-10 before:rounded-(--r) before:bg-[linear-gradient(var(--key-dir),#969696,#8c8c8c_5%,#949494_19%,#9a9a9a_28%,#a6a6a6_42%,#b1b1b1_61%,#c1c1c1_81%,#c8c8c8_95%,#c0c0c0_calc(100%_-_1px),#475c57_calc(100%_-_1px))] before:shadow-[inset_1px_0_0_rgb(255_255_255/40%),inset_-1px_0_0_rgb(0_0_0/18%),0_1px_2px_rgb(0_0_0/55%)]"

/*
 * The key's end cap: a face square to the paddle at each outer end. It stands
 * edge-on while its half lies flush and turns toward you as the half rises,
 * filling the housing to the rim like the bright lip on the game's key.
 */
const CAP =
  "pointer-events-none absolute bg-[linear-gradient(var(--key-dir),#a8a7a3,#b5b5b5_35%,#c0c0c0_65%,#d2d2d2)] backface-hidden forced-colors:hidden"

/* The flush end, lit cyan from behind over the key and brightest along its top edge. */
const LIT_FACE =
  "after:absolute after:inset-0 after:-z-10 after:rounded-(--r) after:border after:border-[#3fe0e8] after:border-t-[#03fffe] after:bg-[linear-gradient(to_bottom,#9efbff,#94e2ef_9%,#80d7e8_18%,#76d3e2_27%,#3fbecf_32%,#27b3c4_36%,#2eadbc_45%,#3da9b5_55%,#4ea1a9_70%,#5c9da3_82%,#6fbdc1_92%,#77d4d9_95%,#61a8ae)] after:opacity-0 after:shadow-[0_0_3px_rgb(40_230_240/45%),inset_0_0_2px_rgb(160_255_255/45%)] forced-colors:after:border-[Highlight] forced-colors:after:bg-none forced-colors:after:bg-[Highlight] forced-colors:after:shadow-none forced-colors:after:forced-color-adjust-none forced-colors:group-data-disabled/switch:after:border-[GrayText] forced-colors:group-data-disabled/switch:after:bg-[GrayText]"

/*
 * Icon art: grey sunk into the silver key with pale sticks or buttons, pale
 * cyan with deep blue detail when lit. Forced colours keep the art legible on
 * either face.
 */
const ART =
  "[&>svg]:pointer-events-none [&>svg]:shrink-0 [&>svg:not([class*='size-'])]:size-[88%] [&>svg]:fill-(--xiv-switch-ink) [&>svg]:stroke-(--xiv-switch-detail) [--xiv-switch-ink:#494949] [--xiv-switch-detail:#c4c4c4] [&>svg]:[filter:drop-shadow(0_1px_0_rgb(255_255_255/50%))_drop-shadow(0_-1px_0_rgb(0_0_0/22%))] forced-colors:[--xiv-switch-ink:ButtonText] forced-colors:[--xiv-switch-detail:Canvas] forced-colors:group-data-disabled/switch:[--xiv-switch-ink:GrayText] forced-colors:[&>svg]:forced-color-adjust-none forced-colors:[&>svg]:filter-none!"

/*
 * The lit half's art, behind the group state that lights it. On the raised key
 * the end cap takes the outer end, so the art sits a little toward the crease.
 */
const LIT_ART = {
  unchecked:
    "group-data-unchecked/switch:[--xiv-switch-ink:#e2fbff] group-data-unchecked/switch:[--xiv-switch-detail:#0a6f99] group-data-unchecked/switch:[&>svg]:[filter:drop-shadow(0_0_1.5px_rgb(0_70_110/70%))] forced-colors:group-data-unchecked/switch:[--xiv-switch-ink:HighlightText]! forced-colors:group-data-unchecked/switch:[--xiv-switch-detail:Highlight]! forced-colors:group-data-disabled/switch:group-data-unchecked/switch:[--xiv-switch-ink:Canvas]! forced-colors:group-data-disabled/switch:group-data-unchecked/switch:[--xiv-switch-detail:GrayText]!",
  checked:
    "group-data-checked/switch:[--xiv-switch-ink:#e2fbff] group-data-checked/switch:[--xiv-switch-detail:#0a6f99] group-data-checked/switch:[&>svg]:[filter:drop-shadow(0_0_1.5px_rgb(0_70_110/70%))] forced-colors:group-data-checked/switch:[--xiv-switch-ink:HighlightText]! forced-colors:group-data-checked/switch:[--xiv-switch-detail:Highlight]! forced-colors:group-data-disabled/switch:group-data-checked/switch:[--xiv-switch-ink:Canvas]! forced-colors:group-data-disabled/switch:group-data-checked/switch:[--xiv-switch-detail:GrayText]!",
}

/*
 * The silver key is always there; the light and the art's colours fade over it
 * as the paddle passes level, not when the press starts.
 */
const LIGHT_CHANGE =
  "[transition-property:--xiv-switch-ink,--xiv-switch-detail] delay-40 duration-45 before:transition-[filter] before:duration-100 after:transition-opacity after:delay-40 after:duration-45 [&>svg]:transition-[filter,translate] [&>svg]:delay-40 [&>svg]:duration-45 motion-reduce:transition-none motion-reduce:before:transition-none motion-reduce:after:transition-none motion-reduce:[&>svg]:transition-none"

type SwitchProps = Omit<
  React.ComponentProps<typeof SwitchPrimitive>,
  "children"
> & {
  size?: "sm" | "default" | "lg"
  orientation?: "vertical" | "horizontal"
  /* Art for the first half, lit while the switch is off. */
  uncheckedIcon?: React.ReactNode
  /* Art for the second half, lit while the switch is on. */
  checkedIcon?: React.ReactNode
}

function Switch({
  className,
  size = "default",
  orientation = "vertical",
  uncheckedIcon,
  checkedIcon,
  onCheckedChange,
  ...props
}: SwitchProps) {
  const vertical = orientation === "vertical"
  const half = cn(
    "relative grid min-h-0 min-w-0 place-items-center transform-3d",
    KEY_FACE,
    LIT_FACE,
    ART,
    LIGHT_CHANGE
  )
  return (
    <SwitchPrimitive
      data-size={size}
      data-orientation={orientation}
      onCheckedChange={(next, details) => {
        /* Like a real rocker, pressing the end that is already down changes nothing. Space and labels still toggle. */
        const target = details.event?.target
        const pressed =
          target instanceof Element
            ? target.closest("[data-switch-half]")
            : null
        if (
          pressed?.getAttribute("data-switch-half") ===
          (next ? "unchecked" : "checked")
        ) {
          details.cancel()
          return
        }
        onCheckedChange?.(next, details)
      }}
      className={withBase(
        cn(
          "peer group/switch relative isolate inline-grid shrink-0 overflow-clip border-2 border-transparent outline-none select-none",
          "[background:linear-gradient(#272625,#272625)_padding-box,linear-gradient(to_bottom,#fdf3ab,#dcc08c_12%,#c9a680_50%,#bd987b_85%,#d9a88a)_border-box]",
          "shadow-[0_0_0_1px_rgb(20_16_12/85%),inset_0_0_0_1px_#6e5a47,0_2px_4px_rgb(0_0_0/45%)]",
          /*
           * Each half leans --rock out of the paddle, and the paddle tilts
           * --rock × --side × --press on the crease. --side is 1 with the first
           * end down and -1 with the second. --press is 1 at rest, eases toward
           * level while the raised end (or Space) is held, and pushes a hair
           * deeper while the end that is already down is pressed. The press goes
           * down quickly and evenly; the release snaps over with a little
           * overshoot.
           */
          "[--press:1] [--rock-ease:cubic-bezier(0.55,0,0.2,1.3)] [--rock-ms:170ms] [--rock:18deg] [--side:1] active:[--press:0.35] active:[--rock-ease:cubic-bezier(0.2,0.7,0.3,1)] active:[--rock-ms:70ms] data-checked:[--side:-1]",
          "data-readonly:[--press:1]! data-checked:has-[[data-switch-half=checked]:active]:[--press:1.08] data-unchecked:has-[[data-switch-half=unchecked]:active]:[--press:1.08] data-disabled:[--press:1]!",
          /* Focus is a pale band of the ring colour between dark edges, so it reads on dark and pale windows alike. */
          "focus-visible:shadow-[0_0_0_1px_#2a2118,0_0_0_3px_color-mix(in_oklab,var(--ring),white_45%),0_0_0_4.5px_rgb(0_0_0/70%),0_0_6px_2px_color-mix(in_oklab,var(--ring)_60%,transparent)]",
          /* Forced colours drop the gradients and shadows: a ButtonText housing, a Highlight lit half and a Highlight focus outline. Disabled, the housing, the art and the lit half are GrayText. */
          "forced-colors:border-[ButtonText] forced-colors:focus-visible:outline-2 forced-colors:focus-visible:outline-offset-2 forced-colors:focus-visible:outline-[Highlight] forced-colors:focus-visible:outline-solid forced-colors:data-disabled:border-[GrayText] forced-colors:data-disabled:opacity-100",
          /* Disabled and read-only keys neither light on hover nor take the press. */
          "data-readonly:cursor-default data-disabled:cursor-not-allowed data-disabled:opacity-50 data-disabled:saturate-0 data-readonly:[&_[data-switch-half]]:pointer-events-none data-disabled:[&_[data-switch-half]]:pointer-events-none",
          vertical
            ? "px-[2px] py-px [--key-a:to_bottom] [--key-b:to_top]"
            : "px-px py-[2px] [--dir:1] [--key-a:to_right] [--key-b:to_left] rtl:[--dir:-1] rtl:[--key-a:to_left] rtl:[--key-b:to_right]",
          SIZES[orientation][size]
        ),
        className
      )}
      {...props}
    >
      <SwitchThumb
        className={cn(
          "relative grid size-full transition-transform duration-(--rock-ms) ease-(--rock-ease) transform-3d motion-reduce:transition-none",
          vertical
            ? "[transform:rotateX(calc(var(--rock)*var(--side)*var(--press)))] grid-rows-2"
            : "[transform:rotateY(calc(var(--rock)*var(--side)*var(--press)*-1))] grid-cols-2 rtl:[transform:rotateY(calc(var(--rock)*var(--side)*var(--press)))]"
        )}
      >
        <span
          aria-hidden="true"
          data-slot="switch-key"
          data-switch-half="unchecked"
          className={cn(
            half,
            "[--key-dir:var(--key-a)]",
            /* The crease corners are square; only the ends are rounded. */
            vertical
              ? "origin-bottom [transform:rotateX(calc(var(--rock)*-1))] before:rounded-b-none after:rounded-b-none"
              : "origin-right [transform:rotateY(var(--rock))] before:rounded-e-none after:rounded-e-none rtl:origin-left rtl:[transform:rotateY(calc(var(--rock)*-1))]",
            "group-data-unchecked/switch:after:opacity-100 group-data-checked/switch:hover:before:brightness-110",
            vertical
              ? "group-data-checked/switch:[&>svg]:translate-y-[4%]"
              : "group-data-checked/switch:[&>svg]:translate-x-[calc(4%*var(--dir))]",
            LIT_ART.unchecked
          )}
        >
          <span
            className={cn(
              CAP,
              vertical
                ? "inset-x-0 bottom-full h-[29%] origin-bottom [transform:rotateX(90deg)]"
                : "inset-y-0 end-full w-[29%] origin-right [transform:rotateY(-90deg)] rtl:origin-left rtl:[transform:rotateY(90deg)]"
            )}
          />
          {uncheckedIcon}
        </span>
        <span
          aria-hidden="true"
          data-slot="switch-key"
          data-switch-half="checked"
          className={cn(
            half,
            "[--key-dir:var(--key-b)]",
            vertical
              ? "origin-top [transform:rotateX(var(--rock))] before:rounded-t-none after:rounded-t-none"
              : "origin-left [transform:rotateY(calc(var(--rock)*-1))] before:rounded-s-none after:rounded-s-none rtl:origin-right rtl:[transform:rotateY(var(--rock))]",
            "group-data-checked/switch:after:opacity-100 group-data-unchecked/switch:hover:before:brightness-110",
            vertical
              ? "group-data-unchecked/switch:[&>svg]:-translate-y-[4%]"
              : "group-data-unchecked/switch:[&>svg]:translate-x-[calc(-4%*var(--dir))]",
            LIT_ART.checked
          )}
        >
          <span
            className={cn(
              CAP,
              vertical
                ? "inset-x-0 top-full h-[29%] origin-top [transform:rotateX(-90deg)]"
                : "inset-y-0 start-full w-[29%] origin-left [transform:rotateY(90deg)] rtl:origin-right rtl:[transform:rotateY(-90deg)]"
            )}
          />
          {checkedIcon}
        </span>
      </SwitchThumb>
    </SwitchPrimitive>
  )
}

export { Switch }
