"use client"

import * as React from "react"
import { Switch as SwitchPrimitive, SwitchThumb } from "@ui-sdk/react/switch"
import { cn } from "cn"

/*
 * FFXIV has no sliding switch. Its two-state control is the rocker at the top
 * of Character Configuration's icon rail: a gold-rimmed housing split in two,
 * gamepad mode above mouse mode. The active half is pressed in and lit cyan;
 * the other stands proud as a silver key. Here the first half (top, or start
 * when horizontal) is the unchecked side and the second the checked side.
 * `uncheckedIcon` and `checkedIcon` label them.
 */
const SIZES = {
  vertical: {
    sm: "h-[2.875rem] w-6 rounded-[4px] [--g:1px] [--p:2px]",
    default: "h-[4.375rem] w-9 rounded-[5px] [--g:2px] [--p:3px]",
    lg: "h-[6.25rem] w-[3.25rem] rounded-[6px] [--g:2px] [--p:3px]",
  },
  horizontal: {
    sm: "h-6 w-[2.875rem] rounded-[4px] [--g:1px] [--p:2px]",
    default: "h-9 w-[4.375rem] rounded-[5px] [--g:2px] [--p:3px]",
    lg: "h-[3.25rem] w-[6.25rem] rounded-[6px] [--g:2px] [--p:3px]",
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

/* The raised half's silver face, lit from the end that stands proud. */
const KEY_FACE =
  "before:absolute before:-z-10 before:[inset:var(--key-inset)] before:rounded-[3px] before:bg-[linear-gradient(var(--key-dir),#6f675c,#cfcfc7_6%,#afafaf_9%,#c8c8c8_18%,#868686_22%,#a8a8a8_60%,#c9c9c9_95%,#adaaa5)] before:opacity-0 before:shadow-[inset_1px_0_0_rgb(255_255_255/40%),inset_-1px_0_0_rgb(0_0_0/18%),0_1px_2px_rgb(0_0_0/55%)] before:transition-opacity before:duration-150"

function Switch({
  className,
  size = "default",
  orientation = "vertical",
  uncheckedIcon,
  checkedIcon,
  ...props
}: Omit<React.ComponentProps<typeof SwitchPrimitive>, "children"> & {
  size?: "sm" | "default" | "lg"
  orientation?: "vertical" | "horizontal"
  /* Art for the first half, lit while the switch is off. */
  uncheckedIcon?: React.ReactNode
  /* Art for the second half, lit while the switch is on. */
  checkedIcon?: React.ReactNode
}) {
  const vertical = orientation === "vertical"
  /* Icon art is embossed grey on the silver key, pale cyan with a deep blue edge when lit. */
  const half = cn(
    "relative isolate grid min-h-0 min-w-0 place-items-center",
    "[&>svg]:pointer-events-none [&>svg]:shrink-0 [&>svg]:transition-[fill,stroke] [&>svg]:duration-150 [&>svg:not([class*='size-'])]:size-[88%]",
    KEY_FACE
  )
  return (
    <SwitchPrimitive
      data-size={size}
      data-orientation={orientation}
      className={withBase(
        cn(
          "peer group/switch relative isolate inline-grid shrink-0 gap-(--g) border-2 border-transparent p-(--p) outline-none select-none",
          "[background:linear-gradient(#272625,#272625)_padding-box,linear-gradient(to_bottom,#fdf3ab,#dcc08c_12%,#c9a680_50%,#bd987b_85%,#d9a88a)_border-box]",
          "shadow-[0_0_0_1px_rgb(20_16_12/85%),inset_0_0_0_1px_#6e5a47,0_2px_4px_rgb(0_0_0/45%)]",
          /* Focus is a pale band of the ring colour between dark edges, so it reads on dark and pale windows alike. */
          "hover:brightness-110 focus-visible:shadow-[0_0_0_1px_#2a2118,0_0_0_3px_color-mix(in_oklab,var(--ring),white_45%),0_0_0_4.5px_rgb(0_0_0/70%),0_0_6px_2px_color-mix(in_oklab,var(--ring)_60%,transparent)]",
          /* Forced colours drop the gradients and shadows: a ButtonText housing, a Highlight lit half and a Highlight focus outline. */
          "forced-colors:border-[ButtonText] forced-colors:focus-visible:outline-2 forced-colors:focus-visible:outline-offset-2 forced-colors:focus-visible:outline-[Highlight] forced-colors:focus-visible:outline-solid",
          "data-readonly:cursor-default data-disabled:cursor-not-allowed data-disabled:opacity-50 data-disabled:saturate-0",
          vertical
            ? "grid-rows-2 [--key-a:to_bottom] [--key-b:to_top] [--key-inset:0_calc(-1px_-_var(--p))]"
            : "grid-cols-2 [--key-a:to_right] [--key-b:to_left] [--key-inset:calc(-1px_-_var(--p))_0]",
          SIZES[orientation][size]
        ),
        className
      )}
      {...props}
    >
      <SwitchThumb
        className={cn(
          "pointer-events-none absolute rounded-[3px] border border-[#3fe0e8] border-t-[#03fffe] bg-[linear-gradient(to_bottom,#9efbff,#94e2ef_9%,#80d7e8_18%,#76d3e2_27%,#3fbecf_32%,#27b3c4_36%,#2eadbc_45%,#3da9b5_55%,#4ea1a9_70%,#5c9da3_82%,#6fbdc1_92%,#77d4d9_95%,#61a8ae)] shadow-[0_0_3px_rgb(40_230_240/45%),inset_0_0_2px_rgb(160_255_255/45%)] transition-transform duration-150 ease-out forced-colors:border-[Highlight] forced-colors:bg-[Highlight]",
          vertical
            ? "inset-x-(--p) top-(--p) h-[calc((100%_-_2*var(--p)_-_var(--g))/2)] data-checked:translate-y-[calc(100%_+_var(--g))]"
            : "inset-y-(--p) start-(--p) w-[calc((100%_-_2*var(--p)_-_var(--g))/2)] data-checked:translate-x-[calc(100%_+_var(--g))] rtl:data-checked:-translate-x-[calc(100%_+_var(--g))]"
        )}
      />
      <span
        aria-hidden="true"
        data-slot="switch-key"
        data-side="unchecked"
        className={cn(
          half,
          "[--key-dir:var(--key-a)] group-data-checked/switch:before:opacity-100",
          "group-data-checked/switch:[&>svg]:fill-[#8c8c8c] group-data-checked/switch:[&>svg]:stroke-[#767676] group-data-checked/switch:[&>svg]:[filter:drop-shadow(0_1px_0_rgb(255_255_255/45%))_drop-shadow(0_-1px_0_rgb(0_0_0/15%))]",
          "group-data-unchecked/switch:[&>svg]:fill-[#d3f8ff] group-data-unchecked/switch:[&>svg]:stroke-[#0b6a93] group-data-unchecked/switch:[&>svg]:[filter:drop-shadow(0_0_1.5px_rgb(0_70_110/70%))]"
        )}
      >
        {uncheckedIcon}
      </span>
      <span
        aria-hidden="true"
        data-slot="switch-key"
        data-side="checked"
        className={cn(
          half,
          "[--key-dir:var(--key-b)] group-data-unchecked/switch:before:opacity-100",
          "group-data-unchecked/switch:[&>svg]:fill-[#8c8c8c] group-data-unchecked/switch:[&>svg]:stroke-[#767676] group-data-unchecked/switch:[&>svg]:[filter:drop-shadow(0_1px_0_rgb(255_255_255/45%))_drop-shadow(0_-1px_0_rgb(0_0_0/15%))]",
          "group-data-checked/switch:[&>svg]:fill-[#d3f8ff] group-data-checked/switch:[&>svg]:stroke-[#0b6a93] group-data-checked/switch:[&>svg]:[filter:drop-shadow(0_0_1.5px_rgb(0_70_110/70%))]"
        )}
      >
        {checkedIcon}
      </span>
    </SwitchPrimitive>
  )
}

export { Switch }
