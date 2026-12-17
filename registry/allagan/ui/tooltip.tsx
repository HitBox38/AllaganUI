"use client"

import * as React from "react"
import * as TooltipPrimitive from "@ui-sdk/react/tooltip"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

/* UI SDK parts take className as a string or as a function of their state: keep both forms. */
function withBase<
  T extends string | ((state: never) => string | undefined) | undefined,
>(base: string, className: T): T {
  if (typeof className === "function") {
    const resolve = className as (state: unknown) => string | undefined
    return ((state: unknown) => cn(base, resolve(state))) as unknown as T
  }
  return cn(base, className as string | undefined) as T
}

const tooltipContentVariants = cva(
  "w-fit origin-(--transform-origin) duration-100 data-instant:animate-none forced-colors:border forced-colors:border-[CanvasText] data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0 data-closed:fill-mode-forwards",
  {
    variants: {
      variant: {
        /* The floating white label over a soft shadow, like "Gear Set List". Drawn the same in every theme. */
        label:
          "max-w-xs rounded-full bg-black/55 px-2 py-px text-[0.875rem] leading-5 text-white shadow-[0_0_3px_2px_rgb(0_0_0/50%)] [text-shadow:0_1px_1px_#000,0_0_2px_#000]",
        /* The action and item tooltip: a dark rounded panel with a hairline edge. Its etched rule is cut
           deeper than a window rule: a 1px shadow over a 2px highlight, sampled from the Limit Break tooltip.
           On a short screen it stops at the room the SDK reports beside its trigger and scrolls under the pointer. */
        panel:
          "flex max-h-(--available-height) max-w-[min(26rem,var(--available-width))] flex-col gap-2 overflow-y-auto overscroll-contain rounded-[0.375rem] bg-[linear-gradient(to_bottom,color-mix(in_oklab,var(--xiv-window-top),white_20%),color-mix(in_oklab,var(--xiv-window-top),white_11%)_0.375rem,var(--xiv-window-top)_1.25rem,var(--xiv-window-bottom)_4rem)] px-3 pt-2.5 pb-2 text-[0.84375rem] leading-3.5 text-xiv-message shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--xiv-text)_16%,transparent),0_0_0_1px_rgb(0_0_0/85%),0_4px_14px_rgb(0_0_0/55%)] [--xiv-rule-dark:color-mix(in_oklab,var(--xiv-window-bottom),black_32%)] [--xiv-rule-light:color-mix(in_oklab,var(--xiv-window-bottom),white_20%)] [text-shadow:0_1px_1px_var(--xiv-outline)] data-open:zoom-in-95 [&_[data-slot=separator]]:h-[3px] [&_[data-slot=separator]]:bg-[linear-gradient(to_bottom,var(--xiv-rule-dark)_1px,var(--xiv-rule-light)_1px)]",
      },
    },
    defaultVariants: { variant: "label" },
  }
)

function Tooltip({
  delay = 0,
  ...props
}: React.ComponentProps<typeof TooltipPrimitive.Tooltip>) {
  return <TooltipPrimitive.Tooltip delay={delay} {...props} />
}

function TooltipTrigger(
  props: React.ComponentProps<typeof TooltipPrimitive.TooltipTrigger>
) {
  return <TooltipPrimitive.TooltipTrigger {...props} />
}

/* FFXIV tooltips have no arrow: they float just above or beside what they name. */
function TooltipContent({
  className,
  variant = "label",
  side = "top",
  sideOffset = 6,
  align = "center",
  alignOffset = 0,
  ...props
}: React.ComponentProps<typeof TooltipPrimitive.TooltipContent> &
  VariantProps<typeof tooltipContentVariants>) {
  return (
    <TooltipPrimitive.TooltipContent
      data-variant={variant}
      side={side}
      sideOffset={sideOffset}
      align={align}
      alignOffset={alignOffset}
      className={withBase(tooltipContentVariants({ variant }), className)}
      {...props}
    />
  )
}

export { Tooltip, TooltipContent, TooltipTrigger, tooltipContentVariants }
