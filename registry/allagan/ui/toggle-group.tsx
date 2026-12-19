"use client"

import * as React from "react"
import {
  ToggleGroup as ToggleGroupPrimitive,
  Toggle as TogglePrimitive,
} from "@ui-sdk/react/toggle"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

/*
 * default: the segmented switch from the crafting and gathering logs (DISPLAY
 * MODE) and the Party Finder's view toggle, joined segments in a bronze rim with
 * the chosen one washed gold. A resting segment's label is the pill text pushed
 * a step further from the face (whiter on dark pills, deeper on pale ones), so it
 * clears the glass split. The chosen face is the theme's gold mixed into the
 * pill, split like glass (Dark samples #847d65 over #5e5536). Its lightness is
 * capped so the pale glyph drawn on it, taken from the same surface, reads 5:1
 * or better in every theme, hovered too.
 * outline: the Party Finder's category tiles, separate dark squares that take a
 * gold frame and light their corner mark when chosen. A resting tile's label is
 * keyed to its well: near-white on the dark wells, deep on the mid-tone wells of
 * the pale themes. The chosen tile takes the theme's selected-tab colours split
 * like glass, a lighter upper half over a near-black lower one (Dark: #59514b to
 * #433f42, then #1a1a1a to #313329, sampled), its top held between L 0.46 and
 * 0.52 so its label reads in every theme.
 * Focus: a 2px outline of its own (inside a joined segment, just outside a tile),
 * so it never trades places with a pressed shadow. Its colour is the theme's
 * ring, lifted to oklch L 0.9 on the dark themes and deepened to L 0.36 on the
 * pale ones; on a pressed segment it is the cream of the glyph. Each reads 3:1
 * or better against the face or floor next to it in every theme.
 * Disabled: an item fades by its own colours, not element opacity, since the arrow
 * keys still reach it and its focus outline keeps its full strength.
 * Forced colours: each item keeps a ButtonText outline, a pressed one fills with
 * Highlight and opts out of forcing (the Canvas plate forced text gets would hide
 * its HighlightText), a disabled one is GrayText, and focus is a Highlight outline outside the item.
 * spacing: the gap between items in spacing units, as in shadcn. 0 joins them
 * edge to edge. The default is 0 for default and 1 for outline.
 */
const toggleGroupVariants = cva(
  "group/toggle-group flex h-fit w-fit items-stretch gap-[--spacing(var(--gap))]",
  {
    variants: {
      variant: {
        default:
          "rounded-[5px] bg-[#141414] p-px shadow-[0_0_0_1px_color-mix(in_oklab,var(--xiv-frame-hi)_80%,transparent),0_0_0_2px_rgb(0_0_0/55%),0_1px_3px_2px_rgb(0_0_0/40%)] data-vertical:flex-col",
        outline: "data-vertical:flex-col",
      },
    },
    defaultVariants: { variant: "default" },
  }
)

