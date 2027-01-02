import * as React from "react"
import {
  mergeProps,
  renderElement,
  type RenderProp,
} from "@ui-sdk/react/primitive"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

/*
 * Colours that differ between the pale and the dark themes are read from the
 * nearest theme's own tokens, so a named theme decides whatever class the
 * root carries. A token's lightness says which kind of theme it belongs to:
 * the inset well is pale on Light, Clear White and Clear Pink and dark
 * elsewhere, and so is the window floor.
 */
const PALE_WELL = "clamp(0, (l - 0.62) * 10, 1)"
/* Dark themes: the well shaded down from --xiv-inset (#434343 to #323232 in Dark); it fades out over the pale themes' own inset gradient. */
const countWell = (by: number) =>
  `oklch(from var(--xiv-inset) calc(l * ${by}) calc(c * ${by}) h / calc(1 - ${PALE_WELL}))`
/* The label grey, taken darker where it's a dark letter on a pale well. */
const countText =
  "oklch(from var(--xiv-label) calc(l - clamp(0, (0.6 - l) * 10, 1) * 0.15) c h)"
/*
 * The tag gold: #f1b83d on Dark, lifted on lighter dark floors so it clears
 * 4.5:1 on Clear Green's #30621b, and a deep orange on the pale floors.
 */
const PALE_FLOOR = "clamp(0, (l - 0.6) * 10, 1)"
const tagGold = `oklch(from var(--xiv-window-bottom) calc((1 - ${PALE_FLOOR}) * (0.814 + max(0, l - 0.3) * 0.6) + ${PALE_FLOOR} * 0.42) calc(0.148 - ${PALE_FLOOR} * 0.03) calc(82.5 - ${PALE_FLOOR} * 34))`
/*
 * The count box's rim. On a dark floor: a line a step below the floor at the
 * sides and a darker one along the top (#2e2e2e and #222222 on #313031 in the
 * Dark reference). On a pale floor: the inset edge at 65%.
 */
const darkRim = (by: number) =>
  `oklch(from var(--xiv-window-bottom) calc(l * ${by}) c h / calc(1 - ${PALE_FLOOR}))`
const countRimPale =
  "oklch(from var(--xiv-inset-edge) l c h / calc(0.65 * clamp(0, (l - 0.5) * 10, 1)))"

const badgeVariants = cva(
  "group/badge inline-flex w-fit shrink-0 items-center justify-center gap-1 overflow-hidden font-xiv-body leading-none whitespace-nowrap outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--ring) focus-visible:outline-solid forced-colors:focus-visible:outline-[Highlight] [a]:hover:underline [a]:hover:underline-offset-2 [button]:hover:underline [button]:hover:underline-offset-2 [&>svg]:pointer-events-none [&>svg]:size-3 [&>svg]:shrink-0",
  {
    variants: {
      variant: {
        /* The white plaque that reads LT, ST or ET beside the HUD clock. In em, so it scales with the clock. */
        default:
          "h-[1.35em] min-w-[2.75em] rounded-[0.35em] bg-[linear-gradient(to_bottom,#ffffff_60%,#f3ecda)] px-[0.2em] pt-[0.1em] font-xiv-wide text-[0.9375rem] tracking-tight text-[#775c1c] shadow-[0_0_0_1.5px_#a3864a,0_0_3px_1.5px_rgb(150_118_52/75%)] [text-shadow:0_0_1px_rgb(255_240_200/90%)]",
        /*
         * The dark pill that holds a home World icon and name on portraits: a
         * hard-edged, near-opaque #070707 capsule in the reference.
         */
        secondary:
          "h-[1.125rem] rounded-full bg-[#070707] px-2 text-[0.75rem] text-[#f2e8d0] shadow-[0_0_0_1px_rgb(0_0_0/40%)] [&>svg]:text-[#e8c66e] [&>svg]:drop-shadow-[0_0_2px_rgb(232_198_110/60%)]",
        /*
         * The sunken count box at the end of Duty Finder and shop rows: #434343
         * to #313131 in Dark, the pale inset well on the light themes (#a4a4a6 to
         * #b5b7b9 in the Clear White reference). Its rim is crisp: on the dark
         * floors a 1px line a step below the floor at the sides and darker on
         * top, with a lit line under it (#504f50 in the Dark reference); on the
         * pale ones the inset edge.
         */
        outline: `h-[1.125rem] min-w-8 justify-end rounded-[0.25rem] bg-[image:var(--count-well),linear-gradient(to_bottom,var(--xiv-inset-from),var(--xiv-inset-to))] px-1.5 font-xiv-body text-[0.8125rem] text-(--count-text) tabular-nums shadow-[inset_0_1px_1px_rgb(0_0_0/38%),0_1px_0_rgb(255_255_255/18%),0_-1px_0_var(--count-rim-top),0_0_0_1px_var(--count-rim),0_0_0_1px_var(--count-rim-pale)] forced-colors:border forced-colors:border-[CanvasText]`,
        /* A warning plaque, for expired or locked entries. */
        destructive:
          "h-[1.125rem] rounded-[0.25rem] bg-[linear-gradient(to_bottom,#9a2a26,#5e1210)] px-1.5 text-[0.75rem] font-bold text-[#ffe2c8] shadow-[0_0_0_1px_rgb(0_0_0/70%),inset_0_1px_0_rgb(255_200_170/30%)] [text-shadow:0_1px_1px_rgb(0_0_0/80%)]",
        /* A bracketed listing tag, like [Loot] or [Duty Complete] in the Party Finder. */
        tag: "text-[0.875rem] text-(--tag-gold) xiv-outline before:content-['['] after:content-[']']",
        /* On the amber hover wash the text takes the theme's selected colour. */
        ghost:
          "h-[1.125rem] rounded-full px-2 text-[0.75rem] text-xiv-text xiv-outline hover:bg-(--xiv-select) hover:text-xiv-selected-text",
        link: "text-[0.8125rem] text-xiv-notice underline-offset-2 xiv-outline hover:underline",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

const VARIANT_STYLE: Partial<Record<string, React.CSSProperties>> = {
  outline: {
    "--count-well": `linear-gradient(to bottom, ${countWell(0.93)}, ${countWell(0.74)})`,
    "--count-text": countText,
    "--count-rim": darkRim(0.92),
    "--count-rim-top": darkRim(0.76),
    "--count-rim-pale": countRimPale,
  } as React.CSSProperties,
  tag: { "--tag-gold": tagGold } as React.CSSProperties,
}

/*
 * A badge rendered as a native button (render={<button />}) is not a submit
 * button: it takes type="button" unless it names a type of its own.
 */
function withButtonType(element: React.ReactElement): React.ReactElement {
  const { type } = element.props as { type?: unknown }
  return element.type === "button" && type === undefined
    ? React.cloneElement(element as React.ReactElement<{ type?: string }>, {
        type: "button",
      })
    : element
}

/*
 * A linked badge marks its hover with an underline rather than a brightness
 * lift, which would wash the dark lettering out on the white plaque and the
 * pale wells.
 */
function Badge({
  className,
  variant = "default",
  render,
  ...props
}: React.ComponentProps<"span"> & { render?: RenderProp } & VariantProps<
    typeof badgeVariants
  >) {
  return withButtonType(
    renderElement(
      "span",
      mergeProps(
        {
          "data-slot": "badge",
          "data-variant": variant,
          style: VARIANT_STYLE[variant ?? "default"],
        },
        { className: cn(badgeVariants({ variant }), className) },
        props
      ),
      render
    )
  )
}

export { Badge, badgeVariants }