const toggleGroupItemVariants = cva(
  "group/toggle relative isolate inline-flex shrink-0 items-center justify-center gap-1 font-xiv-body whitespace-nowrap transition-[filter,box-shadow,color] duration-100 outline-none select-none [--toggle-ring:oklch(from_var(--ring)_calc(l_+_clamp(0,(l_-_0.7)_*_1000,1)_*_max(0,0.9_-_l)_-_clamp(0,(0.7_-_l)_*_1000,1)_*_max(0,l_-_0.36))_c_h)] before:pointer-events-none before:absolute before:inset-0 before:-z-10 before:rounded-[inherit] before:opacity-0 before:transition-opacity before:duration-100 focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-(--toggle-ring) focus-visible:outline-solid data-pressed:before:opacity-100 motion-reduce:transition-none motion-reduce:before:transition-none forced-colors:outline-1 forced-colors:-outline-offset-1 forced-colors:outline-[ButtonText] forced-colors:outline-solid forced-colors:before:hidden forced-colors:focus-visible:outline-2 forced-colors:focus-visible:outline-offset-1 forced-colors:focus-visible:outline-[Highlight] forced-colors:not-data-disabled:data-pressed:text-[HighlightText] forced-colors:not-data-disabled:data-pressed:shadow-none forced-colors:not-data-disabled:data-pressed:forced-color-adjust-none forced-colors:not-data-disabled:data-pressed:[background:Highlight] forced-colors:not-data-disabled:data-pressed:[text-shadow:none] data-disabled:pointer-events-none data-disabled:[text-shadow:none] data-disabled:before:[filter:saturate(0.35)_brightness(0.8)] forced-colors:data-disabled:text-[GrayText] forced-colors:data-disabled:not-focus-visible:outline-[GrayText] forced-colors:data-disabled:data-pressed:not-focus-visible:outline-3 data-disabled:[&_[data-slot=icon-tile]]:opacity-45 data-disabled:[&_[data-slot=icon-tile]]:saturate-0 forced-colors:data-disabled:[&_[data-slot=icon-tile]]:opacity-100 [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "bg-[linear-gradient(to_bottom,color-mix(in_oklab,var(--xiv-button-top),white_4%),var(--xiv-button-top)_46%,var(--xiv-button-bottom)_54%,color-mix(in_oklab,var(--xiv-button-bottom),black_10%))] text-[oklch(from_var(--xiv-button-text)_min(1,calc(l_+_0.04_-_clamp(0,(0.6_-_l)_*_1000,1)_*_0.1))_c_h)] shadow-[inset_0_1px_0_rgb(255_255_255/16%)] [--toggle-pressed:oklch(from_color-mix(in_oklab,var(--xiv-gold)_42%,var(--xiv-button-bottom))_min(l,0.47)_c_h)] [text-shadow:0_1px_1px_var(--xiv-outline)] before:bg-[linear-gradient(to_bottom,oklch(from_var(--toggle-pressed)_calc(l_+_0.05)_c_h),oklch(from_var(--toggle-pressed)_calc(l_+_0.01)_c_h)_48%,oklch(from_var(--toggle-pressed)_calc(l_-_0.04)_c_h)_52%,var(--toggle-pressed))] before:shadow-[inset_0_1px_2px_rgb(0_0_0/35%),inset_0_-1px_0_rgb(255_250_220/18%)] hover:brightness-120 focus-visible:shadow-[inset_0_1px_0_rgb(255_255_255/16%),0_0_5px_var(--toggle-ring)] focus-visible:-outline-offset-2 data-pressed:text-[oklch(from_var(--toggle-pressed)_0.96_calc(c_*_0.55)_h)] data-pressed:shadow-[inset_0_1px_2px_rgb(0_0_0/35%),inset_0_-1px_0_rgb(255_250_220/18%)] data-pressed:[--toggle-ring:oklch(from_var(--toggle-pressed)_0.96_calc(c_*_0.55)_h)] data-pressed:hover:brightness-110 data-disabled:bg-[linear-gradient(to_bottom,color-mix(in_oklab,var(--xiv-button-top)_55%,var(--xiv-window-bottom)),color-mix(in_oklab,var(--xiv-button-bottom)_55%,var(--xiv-window-bottom)))] data-disabled:text-[color-mix(in_oklab,var(--xiv-button-text)_50%,var(--xiv-button-bottom))] data-disabled:data-pressed:text-[oklch(from_var(--toggle-pressed)_0.72_calc(c_*_0.25)_h)]",
        outline:
          "flex-col rounded-[5px] bg-[linear-gradient(to_bottom,color-mix(in_oklab,var(--xiv-inset-edge),white_8%),var(--xiv-inset-edge))] text-[oklch(from_var(--xiv-inset-edge)_calc(0.97_-_clamp(0,(l_-_0.5)_*_1000,1)_*_0.77)_calc(c_*_0.5)_h)] shadow-[inset_0_0_0_1px_rgb(255_255_255/7%),0_0_0_1px_rgb(0_0_0/55%)] xiv-outline before:bg-[linear-gradient(to_bottom,oklch(from_var(--xiv-tab-active-top)_clamp(0.46,l,0.52)_c_h),oklch(from_var(--xiv-tab-active-top)_clamp(0.38,l,0.47)_c_h)_47%,color-mix(in_oklab,var(--xiv-tab-active-mid),var(--xiv-tab-active-bottom)_15%)_52%,oklch(from_var(--xiv-tab-active-mid)_max(l,0.3)_c_h))] before:shadow-[inset_0_0_0_1.5px_color-mix(in_oklab,var(--xiv-gold),black_22%),inset_0_0_0_2.5px_rgb(0_0_0/60%)] hover:brightness-125 focus-visible:shadow-[inset_0_0_0_1px_rgb(255_255_255/7%),0_0_0_1px_rgb(0_0_0/55%),0_0_6px_var(--toggle-ring)] focus-visible:outline-offset-1 data-pressed:text-(--xiv-tab-active-text) data-pressed:shadow-[inset_0_0_0_1.5px_color-mix(in_oklab,var(--xiv-gold),black_22%),inset_0_0_0_2.5px_rgb(0_0_0/60%),0_0_0_1px_rgb(0_0_0/70%),0_0_4px_rgb(233_196_106/35%)] data-disabled:text-[oklch(from_var(--xiv-inset-edge)_calc(0.97_-_clamp(0,(l_-_0.5)_*_1000,1)_*_0.77)_calc(c_*_0.5)_h/45%)] data-disabled:data-pressed:text-(--xiv-tab-active-text)/50 data-disabled:data-pressed:not-focus-visible:shadow-[inset_0_0_0_1.5px_color-mix(in_oklab,var(--xiv-gold)_45%,black),inset_0_0_0_2.5px_rgb(0_0_0/60%),0_0_0_1px_rgb(0_0_0/70%)]",
      },
      size: {
        default:
          "h-6 min-w-8 px-1.5 text-[0.8125rem] [&_svg:not([class*='size-'])]:size-3.5",
        sm: "h-5 min-w-6 px-1 text-xs [&_svg:not([class*='size-'])]:size-3",
        lg: "h-8 min-w-9 px-2 text-sm [&_svg:not([class*='size-'])]:size-4.5",
      },
    },
    compoundVariants: [
      {
        variant: "outline",
        size: "default",
        className: "h-auto min-h-8 min-w-8 p-1",
      },
      {
        variant: "outline",
        size: "sm",
        className: "h-auto min-h-6 min-w-6 p-0.5",
      },
      {
        variant: "outline",
        size: "lg",
        className: "h-auto min-h-11 min-w-11 p-1",
      },
    ],
    defaultVariants: { variant: "default", size: "default" },
  }
)

/* UI SDK takes className as a string or as a function of the part's state; keep both. */
function withBase<State>(
  base: string,
  className: string | ((state: State) => string | undefined) | undefined
): string | ((state: State) => string) {
  return typeof className === "function"
    ? (state) => cn(base, className(state))
    : cn(base, className)
}

type ToggleGroupContextValue = VariantProps<typeof toggleGroupItemVariants>

const ToggleGroupContext = React.createContext<
  ToggleGroupContextValue & { spacing?: number }
>({
  variant: "default",
  size: "default",
  spacing: 0,
})

/* Rounds only the outer ends when items sit edge to edge, with a hairline between. */
const joinedClassName = {
  default:
    "rounded-none not-first:border-l not-first:border-black/70 not-first:before:-left-px not-first:before:shadow-[inset_1px_0_0_rgb(0_0_0/70%),inset_0_1px_2px_rgb(0_0_0/35%),inset_0_-1px_0_rgb(255_250_220/18%)] first:rounded-l-[4px] last:rounded-r-[4px] group-data-vertical/toggle-group:not-first:before:left-0 group-data-vertical/toggle-group:not-first:before:-top-px group-data-vertical/toggle-group:not-first:before:shadow-[inset_0_1px_0_rgb(0_0_0/70%),inset_0_1px_2px_rgb(0_0_0/35%),inset_0_-1px_0_rgb(255_250_220/18%)] group-data-vertical/toggle-group:not-first:border-t group-data-vertical/toggle-group:not-first:border-l-0 group-data-vertical/toggle-group:first:rounded-[4px_4px_0_0] group-data-vertical/toggle-group:last:rounded-[0_0_4px_4px]",
  outline:
    "rounded-none first:rounded-l-[5px] last:rounded-r-[5px] group-data-vertical/toggle-group:first:rounded-[5px_5px_0_0] group-data-vertical/toggle-group:last:rounded-[0_0_5px_5px]",
} as const

function ToggleGroup({
  className,
  variant: variantProp,
  size: sizeProp,
  spacing,
  orientation = "horizontal",
  style,
  children,
  ...props
}: React.ComponentProps<typeof ToggleGroupPrimitive> &
  ToggleGroupContextValue & {
    spacing?: number
  }) {
  /* null, as cva allows, means the default here, as it does on the items. */
  const variant = variantProp ?? "default"
  const size = sizeProp ?? "default"
  /* A gap is a finite length of zero or more; anything else takes the variant's default. */
  const gap =
    typeof spacing === "number" && Number.isFinite(spacing) && spacing >= 0
      ? spacing
      : variant === "outline"
        ? 1
        : 0
  const context = React.useMemo(
    () => ({ variant, size, spacing: gap }),
    [variant, size, gap]
  )
  return (
    <ToggleGroupPrimitive
      data-variant={variant}
      data-size={size}
      data-spacing={gap}
      orientation={orientation}
      style={
        typeof style === "function"
          ? (state) =>
              ({ "--gap": gap, ...style(state) }) as React.CSSProperties
          : ({ "--gap": gap, ...style } as React.CSSProperties)
      }
      className={withBase(toggleGroupVariants({ variant }), className)}
      {...props}
    >
      {/* Children may be a function of the group's state, as on the SDK root. */}
      {(state) => (
        <ToggleGroupContext.Provider value={context}>
          {typeof children === "function" ? children(state) : children}
        </ToggleGroupContext.Provider>
      )}
    </ToggleGroupPrimitive>
  )
}

function ToggleGroupItem({
  className,
  children,
  variant,
  size,
  ...props
}: React.ComponentProps<typeof TogglePrimitive> & ToggleGroupContextValue) {
  const context = React.useContext(ToggleGroupContext)
  const resolvedVariant = variant ?? context.variant ?? "default"
  return (
    <TogglePrimitive
      data-variant={resolvedVariant}
      data-size={size ?? context.size}
      data-spacing={context.spacing}
      className={withBase(
        cn(
          toggleGroupItemVariants({
            variant: resolvedVariant,
            size: size ?? context.size,
          }),
          context.spacing === 0
            ? joinedClassName[resolvedVariant]
            : resolvedVariant === "default" && "rounded-[4px]"
        ),
        className
      )}
      {...props}
    >
      {(state) => (
        <>
          {typeof children === "function" ? children(state) : children}
          {resolvedVariant === "outline" && (
            <span
              aria-hidden="true"
              data-slot="toggle-group-item-mark"
              className="absolute bottom-[3px] left-[3px] size-1.5 rounded-[1px] bg-black/55 shadow-[inset_0_0_0_1px_rgb(255_255_255/10%)] transition-[background-color,box-shadow] duration-100 group-data-pressed/toggle:bg-[#ffe066] group-data-pressed/toggle:shadow-[0_0_3px_rgb(255_210_70/80%)] group-data-disabled/toggle:opacity-50 group-data-disabled/toggle:saturate-0 motion-reduce:transition-none forced-colors:hidden"
            />
          )}
        </>
      )}
    </TogglePrimitive>
  )
}

export { ToggleGroup, ToggleGroupItem, toggleGroupItemVariants }
